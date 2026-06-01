Apply `003_profiles_onboarding_text_columns.sql` safely

1. BACKUP your database (recommended):

- Using Supabase CLI:

  supabase db dump --file backup.sql

- Or using psql / pg_dump with your DB connection URL.

2. Test locally / staging:

- Create a staging project or use a local Postgres copy.
- Run the migration file against the staging DB:

  psql "$DATABASE_URL" -f supabase/migrations/003_profiles_onboarding_text_columns.sql

3. Apply to Supabase (production):

- Using Supabase CLI migrations (recommended):

  supabase migrations apply

  Ensure your `migrations/` folder contains `003_profiles_onboarding_text_columns.sql` and your `SUPABASE_ACCESS_TOKEN` is set with rights to apply migrations.

- Or run via psql with service_role key (only in secure environments):

  export DATABASE_URL="postgres://<service_role_key>@<host>:5432/postgres"
  psql "$DATABASE_URL" -f supabase/migrations/003_profiles_onboarding_text_columns.sql

4. Verify post-apply checks:

- Inspect `profiles` table column types: they should be `text` for `class` and `stream`.
- Re-run the onboarding update flow and a direct `supabase.from('profiles').update(...)` call.
- Check RLS policies and triggers still function as expected.

5. Rollback plan:

- If anything goes wrong, restore from the backup created in step 1.

Notes:
- This migration is non-destructive: it casts enum columns to `text` and adds CHECK constraints. Still, always backup before applying to production.
