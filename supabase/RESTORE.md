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
   - **You have the backup**: restore it with `psql`, using the connection
     string from Project Settings > Database:
     `psql "<connection string>" -f <backup>.sql`
     The backup has the real schema and your data, so skip the next option.
   - **No backup / starting clean**: open the SQL editor and run
     `supabase/migrations/20261213000000_init_schema.sql`. It creates all
     tables, RLS policies, the sign-up trigger and the three storage buckets.
3. Re-upload storage files (profile images, banners, CVs) if your backup has them.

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
  out; the app only logs a warning without it.
- Wallet sign-in derives each account's password from the public wallet
  address, so it needs a server-side signature check before real use.
