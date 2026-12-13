# Restoring Gigsy's Supabase backend

The original project ref is `plspuoopoypiqviswphk`. Nothing has been pushed
since May 2025, so it has almost certainly been paused.

## 1. Check the project's state

Open https://supabase.com/dashboard/project/plspuoopoypiqviswphk

- **"Restore project" button is shown** (paused under 90 days): click it, wait
  a few minutes, then go to step 3. You keep the same URL and keys.
- **Restore is no longer offered** (paused over 90 days): download the backup
  from the same page (database dump and, if offered, storage objects), then go
  to step 2.
- **Project is gone**: go to step 2 and use the fresh schema instead.

## 2. Create a new project and load data

1. Create a new project in the dashboard (free plan is fine).
2. Choose one:
   - **You have the backup**: unzip it if it ends in `.gz`, then load it with
     `psql`, using the **Session pooler** connection string from the new
     project's Connect dialog (reset the database password under Database
     Settings if needed):
     `psql -d "<session pooler connection string>" -f <backup_file>.backup`
     Errors like `already exists` are expected, because a new project already
     has Supabase's own schemas. The backup has the real schema and your data,
     so don't run the fresh schema file as well.
   - **No backup / starting clean**: open the SQL editor and run
     `supabase/migrations/20261213000000_init_schema.sql`. It creates all
     tables, RLS policies, the sign-up trigger and the three storage buckets.
3. Storage files (profile images, banners, CVs) are not in the database
   backup. Download them per bucket from the old project, then upload each
   bucket with the Supabase CLI:
   `supabase login`
   `supabase link --project-ref <new ref>`
   `supabase storage cp ./<bucket folder> ss:///<bucket> -r --experimental --remote`
4. Don't delete the old project until the new one works: deleting it deletes
   its backups too.

## 3. Point the app at it

1. Copy `env.template` to `.env.local`.
2. Set `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY` from
   Project Settings > API.
3. `npm start`. The app now refuses to start without these two values.

## 4. Re-enable sign-in providers

Under Authentication > Providers, turn on Google and Discord again with their
client IDs and secrets, and add `http://localhost:3000/auth/callback` (and your
deployed URL) to the redirect URLs. Email/password works by default.

## 5. Keep it from pausing again

Free projects pause after about a week with no activity. Either upgrade, or
make sure something hits the API regularly.

## Security notes (decide before going live)

- The old SQL created an `exec_sql` function that the browser can call and that
  runs any SQL. A restored backup will still have it. The fresh schema leaves it
  out, and the app no longer calls it. Drop it from any restored backup.
- Wallet sign-in is verified server-side by the `wallet-auth` Edge Function
  (CIP-30 `signData` over a one-time challenge). It needs migration
  `20261213010000_wallet_auth.sql` and the function deployed; see
  `supabase/functions/README.md`.
