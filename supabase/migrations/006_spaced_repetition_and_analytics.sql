-- Migration: Add spaced repetition support and ensure analytics columns exist

-- Ensure progress table has all needed columns for analytics
alter table public.progress
  add column if not exists mastery_score numeric(5,2) not null default 0,
  add column if not exists streak_count integer not null default 0,
  add column if not exists questions_correct integer not null default 0,
  add column if not exists questions_wrong integer not null default 0,
  add column if not exists next_review_at timestamptz;

-- Index for spaced repetition queries
create index if not exists progress_review_schedule_idx
  on public.progress (user_id, next_review_at asc nulls first)
  where next_review_at is not null;

-- Index for weak area queries
create index if not exists progress_mastery_idx
  on public.progress (user_id, mastery_score asc);

-- Add a function to recalculate mastery score after quiz submissions
create or replace function public.recalculate_mastery(p_progress_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_correct integer;
  v_asked integer;
  v_mastery numeric(5,2);
begin
  select questions_correct, questions_asked
  into v_correct, v_asked
  from public.progress
  where id = p_progress_id;

  if v_asked > 0 then
    v_mastery := least(100, round((v_correct::numeric / v_asked::numeric) * 100, 2));
  else
    v_mastery := 0;
  end if;

  update public.progress
  set mastery_score = v_mastery,
      updated_at = now()
  where id = p_progress_id;
end;
$$;

-- RLS policy for review-schedule API (progress already has owner_all policy)
-- No additional RLS needed since progress_owner_all covers all operations for the user.
