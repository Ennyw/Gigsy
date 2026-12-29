// Who can play as whom in the arena, and how fast bricks can go down.
// Usage: npm install --no-save @electric-sql/pglite@0.3 && node scripts/test-arena-players.mjs
import { ann, bob, cat, open } from './arena-db.mjs';
let failed = 0;
const ok = (name, pass, seen) => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}`); if (!pass) { failed++; console.log(seen); } };
const { db, as } = await open(), A = 'aaaaaaaaaaaa', B = 'bbbbbbbbbbbb', device = (n) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`, names = (r) => r.players?.map((p) => p.login).join();
const here = (u, d, c = A, n = 0, seen = 0) => as(u, `select public.arena_here('${c}', '${device(d)}', ${n}, ${seen})`), later = (s) => db.exec(`update public.arena_bricks set updated_at = updated_at - interval '${s} seconds'; update public.arena_players set at = at - interval '${s} seconds'`);

let r = await here(ann, 1, A, 50); ok('you play under your own GitHub name', r.mine === 50 && names(r) === 'ann-gh' && r.top[0].login === 'ann-gh', r);
r = await here(cat, 2, A, 50); ok('without GitHub connected you count, but have no name and no bricks', r.here === 2 && r.mine === null && r.total === 50 && names(r) === 'ann-gh', r);
r = await here(null, 3, A, 50); ok("and the same if you're not signed in", r.here === 3 && r.mine === null && r.total === 50 && names(r) === 'ann-gh', r);
r = await here(bob, 4); ok('somebody new shows up at once', r.here === 4 && names(r) === 'ann-gh,bob-gh', r);
r = await here(ann, 5); ok('two tabs are one player', r.here === 4 && names(r) === 'ann-gh,bob-gh', r);
r = await here(bob, 1); ok("using somebody's device number doesn't make you them", !r.players.some((p) => p.login === 'ann-gh' && p.bricks === 0) && r.mine === 0, r);
await here(null, 3, B, 0, 7); r = await here(null, 6); ok('everyone hears about a new fight', r.seen === 7, r);
await later(16); r = await here(bob, 4); ok('people who leave are gone', r.here === 1 && names(r) === 'bob-gh' && r.seen === 0, r); ok('but their bricks stay', r.total === 50, r);

r = await here(ann, 1, A, 1000000); const was = r.mine; ok('16 seconds is 16 seconds of bricks', was > 50 + 180 && was < 50 + 230, r);
r = await here(ann, 1, A, 1000000); ok('asking again at once gets you nothing much', r.mine - was < 40, r); const now = r.mine;
await later(864000); r = await here(ann, 1, A, 1000000); ok('a week away is two minutes at most', r.mine === now + 1440, r);
r = await here(ann, 1, B, 1000000); ok('another contract shares the same clock', r.mine < 40, r);
for (const [c, d, n] of [['nope', 1, 5], [A, 1, -5], [A, 1, 'null'], ['AAAAAAAAAAAA', 1, 5]]) ok(`refuses ${c} ${n}`, /does not look right/.test(await here(bob, d, c, n)));
for (const u of [bob, null]) for (const q of ['select * from public.arena_bricks', 'select * from public.arena_players', 'update public.arena_bricks set bricks = 9', `insert into public.arena_players values ('${device(9)}', '${ann}', '${A}')`]) ok(`${u ? 'nobody' : 'no visitor'} can ${q.slice(0, 40)}`, /permission denied/.test(await as(u, q)));
await db.exec(`insert into public.arena_players (device, contract) select gen_random_uuid(), '${A}' from generate_series(1, 2100)`); await here(null, 77); r = await here(bob, 4); ok('a flood of nobodies has a limit, and players still get in', r.here <= 2105 && names(r).includes('bob-gh'), r);
await db.exec(`delete from public.arena_players; delete from auth.identities where user_id='${bob}'`); await as(bob, 'select public.sync_github_login()'); r = await here(bob, 4); ok('disconnecting takes your name off', r.here === 1 && names(r) === '', r);
process.exit(failed ? 1 : 0);
