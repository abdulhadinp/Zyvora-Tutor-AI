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

---

### Migration: add onboarding_completed

If your app shows "Could not find the 'onboarding_completed' column of 'profiles' in the schema cache", run the SQL in `migrations/004_add_onboarding_completed.sql`.

Using Supabase Studio (recommended):

1. Open your Supabase project in the browser.
2. Go to `SQL Editor` → `New query`.
3. Paste the contents of `supabase/migrations/004_add_onboarding_completed.sql` and run it.

Using Supabase CLI (advanced):

1. Install the CLI: `npm install -g supabase` and login: `supabase login`.
2. Ensure your `supabase/config.toml` or environment variables are set for the target project.
3. Run the migration with: `supabase db query "$(cat supabase/migrations/004_add_onboarding_completed.sql)"`.

After applying the migration, restart the Supabase project via `Settings → Database → Restart` (hosted) to clear PostgREST schema cache.

