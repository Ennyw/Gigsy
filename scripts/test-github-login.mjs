// The database rules for connecting GitHub, in a real Postgres that runs inside Node.
// Usage: npm install --no-save @electric-sql/pglite@0.3 && node scripts/test-github-login.mjs
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite(); let failed = 0;
const ok = (name, pass, seen) => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}`); if (!pass) { failed++; console.log(seen); } };
const [ann, bob] = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];
await db.exec(`create role anon; create role authenticated; create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
  create function auth.role() returns text language sql stable as $$ select nullif(current_setting('t.role', true), '') $$;
  create table auth.identities (user_id uuid, provider text, identity_data jsonb, last_sign_in_at timestamptz);
  create table public.profiles (user_id uuid primary key, username text);
  insert into public.profiles values ('${ann}', 'ann'), ('${bob}', 'bob');
  grant usage on schema auth, public to authenticated, anon; grant execute on function auth.uid(), auth.role() to authenticated, anon;
  grant select, insert, update on public.profiles to authenticated;`);
const sql = readFileSync(new URL('../supabase/migrations/20261227200000_github_login.sql', import.meta.url), 'utf8');
await db.exec(sql); await db.exec(sql); ok('it can run twice', true);
const as = async (uid, q, role = 'authenticated') => { await db.exec(`set t.uid='${uid ?? ''}'; set t.role='${role}'; set role ${role};`); try { return (await db.query(q)).rows; } catch (e) { return String(e.message); } finally { await db.exec('reset role'); } };
const login = async (u) => (await db.query(`select github_login g from public.profiles where user_id='${u}'`)).rows[0].g;
const link = (u, name) => db.exec(`insert into auth.identities values ('${u}', 'github', '{"user_name":"${name}"}', now())`);

ok("nobody can type in somebody's name", /only be set by connecting/.test(await as(bob, `update public.profiles set github_login='MoFayaz' where user_id='${bob}'`)));
ok('other changes still work', Array.isArray(await as(bob, `update public.profiles set username='bobby' where user_id='${bob}'`)));
await as(bob, 'select public.sync_github_login()'); ok('nothing connected, nothing set', (await login(bob)) === null);
await link(ann, 'MoFayaz'); let r = await as(ann, 'select public.sync_github_login() g'); ok('connecting sets your own', r[0].g === 'MoFayaz' && (await login(ann)) === 'MoFayaz' && (await login(bob)) === null, r);
await link(bob, 'mofayaz'); await as(bob, 'select public.sync_github_login()'); ok('a name is only ever on one profile', (await login(bob)) === 'mofayaz' && (await login(ann)) === null);
await db.exec(`delete from auth.identities where user_id='${bob}'`); await as(bob, 'select public.sync_github_login()'); ok('disconnecting clears it', (await login(bob)) === null);
ok('signed-out people cannot call it', /permission denied/.test(await as(null, 'select public.sync_github_login()', 'anon')));
process.exit(failed ? 1 : 0);
