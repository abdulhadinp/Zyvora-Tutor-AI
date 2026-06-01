-- Safe onboarding update helper for enum-backed profile columns.
-- This migration does not drop or alter existing tables.

create or replace function public.update_user_onboarding(
  p_full_name text,
  p_class text,
  p_stream text,
  p_school_name text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  current_profile public.profiles;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  update public.profiles
  set
    full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
    class = coalesce(nullif(p_class, '')::public.user_class, class),
    stream = case
      when nullif(p_class, '') = 'SEE' then null
      when nullif(p_stream, '') is null then stream
      else nullif(p_stream, '')::public.user_stream
    end,
    school_name = nullif(trim(p_school_name), ''),
    onboarding_completed = true,
    updated_at = now()
  where id = auth.uid()
  returning * into current_profile;

  if not found then
    raise exception 'profile not found';
  end if;

  return current_profile;
end;
$$;

grant execute on function public.update_user_onboarding(text, text, text, text) to authenticated;
