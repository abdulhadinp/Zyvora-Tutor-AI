-- Make onboarding-safe profile fields plain text so browser updates do not depend
-- on enum casting or schema-cache-sensitive RPCs.
-- This migration does not drop tables.

alter table public.profiles
  alter column class drop default;

alter table public.profiles
  alter column class type text using class::text;

alter table public.profiles
  alter column class set default 'SEE';

alter table public.profiles
  add constraint profiles_class_check
  check (class in ('SEE', 'Plus2'));

alter table public.profiles
  alter column stream type text using stream::text;

alter table public.profiles
  add constraint profiles_stream_check
  check (stream in ('Science', 'Management', 'Humanities') or stream is null);
