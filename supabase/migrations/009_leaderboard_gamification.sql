-- Gamification: XP points, streaks, and leaderboard support

alter table public.profiles
add column if not exists xp_total integer not null default 0,
add column if not exists streak_days integer not null default 0,
add column if not exists longest_streak integer not null default 0,
add column if not exists last_active_date date not null default current_date,
add column if not exists level integer not null default 1;

create index if not exists profiles_xp_idx on public.profiles (xp_total desc);
create index if not exists profiles_streak_idx on public.profiles (streak_days desc);

-- Function to award XP and update streak
create or replace function public.award_xp(
  p_user_id uuid,
  p_xp integer,
  p_reason text default 'activity'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_last_active date;
  v_streak integer;
  v_longest integer;
  v_new_xp integer;
begin
  select last_active_date, streak_days, longest_streak, xp_total
  into v_last_active, v_streak, v_longest, v_new_xp
  from public.profiles where id = p_user_id;

  v_new_xp := v_new_xp + p_xp;

  if v_last_active = current_date then
    -- Already active today, just add XP
    update public.profiles
    set xp_total = v_new_xp,
        level = greatest(1, floor(sqrt(v_new_xp::numeric / 100))::integer)
    where id = p_user_id;
  elsif v_last_active = current_date - 1 then
    -- Consecutive day, increment streak
    v_streak := v_streak + 1;
    v_longest := greatest(v_longest, v_streak);
    update public.profiles
    set xp_total = v_new_xp,
        streak_days = v_streak,
        longest_streak = v_longest,
        last_active_date = current_date,
        level = greatest(1, floor(sqrt(v_new_xp::numeric / 100))::integer)
    where id = p_user_id;
  else
    -- Streak broken, reset to 1
    update public.profiles
    set xp_total = v_new_xp,
        streak_days = 1,
        last_active_date = current_date,
        level = greatest(1, floor(sqrt(v_new_xp::numeric / 100))::integer)
    where id = p_user_id;
  end if;
end;
$$;

-- Trigger: award XP on quiz submission
create or replace function public.handle_question_attempt_xp()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_correct then
    perform public.award_xp(new.user_id, 10, 'correct_answer');
  else
    perform public.award_xp(new.user_id, 3, 'attempt');
  end if;
  return new;
end;
$$;

drop trigger if exists after_question_attempt_award_xp on public.question_attempts;
create trigger after_question_attempt_award_xp
after insert on public.question_attempts
for each row execute function public.handle_question_attempt_xp();

-- Trigger: award XP on chat message
create or replace function public.handle_chat_xp()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'user' then
    perform public.award_xp(
      (select user_id from public.conversations where id = new.conversation_id),
      5,
      'chat_question'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists after_message_award_xp on public.messages;
create trigger after_message_award_xp
after insert on public.messages
for each row execute function public.handle_chat_xp();
