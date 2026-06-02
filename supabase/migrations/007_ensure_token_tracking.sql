-- Migration 007: Ensure token tracking columns exist and usage_ledger works
-- This is safe to run even if columns already exist (uses IF NOT EXISTS)

-- Ensure usage_ledger has tokens_used (the main column the token counter reads)
alter table public.usage_ledger
  add column if not exists tokens_used integer default 0;

-- These may or may not exist from migration 005
alter table public.usage_ledger
  add column if not exists tokens_input integer not null default 0;

alter table public.usage_ledger
  add column if not exists tokens_output integer not null default 0;

-- Ensure messages table has token_count
alter table public.messages
  add column if not exists token_count integer;

-- Ensure profiles has token tracking
alter table public.profiles
  add column if not exists tokens_used_today integer not null default 0;

alter table public.profiles
  add column if not exists tokens_used_total integer not null default 0;

alter table public.profiles
  add column if not exists tokens_reset_date date not null default current_date;

-- Ensure conversations title column exists for chat history rename
alter table public.conversations
  add column if not exists title text;

-- Create index for monthly token lookups
create index if not exists usage_ledger_monthly_idx
  on public.usage_ledger (user_id, created_at desc);

-- RLS: ensure authenticated users can insert into usage_ledger for themselves
-- (The existing policy usage_ledger_owner_all should cover this,
--  but let's make sure inserts work)
drop policy if exists usage_ledger_self_insert on public.usage_ledger;
create policy usage_ledger_self_insert on public.usage_ledger
  for insert with check (auth.uid() = user_id or public.current_user_is_admin());
