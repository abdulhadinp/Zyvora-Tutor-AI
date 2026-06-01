-- Safe migration: add onboarding_completed to profiles if missing

alter table if exists public.profiles
add column if not exists onboarding_completed boolean not null default false;

-- optional: backfill existing rows if you want to mark all current profiles as completed
-- update public.profiles set onboarding_completed = true where onboarding_completed is null;
