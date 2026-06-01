create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

drop function if exists public.set_updated_at() cascade;
drop function if exists public.current_user_is_admin() cascade;
drop function if exists public.current_user_plan_rank() cascade;
drop function if exists public.can_access_tier(integer) cascade;
drop function if exists public.handle_new_user() cascade;
drop function if exists public.handle_message_insert() cascade;
drop function if exists public.handle_usage_ledger_insert() cascade;

drop type if exists public.user_role cascade;
drop type if exists public.user_class cascade;
drop type if exists public.user_stream cascade;
drop type if exists public.subscription_status cascade;
drop type if exists public.study_session_mode cascade;
drop type if exists public.notification_type cascade;
drop type if exists public.message_role cascade;

drop table if exists public.activity_logs cascade;
drop table if exists public.notifications cascade;
drop table if exists public.payment_transactions cascade;
drop table if exists public.usage_ledger cascade;
drop table if exists public.subscriptions cascade;
drop table if exists public.study_sessions cascade;
drop table if exists public.study_notes cascade;
drop table if exists public.saved_questions cascade;
drop table if exists public.question_attempts cascade;
drop table if exists public.question_options cascade;
drop table if exists public.question_bank cascade;
drop table if exists public.curriculum_chapters cascade;
drop table if exists public.curriculum_subjects cascade;
drop table if exists public.messages cascade;
drop table if exists public.conversations cascade;
drop table if exists public.progress cascade;
drop table if exists public.user_settings cascade;
drop table if exists public.profiles cascade;
drop table if exists public.pricing_plans cascade;
drop table if exists public.app_settings cascade;

create type public.user_role as enum ('student', 'admin');
create type public.user_class as enum ('SEE', 'Plus2');
create type public.user_stream as enum ('Science', 'Management', 'Humanities');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'canceled', 'expired');
create type public.study_session_mode as enum ('chat', 'practice', 'revision', 'mock_test', 'voice');
create type public.notification_type as enum ('system', 'billing', 'achievement', 'reminder', 'support');
create type public.message_role as enum ('user', 'assistant', 'system');

create table public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.pricing_plans (
  id uuid primary key default uuid_generate_v4(),
  code text not null unique,
  name text not null,
  subtitle text,
  description text,
  price_npr numeric(12,2) not null default 0,
  billing_interval text not null default 'monthly',
  tier_rank integer not null default 0,
  question_limit integer,
  unlimited_questions boolean not null default false,
  is_highlighted boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  cta_label text,
  features jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text not null,
  class public.user_class not null default 'SEE',
  stream public.user_stream,
  school_name text,
  district text,
  municipality text,
  avatar_url text,
  bio text,
  role public.user_role not null default 'student',
  plan_id uuid references public.pricing_plans(id) on delete set null,
  is_premium boolean not null default false,
  questions_used_today integer not null default 0,
  questions_reset_date date not null default current_date,
  onboarding_completed boolean not null default false,
  last_login_at timestamptz,
  timezone text not null default 'Asia/Kathmandu',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'light',
  language text not null default 'ne',
  voice_input_enabled boolean not null default true,
  notifications_enabled boolean not null default true,
  reminder_time time,
  daily_goal integer not null default 10,
  default_subject text,
  default_chapter text,
  study_mode text not null default 'guided',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.curriculum_subjects (
  id uuid primary key default uuid_generate_v4(),
  user_class public.user_class not null,
  stream public.user_stream,
  code text not null,
  name text not null,
  display_order integer not null default 0,
  is_compulsory boolean not null default false,
  is_active boolean not null default true,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_class, stream, code),
  unique (user_class, stream, name)
);

create table public.curriculum_chapters (
  id uuid primary key default uuid_generate_v4(),
  subject_id uuid not null references public.curriculum_subjects(id) on delete cascade,
  code text not null,
  title text not null,
  display_order integer not null default 0,
  estimated_minutes integer not null default 20,
  difficulty text not null default 'medium',
  is_active boolean not null default true,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, code),
  unique (subject_id, title)
);

create table public.question_bank (
  id uuid primary key default uuid_generate_v4(),
  subject_id uuid references public.curriculum_subjects(id) on delete set null,
  chapter_id uuid references public.curriculum_chapters(id) on delete set null,
  question_type text not null default 'concept',
  source_type text not null default 'practice',
  exam_board text,
  exam_year integer,
  marks integer not null default 1,
  difficulty text not null default 'medium',
  access_tier integer not null default 0,
  question_text text not null,
  answer_key text,
  explanation text,
  source_reference text,
  source_url text,
  language text not null default 'en',
  is_past_question boolean not null default true,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.question_options (
  id uuid primary key default uuid_generate_v4(),
  question_id uuid not null references public.question_bank(id) on delete cascade,
  option_key text not null,
  option_text text not null,
  is_correct boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (question_id, option_key)
);

create table public.conversations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  chapter text not null,
  subject_id uuid references public.curriculum_subjects(id) on delete set null,
  chapter_id uuid references public.curriculum_chapters(id) on delete set null,
  title text,
  conversation_kind text not null default 'chat',
  message_count integer not null default 0,
  last_message_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default uuid_generate_v4(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role public.message_role not null,
  content text not null,
  message_type text not null default 'text',
  metadata jsonb not null default '{}'::jsonb,
  source_question_id uuid references public.question_bank(id) on delete set null,
  token_count integer,
  created_at timestamptz not null default now()
);

create table public.progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  chapter text not null,
  subject_id uuid references public.curriculum_subjects(id) on delete set null,
  chapter_id uuid references public.curriculum_chapters(id) on delete set null,
  questions_asked integer not null default 0,
  questions_correct integer not null default 0,
  questions_wrong integer not null default 0,
  mastery_score numeric(5,2) not null default 0,
  streak_count integer not null default 0,
  notes_count integer not null default 0,
  last_message_id uuid references public.messages(id) on delete set null,
  last_studied_at timestamptz,
  next_review_at timestamptz,
  unique (user_id, subject, chapter)
);

create table public.question_attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.question_bank(id) on delete cascade,
  selected_option_id uuid references public.question_options(id) on delete set null,
  selected_answer_text text,
  is_correct boolean not null default false,
  score numeric(6,2) not null default 0,
  time_spent_seconds integer,
  attempt_no integer not null default 1,
  answered_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.saved_questions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.question_bank(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create table public.study_notes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.curriculum_subjects(id) on delete set null,
  chapter_id uuid references public.curriculum_chapters(id) on delete set null,
  source_conversation_id uuid references public.conversations(id) on delete set null,
  source_question_id uuid references public.question_bank(id) on delete set null,
  title text not null,
  content text not null,
  is_favorite boolean not null default false,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.study_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.curriculum_subjects(id) on delete set null,
  chapter_id uuid references public.curriculum_chapters(id) on delete set null,
  mode public.study_session_mode not null default 'chat',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer,
  questions_answered integer not null default 0,
  correct_answers integer not null default 0,
  device_source text,
  metadata jsonb not null default '{}'::jsonb
);

create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.pricing_plans(id) on delete restrict,
  status public.subscription_status not null default 'active',
  provider text not null default 'manual',
  provider_subscription_id text,
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz,
  current_period_question_count integer not null default 0,
  cancel_at_period_end boolean not null default false,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  provider text not null,
  provider_reference text,
  currency text not null default 'NPR',
  amount_npr numeric(12,2) not null,
  status text not null default 'pending',
  payload jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.usage_ledger (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  conversation_id uuid references public.conversations(id) on delete set null,
  message_id uuid references public.messages(id) on delete set null,
  usage_kind text not null default 'ai_question',
  questions_spent integer not null default 1,
  tokens_used integer,
  model_name text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null default 'system',
  title text not null,
  body text not null,
  action_url text,
  is_read boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table public.activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);
create index profiles_plan_idx on public.profiles (plan_id);
create index profiles_created_at_idx on public.profiles (created_at desc);
create index user_settings_updated_at_idx on public.user_settings (updated_at desc);
create index curriculum_subjects_lookup_idx on public.curriculum_subjects (user_class, stream, display_order);
create index curriculum_chapters_lookup_idx on public.curriculum_chapters (subject_id, display_order);
create index question_bank_subject_chapter_idx on public.question_bank (subject_id, chapter_id, access_tier);
create index question_bank_active_idx on public.question_bank (is_active, access_tier);
create index question_options_question_idx on public.question_options (question_id, display_order);
create index conversations_user_id_idx on public.conversations (user_id, updated_at desc);
create index conversations_last_message_idx on public.conversations (last_message_at desc nulls last);
create index messages_conversation_id_idx on public.messages (conversation_id, created_at asc);
create index progress_user_id_idx on public.progress (user_id, last_studied_at desc nulls last);
create index question_attempts_user_idx on public.question_attempts (user_id, answered_at desc);
create index saved_questions_user_idx on public.saved_questions (user_id, saved_at desc);
create index study_notes_user_idx on public.study_notes (user_id, updated_at desc);
create index study_sessions_user_idx on public.study_sessions (user_id, started_at desc);
create index subscriptions_plan_idx on public.subscriptions (plan_id, status);
create index payment_transactions_user_idx on public.payment_transactions (user_id, created_at desc);
create index usage_ledger_user_idx on public.usage_ledger (user_id, created_at desc);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index activity_logs_user_idx on public.activity_logs (user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.current_user_plan_rank()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select greatest(
    coalesce((
      select max(pl.tier_rank)
      from public.subscriptions s
      join public.pricing_plans pl on pl.id = s.plan_id
      where s.user_id = auth.uid()
        and s.status in ('trialing', 'active')
        and (s.current_period_end is null or s.current_period_end >= now())
        and pl.is_active = true
    ), 0),
    coalesce((
      select pl.tier_rank
      from public.profiles p
      join public.pricing_plans pl on pl.id = p.plan_id
      where p.id = auth.uid()
        and pl.is_active = true
      order by pl.tier_rank desc
      limit 1
    ), 0)
  );
$$;

create or replace function public.can_access_tier(required_tier integer)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_is_admin() or public.current_user_plan_rank() >= required_tier;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  starter_plan_id uuid;
begin
  select id into starter_plan_id
  from public.pricing_plans
  where code = 'starter'
    and is_active = true
  order by sort_order asc
  limit 1;

  insert into public.profiles (
    id,
    email,
    full_name,
    class,
    stream,
    school_name,
    role,
    plan_id,
    is_premium,
    onboarding_completed,
    last_login_at
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'Student'), '@', 1), 'Student'),
    coalesce(nullif(new.raw_user_meta_data->>'class', '')::public.user_class, 'SEE'::public.user_class),
    case
      when nullif(new.raw_user_meta_data->>'stream', '') is null then null
      else (new.raw_user_meta_data->>'stream')::public.user_stream
    end,
    nullif(new.raw_user_meta_data->>'school_name', ''),
    case when coalesce(new.raw_user_meta_data->>'role', '') = 'admin' then 'admin'::public.user_role else 'student'::public.user_role end,
    starter_plan_id,
    false,
    false,
    now()
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    class = excluded.class,
    stream = excluded.stream,
    school_name = excluded.school_name,
    role = excluded.role,
    plan_id = coalesce(public.profiles.plan_id, excluded.plan_id),
    last_login_at = now();

  begin
    insert into public.user_settings (user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  exception when others then
    null;
  end;

  return new;
end;
$$;

create or replace function public.handle_message_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set message_count = message_count + 1,
      last_message_at = new.created_at,
      updated_at = now()
  where id = new.conversation_id;

  return new;
end;
$$;

create or replace function public.handle_usage_ledger_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set questions_used_today = case
        when questions_reset_date = current_date then questions_used_today + coalesce(new.questions_spent, 1)
        else coalesce(new.questions_spent, 1)
      end,
      questions_reset_date = current_date,
      updated_at = now()
  where id = new.user_id;

  update public.subscriptions
  set current_period_question_count = current_period_question_count + coalesce(new.questions_spent, 1),
      updated_at = now()
  where user_id = new.user_id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

drop trigger if exists touch_app_settings_updated_at on public.app_settings;
create trigger touch_app_settings_updated_at
before update on public.app_settings
for each row execute function public.set_updated_at();

drop trigger if exists touch_pricing_plans_updated_at on public.pricing_plans;
create trigger touch_pricing_plans_updated_at
before update on public.pricing_plans
for each row execute function public.set_updated_at();

drop trigger if exists touch_profiles_updated_at on public.profiles;
create trigger touch_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists touch_user_settings_updated_at on public.user_settings;
create trigger touch_user_settings_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

drop trigger if exists touch_curriculum_subjects_updated_at on public.curriculum_subjects;
create trigger touch_curriculum_subjects_updated_at
before update on public.curriculum_subjects
for each row execute function public.set_updated_at();

drop trigger if exists touch_curriculum_chapters_updated_at on public.curriculum_chapters;
create trigger touch_curriculum_chapters_updated_at
before update on public.curriculum_chapters
for each row execute function public.set_updated_at();

drop trigger if exists touch_question_bank_updated_at on public.question_bank;
create trigger touch_question_bank_updated_at
before update on public.question_bank
for each row execute function public.set_updated_at();

drop trigger if exists touch_conversations_updated_at on public.conversations;
create trigger touch_conversations_updated_at
before update on public.conversations
for each row execute function public.set_updated_at();

drop trigger if exists touch_study_notes_updated_at on public.study_notes;
create trigger touch_study_notes_updated_at
before update on public.study_notes
for each row execute function public.set_updated_at();

drop trigger if exists touch_subscriptions_updated_at on public.subscriptions;
create trigger touch_subscriptions_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

drop trigger if exists after_message_insert_update_metrics on public.messages;
create trigger after_message_insert_update_metrics
after insert on public.messages
for each row execute function public.handle_message_insert();

drop trigger if exists after_usage_ledger_insert_update_counts on public.usage_ledger;
create trigger after_usage_ledger_insert_update_counts
after insert on public.usage_ledger
for each row execute function public.handle_usage_ledger_insert();

insert into public.pricing_plans (code, name, subtitle, description, price_npr, billing_interval, tier_rank, question_limit, unlimited_questions, is_highlighted, sort_order, cta_label, features)
values
  (
    'starter',
    'Starter',
    'Try the product',
    'Good for first-time students who want to explore the tutor with a small quota.',
    0,
    'monthly',
    0,
    100,
    false,
    false,
    1,
    'Start free',
    '["Limited AI questions","Core subjects","Basic progress tracking"]'::jsonb
  ),
  (
    'premium',
    'Premium',
    'Best value',
    'Middle plan with 4300 questions so it feels enough versus the expensive unlimited plan.',
    450,
    'monthly',
    1,
    4300,
    false,
    true,
    2,
    'Get Premium',
    '["4300 AI questions","All subjects and chapters","Progress tracking","Voice input enabled"]'::jsonb
  ),
  (
    'unlimited',
    'Unlimited',
    'For power users',
    'Highest tier for students who want unlimited questions and advanced access.',
    1200,
    'monthly',
    2,
    null,
    true,
    false,
    3,
    'Go Unlimited',
    '["Unlimited questions","All subjects and chapters","Priority support","Best for heavy use"]'::jsonb
  )
on conflict (code) do update set
  name = excluded.name,
  subtitle = excluded.subtitle,
  description = excluded.description,
  price_npr = excluded.price_npr,
  billing_interval = excluded.billing_interval,
  tier_rank = excluded.tier_rank,
  question_limit = excluded.question_limit,
  unlimited_questions = excluded.unlimited_questions,
  is_highlighted = excluded.is_highlighted,
  sort_order = excluded.sort_order,
  cta_label = excluded.cta_label,
  features = excluded.features,
  updated_at = now();

update public.pricing_plans set is_highlighted = (code = 'premium');

insert into public.profiles (
  id,
  email,
  full_name,
  class,
  stream,
  school_name,
  role,
  plan_id,
  is_premium,
  onboarding_completed,
  last_login_at
)
select
  au.id,
  au.email,
  coalesce(au.raw_user_meta_data->>'full_name', split_part(coalesce(au.email, 'Student'), '@', 1), 'Student'),
  coalesce(nullif(au.raw_user_meta_data->>'class', '')::public.user_class, 'SEE'::public.user_class),
  case
    when nullif(au.raw_user_meta_data->>'stream', '') is null then null
    else (au.raw_user_meta_data->>'stream')::public.user_stream
  end,
  nullif(au.raw_user_meta_data->>'school_name', ''),
  case when coalesce(au.raw_user_meta_data->>'role', '') = 'admin' then 'admin'::public.user_role else 'student'::public.user_role end,
  (select id from public.pricing_plans where code = 'starter' and is_active = true order by sort_order asc limit 1),
  false,
  false,
  now()
from auth.users au
on conflict (id) do nothing;

insert into public.user_settings (user_id)
select au.id
from auth.users au
on conflict (user_id) do nothing;

insert into public.subscriptions (
  user_id,
  plan_id,
  status,
  provider,
  current_period_start,
  current_period_end,
  current_period_question_count
)
select
  p.id,
  pp.id,
  'active',
  'manual',
  now(),
  now() + interval '30 days',
  0
from public.profiles p
join public.pricing_plans pp on pp.code = 'starter' and pp.is_active = true
left join public.subscriptions s on s.user_id = p.id
where s.user_id is null
on conflict (user_id) do nothing;

grant usage on schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

grant select on public.app_settings to anon, authenticated, service_role;
grant select on public.pricing_plans to anon, authenticated, service_role;
grant select on public.curriculum_subjects to anon, authenticated, service_role;
grant select on public.curriculum_chapters to anon, authenticated, service_role;

grant select, insert, update, delete on public.profiles to authenticated, service_role;
grant select, insert, update, delete on public.user_settings to authenticated, service_role;
grant select, insert, update, delete on public.conversations to authenticated, service_role;
grant select, insert, update, delete on public.messages to authenticated, service_role;
grant select, insert, update, delete on public.progress to authenticated, service_role;
grant select, insert, update, delete on public.question_bank to authenticated, service_role;
grant select, insert, update, delete on public.question_options to authenticated, service_role;
grant select, insert, update, delete on public.question_attempts to authenticated, service_role;
grant select, insert, update, delete on public.saved_questions to authenticated, service_role;
grant select, insert, update, delete on public.study_notes to authenticated, service_role;
grant select, insert, update, delete on public.study_sessions to authenticated, service_role;
grant select, insert, update, delete on public.subscriptions to authenticated, service_role;
grant select, insert, update, delete on public.payment_transactions to authenticated, service_role;
grant select, insert, update, delete on public.usage_ledger to authenticated, service_role;
grant select, insert, update, delete on public.notifications to authenticated, service_role;
grant select, insert, update, delete on public.activity_logs to authenticated, service_role;

alter table public.app_settings enable row level security;
alter table public.pricing_plans enable row level security;
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.curriculum_subjects enable row level security;
alter table public.curriculum_chapters enable row level security;
alter table public.question_bank enable row level security;
alter table public.question_options enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.progress enable row level security;
alter table public.question_attempts enable row level security;
alter table public.saved_questions enable row level security;
alter table public.study_notes enable row level security;
alter table public.study_sessions enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.usage_ledger enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists app_settings_read on public.app_settings;
drop policy if exists app_settings_admin_all on public.app_settings;
create policy app_settings_read on public.app_settings
for select using (true);
create policy app_settings_admin_all on public.app_settings
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists pricing_plans_read on public.pricing_plans;
drop policy if exists pricing_plans_admin_all on public.pricing_plans;
create policy pricing_plans_read on public.pricing_plans
for select using (true);
create policy pricing_plans_admin_all on public.pricing_plans
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists profiles_self_read on public.profiles;
drop policy if exists profiles_self_write on public.profiles;
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_self_read on public.profiles
for select using (auth.uid() = id or public.current_user_is_admin());
create policy profiles_self_write on public.profiles
for update using (auth.uid() = id or public.current_user_is_admin())
with check (auth.uid() = id or public.current_user_is_admin());
create policy profiles_admin_all on public.profiles
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists user_settings_self_all on public.user_settings;
drop policy if exists user_settings_admin_all on public.user_settings;
create policy user_settings_self_all on public.user_settings
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy user_settings_admin_all on public.user_settings
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists curriculum_subjects_read on public.curriculum_subjects;
drop policy if exists curriculum_subjects_admin_all on public.curriculum_subjects;
create policy curriculum_subjects_read on public.curriculum_subjects
for select using (true);
create policy curriculum_subjects_admin_all on public.curriculum_subjects
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists curriculum_chapters_read on public.curriculum_chapters;
drop policy if exists curriculum_chapters_admin_all on public.curriculum_chapters;
create policy curriculum_chapters_read on public.curriculum_chapters
for select using (true);
create policy curriculum_chapters_admin_all on public.curriculum_chapters
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists question_bank_read on public.question_bank;
drop policy if exists question_bank_admin_all on public.question_bank;
create policy question_bank_read on public.question_bank
for select using (public.current_user_is_admin() or public.can_access_tier(access_tier));
create policy question_bank_admin_all on public.question_bank
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists question_options_read on public.question_options;
drop policy if exists question_options_admin_all on public.question_options;
create policy question_options_read on public.question_options
for select using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.question_bank qb
    where qb.id = question_id
      and (qb.access_tier <= public.current_user_plan_rank() or qb.access_tier = 0)
  )
);
create policy question_options_admin_all on public.question_options
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists conversations_owner_read on public.conversations;
drop policy if exists conversations_owner_write on public.conversations;
drop policy if exists conversations_owner_update on public.conversations;
drop policy if exists conversations_owner_delete on public.conversations;
drop policy if exists conversations_admin_all on public.conversations;
create policy conversations_owner_read on public.conversations
for select using (auth.uid() = user_id or public.current_user_is_admin());
create policy conversations_owner_write on public.conversations
for insert with check (auth.uid() = user_id or public.current_user_is_admin());
create policy conversations_owner_update on public.conversations
for update using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy conversations_owner_delete on public.conversations
for delete using (auth.uid() = user_id or public.current_user_is_admin());
create policy conversations_admin_all on public.conversations
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists messages_owner_read on public.messages;
drop policy if exists messages_owner_write on public.messages;
drop policy if exists messages_owner_update on public.messages;
drop policy if exists messages_owner_delete on public.messages;
drop policy if exists messages_admin_all on public.messages;
create policy messages_owner_read on public.messages
for select using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and c.user_id = auth.uid()
  )
);
create policy messages_owner_write on public.messages
for insert with check (
  public.current_user_is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and c.user_id = auth.uid()
  )
);
create policy messages_owner_update on public.messages
for update using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and c.user_id = auth.uid()
  )
)
with check (
  public.current_user_is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and c.user_id = auth.uid()
  )
);
create policy messages_owner_delete on public.messages
for delete using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and c.user_id = auth.uid()
  )
);
create policy messages_admin_all on public.messages
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists progress_owner_all on public.progress;
drop policy if exists progress_admin_all on public.progress;
create policy progress_owner_all on public.progress
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy progress_admin_all on public.progress
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists question_attempts_owner_all on public.question_attempts;
drop policy if exists question_attempts_admin_all on public.question_attempts;
create policy question_attempts_owner_all on public.question_attempts
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy question_attempts_admin_all on public.question_attempts
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists saved_questions_owner_all on public.saved_questions;
drop policy if exists saved_questions_admin_all on public.saved_questions;
create policy saved_questions_owner_all on public.saved_questions
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy saved_questions_admin_all on public.saved_questions
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists study_notes_owner_all on public.study_notes;
drop policy if exists study_notes_admin_all on public.study_notes;
create policy study_notes_owner_all on public.study_notes
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy study_notes_admin_all on public.study_notes
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists study_sessions_owner_all on public.study_sessions;
drop policy if exists study_sessions_admin_all on public.study_sessions;
create policy study_sessions_owner_all on public.study_sessions
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy study_sessions_admin_all on public.study_sessions
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists subscriptions_owner_all on public.subscriptions;
drop policy if exists subscriptions_admin_all on public.subscriptions;
create policy subscriptions_owner_all on public.subscriptions
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy subscriptions_admin_all on public.subscriptions
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists payment_transactions_owner_all on public.payment_transactions;
drop policy if exists payment_transactions_admin_all on public.payment_transactions;
create policy payment_transactions_owner_all on public.payment_transactions
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy payment_transactions_admin_all on public.payment_transactions
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists usage_ledger_owner_all on public.usage_ledger;
drop policy if exists usage_ledger_admin_all on public.usage_ledger;
create policy usage_ledger_owner_all on public.usage_ledger
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy usage_ledger_admin_all on public.usage_ledger
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists notifications_owner_all on public.notifications;
drop policy if exists notifications_admin_all on public.notifications;
create policy notifications_owner_all on public.notifications
for all using (auth.uid() = user_id or public.current_user_is_admin())
with check (auth.uid() = user_id or public.current_user_is_admin());
create policy notifications_admin_all on public.notifications
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

drop policy if exists activity_logs_owner_read on public.activity_logs;
drop policy if exists activity_logs_admin_all on public.activity_logs;
create policy activity_logs_owner_read on public.activity_logs
for select using (auth.uid() = user_id or public.current_user_is_admin());
create policy activity_logs_admin_all on public.activity_logs
for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());
