// The database rules for the arena's bricks, in a real Postgres that runs inside Node.
// Usage: npm install --no-save @electric-sql/pglite@0.3 && node scripts/test-arena-bricks.mjs
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite(); let failed = 0;
const ok = (name, pass, seen) => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}`); if (!pass) { failed++; console.log(seen); } };
const [ann, bob, cat] = ['1', '2', '3'].map((n) => `${n.repeat(8)}-1111-4111-8111-111111111111`), A = 'aaaaaaaaaaaa', B = 'bbbbbbbbbbbb';
await db.exec(`create role anon; create role authenticated; create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
  create function auth.role() returns text language sql stable as $$ select nullif(current_setting('t.role', true), '') $$;
  create table auth.users (id uuid primary key); insert into auth.users values ('${ann}'), ('${bob}'), ('${cat}');
  create table auth.identities (user_id uuid, provider text, identity_data jsonb, last_sign_in_at timestamptz);
  create table public.profiles (user_id uuid primary key, username text);
  insert into public.profiles values ('${ann}', 'ann'), ('${bob}', 'bob'), ('${cat}', 'cat');
  insert into auth.identities values ('${ann}', 'github', '{"user_name":"ann-gh"}', now()), ('${bob}', 'github', '{"user_name":"bob-gh"}', now());
  grant usage on schema auth, public to authenticated, anon; grant execute on function auth.uid(), auth.role() to authenticated, anon;`);
const file = (f) => readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8');
await db.exec(file('20261227200000_github_login.sql')); const sql = file('20261229010000_arena_bricks.sql'); await db.exec(sql); await db.exec(sql); ok('it can run twice', true);
const as = async (uid, q, role = 'authenticated') => { await db.exec(`set t.uid='${uid ?? ''}'; set t.role='${role}'; set role ${role};`); try { return Object.values((await db.query(q)).rows[0] ?? {})[0]; } catch (e) { return String(e.message); } finally { await db.exec('reset role'); } };
const lay = (u, c, n) => as(u, `select public.arena_lay('${c}', ${n})`), tower = (c) => as(null, `select public.arena_tower('${c}')`, 'anon'), later = (s) => db.exec(`update public.arena_bricks set updated_at = updated_at - interval '${s} seconds'`);
await as(ann, 'select public.sync_github_login()'); await as(bob, 'select public.sync_github_login()');

let r = await lay(ann, A, 50); ok('your bricks go under your own GitHub name', r.mine === 50 && r.top[0].login === 'ann-gh', r);
ok('without GitHub connected you cannot', /Connect GitHub/.test(await lay(cat, A, 5)));
ok('signed-out people cannot', /permission denied/.test(await as(null, `select public.arena_lay('${A}', 5)`, 'anon')));
r = await lay(ann, A, 1000000); ok('asking again at once gets you nothing much', r.mine < 100, r);
await later(10); r = await lay(ann, A, 1000000); ok('ten seconds is ten seconds of bricks', r.mine >= 170 && r.mine < 260, r);
const was = r.mine; await later(864000); r = await lay(ann, A, 1000000); ok('a week away is two minutes at most', r.mine === was + 1440, r);
r = await lay(ann, B, 1000000); ok('another contract shares the same clock', r.mine < 40, r);
await lay(bob, A, 30); r = await tower(A); ok('anyone can see the tower', r.people === 2 && r.total === was + 1440 + 30 && r.top.map((t) => t.login).join() === 'ann-gh,bob-gh', r);
for (const [c, n] of [['nope', 5], [A, -5], [A, 'null'], ["AAAAAAAAAAAA", 5]]) ok(`refuses ${c} ${n}`, /does not look right/.test(await lay(bob, c, n)));
for (const q of ['select * from public.arena_bricks', `update public.arena_bricks set bricks = 9`, `insert into public.arena_bricks values ('${bob}', '${A}', 9)`]) ok(`nobody can ${q.split(' ')[0]} it directly`, /permission denied/.test(await as(bob, q)));
await db.exec(`delete from auth.identities where user_id='${bob}'`); await as(bob, 'select public.sync_github_login()'); r = await tower(A); ok('disconnecting takes your name off', r.people === 1, r);
process.exit(failed ? 1 : 0);
