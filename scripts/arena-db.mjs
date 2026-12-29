// The arena's database rules in a real Postgres that runs inside Node, with three people in it: Ann and
// Bob have connected GitHub, and Cat hasn't. Used by test-arena-players.mjs.
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
export const [ann, bob, cat] = ['1', '2', '3'].map((n) => `${n.repeat(8)}-1111-4111-8111-111111111111`);
export const open = async (names = ['ann-gh', 'bob-gh']) => {
  const db = new PGlite(), file = (f) => readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8');
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
    create function auth.role() returns text language sql stable as $$ select nullif(current_setting('t.role', true), '') $$;
    create table auth.users (id uuid primary key); insert into auth.users values ('${ann}'), ('${bob}'), ('${cat}');
    create table auth.identities (user_id uuid, provider text, identity_data jsonb, last_sign_in_at timestamptz);
    create table public.profiles (user_id uuid primary key, username text);
    insert into public.profiles values ('${ann}', 'ann'), ('${bob}', 'bob'), ('${cat}', 'cat');
    insert into auth.identities values ('${ann}', 'github', '{"user_name":"${names[0]}"}', now()), ('${bob}', 'github', '{"user_name":"${names[1]}"}', now());
    grant usage on schema auth, public to authenticated, anon; grant execute on function auth.uid(), auth.role() to authenticated, anon;`);
  await db.exec(file('20261227200000_github_login.sql')); const sql = file('20261229010000_arena.sql'); await db.exec(sql); await db.exec(sql);
  /** Runs one query the way the website would: as somebody signed in, or as a visitor if `uid` is null. */
  const as = async (uid, q) => { const role = uid ? 'authenticated' : 'anon'; await db.exec(`set t.uid='${uid ?? ''}'; set t.role='${role}'; set role ${role};`); try { return Object.values((await db.query(q)).rows[0] ?? {})[0]; } catch (e) { return String(e.message); } finally { await db.exec('reset role'); } };
  for (const u of [ann, bob]) await as(u, 'select public.sync_github_login()');
  return { db, as };
};
