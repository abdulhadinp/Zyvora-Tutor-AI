-- Past Questions & Predictions System

-- Store past exam questions with year/board metadata
create table if not exists public.past_questions (
  id uuid primary key default uuid_generate_v4(),
  user_class public.user_class not null,
  stream public.user_stream,
  subject text not null,
  chapter text not null,
  topic text not null,
  question_text text not null,
  answer_text text,
  marks integer not null default 1,
  exam_year integer not null,
  exam_year_bs text,
  exam_board text not null default 'NEB',
  question_type text not null default 'short',
  difficulty text not null default 'medium',
  frequency_count integer not null default 1,
  is_verified boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists past_questions_class_subject_idx
  on public.past_questions (user_class, subject, chapter);
create index if not exists past_questions_topic_idx
  on public.past_questions (topic, exam_year desc);
create index if not exists past_questions_year_idx
  on public.past_questions (exam_year desc);

-- Store AI-generated predictions
create table if not exists public.question_predictions (
  id uuid primary key default uuid_generate_v4(),
  user_class public.user_class not null,
  stream public.user_stream,
  subject text not null,
  chapter text not null,
  topic text not null,
  predicted_question text not null,
  confidence_score numeric(5,2) not null default 50.0,
  reasoning text,
  based_on_years text[],
  prediction_year integer not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists predictions_class_subject_idx
  on public.question_predictions (user_class, subject, prediction_year desc);
create index if not exists predictions_confidence_idx
  on public.question_predictions (confidence_score desc);

-- Track topic frequency for pattern analysis
create table if not exists public.topic_frequency (
  id uuid primary key default uuid_generate_v4(),
  user_class public.user_class not null,
  stream public.user_stream,
  subject text not null,
  chapter text not null,
  topic text not null,
  total_appearances integer not null default 0,
  last_appeared_year integer,
  years_appeared integer[] not null default '{}',
  avg_marks numeric(4,1) not null default 0,
  trend text not null default 'stable',
  updated_at timestamptz not null default now(),
  unique (user_class, subject, topic)
);

create index if not exists topic_freq_lookup_idx
  on public.topic_frequency (user_class, subject, total_appearances desc);

-- RLS
alter table public.past_questions enable row level security;
alter table public.question_predictions enable row level security;
alter table public.topic_frequency enable row level security;

create policy past_questions_read on public.past_questions for select using (true);
create policy past_questions_admin_all on public.past_questions
  for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

create policy predictions_read on public.question_predictions for select using (true);
create policy predictions_admin_all on public.question_predictions
  for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

create policy topic_freq_read on public.topic_frequency for select using (true);
create policy topic_freq_admin_all on public.topic_frequency
  for all using (public.current_user_is_admin()) with check (public.current_user_is_admin());

-- Trigger for updated_at
drop trigger if exists touch_past_questions_updated_at on public.past_questions;
create trigger touch_past_questions_updated_at
before update on public.past_questions
for each row execute function public.set_updated_at();

drop trigger if exists touch_predictions_updated_at on public.question_predictions;
create trigger touch_predictions_updated_at
before update on public.question_predictions
for each row execute function public.set_updated_at();

-- Grant access
grant select on public.past_questions to anon, authenticated, service_role;
grant select on public.question_predictions to anon, authenticated, service_role;
grant select on public.topic_frequency to anon, authenticated, service_role;
grant insert, update, delete on public.past_questions to service_role;
grant insert, update, delete on public.question_predictions to service_role;
grant insert, update, delete on public.topic_frequency to service_role;
