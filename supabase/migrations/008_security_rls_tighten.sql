-- SECURITY: Prevent users from deleting/modifying their own usage records (token bypass)
drop policy if exists usage_ledger_owner_all on public.usage_ledger;
create policy usage_ledger_owner_read on public.usage_ledger
for select using (auth.uid() = user_id or public.current_user_is_admin());
create policy usage_ledger_owner_insert on public.usage_ledger
for insert with check (auth.uid() = user_id or public.current_user_is_admin());

-- SECURITY: Prevent users from modifying their own subscriptions
drop policy if exists subscriptions_owner_all on public.subscriptions;
create policy subscriptions_owner_read on public.subscriptions
for select using (auth.uid() = user_id or public.current_user_is_admin());

-- SECURITY: Prevent users from modifying their own payment records
drop policy if exists payment_transactions_owner_all on public.payment_transactions;
create policy payment_transactions_owner_read on public.payment_transactions
for select using (auth.uid() = user_id or public.current_user_is_admin());
create policy payment_transactions_owner_insert on public.payment_transactions
for insert with check (auth.uid() = user_id or public.current_user_is_admin());

-- SECURITY: Prevent users from modifying their own profile role/plan fields
-- They can only update safe fields via the update policy
drop policy if exists profiles_self_write on public.profiles;
create policy profiles_self_write on public.profiles
for update using (auth.uid() = id)
with check (
  auth.uid() = id
  AND role = (select role from public.profiles where id = auth.uid())
  AND plan_id = (select plan_id from public.profiles where id = auth.uid())
  AND is_premium = (select is_premium from public.profiles where id = auth.uid())
);
