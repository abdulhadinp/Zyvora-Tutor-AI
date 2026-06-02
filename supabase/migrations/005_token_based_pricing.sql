-- Migration: Switch from question-count pricing to token-based pricing with quarterly discount
-- Adds token_limit, tokens_used columns and restructures pricing plans

-- Add token columns to pricing_plans
alter table public.pricing_plans
  add column if not exists token_limit integer,
  add column if not exists tokens_included integer not null default 0;

-- Add token tracking to profiles
alter table public.profiles
  add column if not exists tokens_used_today integer not null default 0,
  add column if not exists tokens_used_total integer not null default 0,
  add column if not exists tokens_reset_date date not null default current_date;

-- Add token tracking to subscriptions
alter table public.subscriptions
  add column if not exists current_period_tokens_used integer not null default 0;

-- Add token tracking to usage_ledger
alter table public.usage_ledger
  add column if not exists tokens_input integer not null default 0,
  add column if not exists tokens_output integer not null default 0;

-- Update pricing plans: token-based with monthly and quarterly options
-- Delete old plans and recreate
delete from public.pricing_plans where code in ('starter', 'premium', 'unlimited', 'premium_quarterly', 'unlimited_quarterly');

insert into public.pricing_plans (code, name, subtitle, description, price_npr, billing_interval, tier_rank, token_limit, tokens_included, question_limit, unlimited_questions, is_highlighted, sort_order, cta_label, features)
values
  (
    'starter',
    'Starter',
    'Free forever',
    'Try the tutor with limited tokens. Great for exploring before committing.',
    0,
    'monthly',
    0,
    30000,
    30000,
    null,
    false,
    false,
    1,
    'Start free',
    '["30K tokens/month","Core subjects (NEB syllabus)","Basic progress tracking","Weak area detection"]'::jsonb
  ),
  (
    'premium',
    'Premium',
    'Best value monthly',
    'Serious study plan for SEE and +2 students. Enough tokens for daily revision.',
    450,
    'monthly',
    1,
    500000,
    500000,
    null,
    false,
    true,
    2,
    'Get Premium',
    '["500K tokens/month","All subjects & chapters","Weak area analytics","Weekly reports","Quiz & mock tests","Voice input","Spaced repetition"]'::jsonb
  ),
  (
    'premium_quarterly',
    'Premium (3-month)',
    'Save 20%',
    '3 months of Premium at a discounted rate. Best for exam preparation periods.',
    1080,
    'quarterly',
    1,
    500000,
    500000,
    null,
    false,
    false,
    3,
    'Save 20%',
    '["500K tokens/month","All subjects & chapters","Weak area analytics","Weekly reports","Quiz & mock tests","Voice input","Spaced repetition","20% savings"]'::jsonb
  ),
  (
    'unlimited',
    'Unlimited',
    'No limits',
    'Unlimited tokens for power users who study multiple subjects daily.',
    1200,
    'monthly',
    2,
    null,
    0,
    null,
    true,
    false,
    4,
    'Go Unlimited',
    '["Unlimited tokens","All subjects & chapters","Priority AI responses","Full analytics dashboard","Personalized study planner","Mock test generator","Tutor-level explanations","Export reports"]'::jsonb
  ),
  (
    'unlimited_quarterly',
    'Unlimited (3-month)',
    'Save 20%',
    '3 months of Unlimited at a discounted rate.',
    2880,
    'quarterly',
    2,
    null,
    0,
    null,
    true,
    false,
    5,
    'Save 20%',
    '["Unlimited tokens","All subjects & chapters","Priority AI responses","Full analytics dashboard","Personalized study planner","Mock test generator","Tutor-level explanations","Export reports","20% savings"]'::jsonb
  )
on conflict (code) do update set
  name = excluded.name,
  subtitle = excluded.subtitle,
  description = excluded.description,
  price_npr = excluded.price_npr,
  billing_interval = excluded.billing_interval,
  tier_rank = excluded.tier_rank,
  token_limit = excluded.token_limit,
  tokens_included = excluded.tokens_included,
  question_limit = excluded.question_limit,
  unlimited_questions = excluded.unlimited_questions,
  is_highlighted = excluded.is_highlighted,
  sort_order = excluded.sort_order,
  cta_label = excluded.cta_label,
  features = excluded.features,
  updated_at = now();

update public.pricing_plans set is_highlighted = (code = 'premium');

-- Update the usage ledger trigger to also track tokens
create or replace function public.handle_usage_ledger_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set tokens_used_today = case
        when tokens_reset_date = current_date then tokens_used_today + coalesce(new.tokens_input + new.tokens_output, 0)
        else coalesce(new.tokens_input + new.tokens_output, 0)
      end,
      tokens_used_total = tokens_used_total + coalesce(new.tokens_input + new.tokens_output, 0),
      tokens_reset_date = current_date,
      questions_used_today = case
        when questions_reset_date = current_date then questions_used_today + coalesce(new.questions_spent, 1)
        else coalesce(new.questions_spent, 1)
      end,
      questions_reset_date = current_date,
      updated_at = now()
  where id = new.user_id;

  update public.subscriptions
  set current_period_question_count = current_period_question_count + coalesce(new.questions_spent, 1),
      current_period_tokens_used = current_period_tokens_used + coalesce(new.tokens_input + new.tokens_output, 0),
      updated_at = now()
  where user_id = new.user_id
    and status in ('trialing', 'active');

  return new;
end;
$$;
