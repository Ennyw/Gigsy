// The arena attacks contracts with a copy of the judge that runs in a browser. It has to be the same judge.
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
/** Runs the real, built worker until `enough` of what it posts. Gives up after a while. */
const attack = (hex, seed, enough, wait = 20_000) => new Promise((done) => {
  const w = new Worker(wrapped), seen = [], end = (r) => { clearTimeout(late); w.off('message', hear); done({ r, seen, w }); }, late = setTimeout(() => end(null), wait);
  const hear = (m) => { seen.push(m); if (enough(seen)) end(m); };
  w.on('message', hear); w.on('error', (e) => { console.log(String(e?.message ?? e).slice(0, 300)); end(null); }); w.postMessage({ start: [hex, ours, seed] });
});
const count = (l) => l.reduce((n, m) => n + (m.n ?? 0), 0), { seen, w } = await attack(ours, 'same', (l) => count(l) > 1500), n = count(seen);
const byHand = (tx) => new Promise((done) => { const hear = (m) => { if (m.said) { w.off('message', hear); done(m.said); } }; w.on('message', hear); w.postMessage({ tx }); });
let at = 0, real; for (const { tx } of randomly('same 0')) { real = tx; if (++at === n) break; }
ok(`${n} attacks, in the same order as the judge would`, JSON.stringify(seen.at(-1).r.tx) === JSON.stringify(real), seen.at(-1).r.tx); ok('our own contract holds', seen.every((m) => !m.r.broke));
const pay = { spend: [{ lock: 100, poster: 'alice', do: { award: 'bob' } }, { wallet: 'alice', ada: 50 }], pay: [['bob', 100]], signed: ['alice'] };
for (const [name, tx, want] of [['a payout', pay, { opened: true, should: true }], ['one that nobody signed', { ...pay, signed: [] }, { opened: false, should: false }]]) { const said = await byHand(tx); ok(`${name}, by hand`, JSON.stringify(said) === JSON.stringify(want), said); }
const never = await byHand({ ...pay, pay: [['bob', 900]] }); ok('one that Preprod would never take', /pays out more/.test(never.no), never); w.terminate();
let caught = 0; const names = Object.keys(faulty).slice(0, 6);
for (const k of names) { const a = await attack(faulty[k], 'hunt', (l) => l.at(-1).r?.broke, 8000); if (a.r?.r?.broke) caught++; a.w.terminate(); }
ok(`it finds holes: ${caught} of ${names.length} faulty contracts`, caught >= 3);
process.exit(failed ? 1 : 0);
