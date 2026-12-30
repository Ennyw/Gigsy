// The arena tries transactions with a copy of the judge that runs in a browser, and has to read the bot's
// verdicts properly, because everything in it comes from them.
// Usage: node --no-warnings --import ./scripts/ts-hooks.mjs scripts/test-arena.mjs
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { randomly } from './round2/cases.mjs';
import { sha256 } from '../arena/shims/crypto.js';
let failed = 0; const ok = (name, pass, seen) => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}`); if (!pass) { failed++; if (seen !== undefined) console.log(seen); } };
for (const s of ['', 'gigsy bob', 'é'.repeat(55), 'x'.repeat(1000)]) ok(`the same hash for ${s.length} letters`, sha256(s) === createHash('sha256').update(s).digest('hex'));

process.env.ARENA_OUT = mkdtempSync(join(tmpdir(), 'arena-')); process.env.REACT_APP_SUPABASE_URL ??= 'https://example.supabase.co'; process.env.REACT_APP_SUPABASE_ANON_KEY ??= 'test';
await import('./build-arena.mjs');
const dir = join(process.env.ARENA_OUT, 'static/arena'), code = readFileSync(join(dir, readdirSync(dir).find((f) => f.startsWith('attacker-'))), 'utf8'), ours = JSON.parse(readFileSync(new URL('../bounty/round-2/plutus.json', import.meta.url), 'utf8')).validators.find((v) => v.title === 'escrow.escrow.else').compiledCode, faulty = JSON.parse(readFileSync(new URL('./round2/examples.json', import.meta.url), 'utf8'));
const wrapped = join(dir, 'worker.cjs');
writeFileSync(wrapped, `const { parentPort } = require('node:worker_threads'); globalThis.onmessage = null; globalThis.postMessage = (m) => parentPort.postMessage(m);\n${code}\nparentPort.on('message', (data) => globalThis.onmessage({ data }));`);
const judge = (hex) => { const w = new Worker(wrapped); w.on('error', (e) => console.log(String(e?.message ?? e).slice(0, 300))); w.postMessage({ start: [hex, ours] }); return { w, check: (tx) => new Promise((done) => { w.once('message', (m) => done(m.said)); w.postMessage({ tx }); }) }; };
const pay = { spend: [{ lock: 100, poster: 'alice', do: { award: 'bob' } }, { wallet: 'alice', ada: 50 }], pay: [['bob', 100]], signed: ['alice'] }, mine = judge(ours);
for (const [name, tx, want] of [['a payout', pay, { opened: true, should: true }], ['one that nobody signed', { ...pay, signed: [] }, { opened: false, should: false }]]) { const said = await mine.check(tx); ok(name, JSON.stringify(said) === JSON.stringify(want), said); }
const never = await mine.check({ ...pay, pay: [['bob', 900]] }); ok('one that Preprod would never take', /pays out more/.test(never.no), never);
let caught = 0; const names = Object.keys(faulty).slice(0, 6), tries = []; for (const { tx } of randomly('hunt 0')) { tries.push(tx); if (tries.length === 1500) break; }
for (const k of names) { const j = judge(faulty[k]); for (const tx of tries) { const a = await j.check(tx); if (!a.no && a.opened !== a.should) { caught++; break; } } j.w.terminate(); }
ok(`it sees holes: ${caught} of ${names.length} faulty contracts`, caught >= 3); mine.w.terminate();

// Moves come from the bot's real words, so this runs its own replies through the reader.
const { answer } = await import('./round2/bot.mjs'), { empty } = await import('./round2/crown.mjs'), { ROUND2 } = await import('../src/config/challenge.ts');
const { build } = await import('esbuild'), out = join(process.env.ARENA_OUT, 'moves.mjs');
await build({ entryPoints: ['arena/moves.js'], bundle: true, format: 'esm', outfile: out, define: { 'process.env.REACT_APP_ROUND2_THREAD': 'undefined' }, logLevel: 'error' });
const { verdict, dailies, dailyPoints, pointsOf, holding, held1, levelOf, LEVEL, round1 } = await import(out), s = empty(), when = new Date(Date.parse(ROUND2.opens) + 3600e3).toISOString(), hexes = Object.values(faulty);
let judged; const say = async (login, body) => { const r = await answer(s, { user: { login }, created_at: when, body, html_url: 'https://github.com/x#issuecomment-1' }, { judge: async () => judged, rob: async () => ({ answers: [judged] }), contractOf: async () => ours, round: ROUND2, today: ROUND2.today, now: () => when, tests: [] }); return r && verdict({ id: 1, created_at: when, body: r.body }); };
const safe = (award) => ({ ok: true, award, bytes: 200, mem: 30000, cpu: 13000000, checks: 50789 }), is = (m, want) => m && Object.entries(want).every(([k, v]) => m[k] === v);
judged = safe(12000); let m = await say('ann', `/cheaper\n${hexes[0]}`); ok('taking the crown', is(m, { kind: 'crown', who: 'ann', cost: 12000 }), m);
judged = safe(11990); m = await say('bob', `/cheaper\n${hexes[1]}`); ok('safe, but not cheap enough', is(m, { kind: 'safe', who: 'bob', cost: 11990, needs: 11880, place: 1 }), m);
judged = { ok: false, why: 'It let ADA out in a transaction our contract refuses.' }; m = await say('bob', `/cheaper\n${hexes[2]}`); ok('not safe', is(m, { kind: 'unsafe', who: 'bob' }), m);
const tx = `/break\n${JSON.stringify(pay)}`; judged = { broke: false, opened: true, should: true }; m = await say('cat', tx); ok('a robbery that bounced', is(m, { kind: 'held', who: 'cat', from: 'ann' }), m);
ok('a mistake is not a move', (await say('cat', '/break\nhello')) === null); ok('nor is somebody pretending to be the bot’s friend', verdict({ id: 1, body: 'hello **ann**' }) === null);
judged = { broke: true, opened: true, should: false }; m = await say('cat', tx); ok('a robbery', is(m, { kind: 'robbery', who: 'cat', from: 'ann' }) && !!m.held, m);
ok('levels start at 1, and the first move is always worth one', levelOf(0) === 1 && levelOf(1) === 2 && [2, 3, 9, 20].every((n) => levelOf(LEVEL(n)) === n && levelOf(LEVEL(n) - 1) === n - 1));
ok('Round 1 counts', round1.length > 25 && pointsOf(round1).ramosn > pointsOf(round1).kenerik);
const day = 24 * 3600e3, h = holding([{ who: 'ann', at: 0 }, { who: 'bob', at: 90 * 60e3 }, { who: 'ann', at: 150 * 60e3 }], 180 * 60e3); ok('time on the crown adds up across turns', h.ann === 120 * 60e3 && h.bob === 60 * 60e3 && pointsOf([], h).ann === 2, h);
ok('all of Round 1 is accounted for', Object.values(held1).reduce((a, b) => a + b, 0) === day + (4 * 60 + 37) * 60e3, held1);
{
  const T = Date.parse('2026-12-30T12:00:00Z'), at = (h) => new Date(T + h * 3600e3).toISOString(), list = [{ who: 'ann', cost: 12000, at: at(-30) }, { who: 'bob', cost: 11000, at: at(-29) }, { who: 'ann', cost: 11500, at: at(-28) }, { who: 'ann', cost: 11400, at: at(-3) }, { who: 'cat', cost: 13000, at: at(-2) }, { who: 'cat', cost: 12500, at: at(-1) }, { who: 'eve', cost: 9000, at: at(-1), down: at(0) }], d = dailies(list, T, T + 5 * 24 * 3600e3), [first, today] = d;
  ok('the day’s goals', d.length === 2 && first.done && first.jump.who === 'ann' && first.jump.by === 500 && first.fresh.who === 'bob' && !today.done && today.jump.who === 'cat' && today.jump.by === 500 && today.fresh.cost === 12500, d);
  const p = dailyPoints(d); ok('they pay out when the day is over', p.ann === 3 && p.bob === 3 && !p.cat, p); ok('a quiet day still has its goals', dailies(list, T + 24 * 3600e3, T + 5 * 24 * 3600e3).at(-1).jump === null);
}
{
  const { mineOnly } = await import('../arena/commits.js'), c = (sha, owner, by, message, at) => ({ sha, html_url: `https://github.com/${owner}/thing/commit/${sha}`, author: by && { login: by }, commit: { message, committer: { date: at } } });
  const l = mineOnly('Ann', [c('1', 'ann', 'Ann', 'older', '2026-12-29T10:00:00Z'), c('2', 'mallory', 'Ann', 'made up in her name', '2026-12-29T12:00:00Z'), c('3', 'Ann', 'bob', 'somebody else’s', '2026-12-29T12:00:00Z'), c('4', 'ann', 'ann', 'newest\n\nand the rest', '2026-12-29T11:00:00Z'), c('4', 'ann', 'ann', 'newest', '2026-12-29T11:00:00Z'), c('5', 'ann', null, 'nobody', '2026-12-29T11:00:00Z'), {}, null]);
  ok('only your own commits, in your own repos', l.map((x) => x.sha).join() === '4,1' && l[0].text === 'newest' && l[0].repo === 'thing', l); ok('no commits, no trouble', mineOnly('ann', null).length === 0 && mineOnly('ann', {}).length === 0);
}
process.exit(failed ? 1 : 0);
