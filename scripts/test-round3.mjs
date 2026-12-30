// Challenge 3: the judge, the time lock, and the bot on a pretend thread. The real contracts are still
// locked, so this plays with eight copies of the warm-up.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';

const book = JSON.parse(fs.readFileSync(new URL('../bounty/round-3/plutus.json', import.meta.url), 'utf8')).validators, ours = book.find((v) => v.title === 'warm_up.echo.spend').compiledCode, IDS = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel'];
const drafts = fs.mkdtempSync(`${os.tmpdir()}/round-3-`); IDS.forEach((id, i) => fs.writeFileSync(`${drafts}/${i + 1}.json`, JSON.stringify({ n: i + 1, id, ours, source: '// ours', code: `export default ({ whole, change }) => ({ name: 'The ${id}', does: 'A pretend one.', datum: 'a number', redeemer: 'the same', fits: whole, open: (t, i, d) => i.do === d || i.do?.the === 'datum', good: ({ pick }) => { const n = pick([0, 1, 42]); return { spend: [{ lock: 100, datum: n, do: n }] }; }, score: [{ spend: [{ lock: 100, datum: 7, do: 7 }, change], signed: ['dave'] }] })` })));
process.env.ROUND3_DRAFTS = drafts;
const { LEVELS, OURS, PAR, WARMUP, judge, randomly, rob } = await import('./round3/judge.mjs'), { make, rules } = await import('./round3/levels.mjs'), { load, run } = await import('./round2/world.mjs');

const N = Number(process.env.RANDOM_CASES ?? 6000), ok = (t) => console.log(`ok ${t}`), program = load(ours);
{ let n = 0, opens = 0; for (const { tx, t } of randomly(WARMUP, 'test')) { if (n++ >= N) break; const should = rules(WARMUP, t); if (should) opens++; assert.equal(!!run(program, t), should, JSON.stringify(tx)); } assert.ok(opens > N * .2 && opens < N * .95, `${opens} of ${N} open`); ok(`the warm-up agrees with its rules ${N} times, and opens ${opens}`); }
{ const { findHex } = await import('./round2/words.mjs'), small = `582d${'0a'.repeat(45)}`; assert.equal(findHex(`\n${small}\n\nWords`), small); ok('even a tiny contract is found in a post'); }
// A contract that says yes to anything that looks like a scored transaction has to be caught.
{ const { make } = await import('./round3/levels.mjs'), coins = (t) => t.ins.map((i) => `${i.address.id} ${i.value.get('')} ${i.datum}`).sort().join(); let n = 0; const caught = WARMUP.score.map(() => 0), looks = WARMUP.score.map((tx) => coins(make(tx)));
  for (const { t } of randomly(WARMUP, 'examples')) { if (n++ >= 20_000) break; const k = looks.indexOf(coins(t)); if (k >= 0 && !rules(WARMUP, t)) caught[k]++; } assert.ok(caught.every((c) => c > 40), `caught ${caught}`); ok(`a contract that only knows the scored transactions is caught ${Math.min(...caught)} times`); }
// Both of the holes ramosn found: somebody who isn't involved signing first, and an answer that matches what's wrong with a payment.
{ const { keyOf } = await import('./round2/world.mjs'); const paying = { ...WARMUP, good: (d) => ({ ...WARMUP.good(d), pay: [['alice', 5]] }) }; let n = 0, first = 0, spelled = 0;
  for (const { tx, t } of randomly(paying, 'ramosn')) { if (n++ >= 20_000) break; if (tx.signed?.some((s) => /^[xy]\d+$/.test(s) && t.signed[0] === keyOf(s)) && t.signed.length > 1) first++; const paid = (tx.pay ?? []).map((p) => p[1]?.datumHash).filter((x) => x !== undefined).map((x) => JSON.stringify(x)); if (tx.spend.some((x) => x.do?.fields?.[1]?.hash !== undefined && paid.includes(JSON.stringify(x.do.fields[1].hash)))) spelled++; }
  assert.ok(first > 200 && spelled > 40, `${first} ${spelled}`); ok(`a stranger signs first ${first} times, and an answer spells out a bad payment ${spelled} times`); }
const made = JSON.parse(fs.readFileSync(new URL('./round3/languages.json', import.meta.url), 'utf8'));
for (const [language, hex] of Object.entries(made)) { const v = judge('warm-up', hex, [], N); assert.ok(v.ok, `${language}: ${v.why}`); ok(`the warm-up in ${language} costs ${v.cost}, and ours ${v.par}`); }
{ const open = JSON.parse(fs.readFileSync(new URL('../bounty/round-2/plutus.json', import.meta.url), 'utf8')).validators.find((v) => v.title === 'escrow.escrow.else').compiledCode; assert.ok(!judge('warm-up', open, [], 500).ok); assert.deepEqual(rob('warm-up', ours, { spend: [{ lock: 100, datum: 7, do: 8 }] }), { broke: false, opened: false, should: false }); ok('something else doesn\'t pass'); }

// ---- The lock, with a number that drand published in 2023
const { lock, roundAt, timeOf, unlock } = await import('./round3/lock.mjs'), PAST = 1_000_000, real = globalThis.fetch;
globalThis.fetch = async (url) => (String(url).endsWith(`/public/${PAST}`) ? new Response(JSON.stringify({ round: PAST, randomness: 'b22aad4794f7451896f7a371aa46106fd84d919f3f569acd5b2fddf1d1440af3', signature: '83ad29e4c409f9470fc2ef02f90214df49e02b441a1a241a82d622d9f608ef98fd8b11a029f1bee9d9e83b45088abe72' })) : new Response('too early', { status: 425 }));
assert.equal(await unlock(PAST, await lock(PAST, 'hello')), 'hello'); const later = roundAt(Date.parse('2030-01-01T18:00:00Z')); assert.equal(timeOf(later), Date.parse('2030-01-01T18:00:00Z'));
await assert.rejects(unlock(later, await lock(later, 'hello'))); await assert.rejects(unlock(PAST, await lock(later, 'hello')), 'an old number can\'t open a new lock'); globalThis.fetch = real; ok('the lock opens on time, and not before');
if (process.env.CI) { assert.equal(await unlock(PAST, await lock(PAST, 'over the internet')), 'over the internet'); const soon = roundAt(Date.now() + 864e5); await assert.rejects(unlock(soon, await lock(soon, 'too soon'))); ok('and with the real drand'); }
{ const { ROUND3 } = await import('../src/config/challenge.ts'); for (let n = 1; n <= 8; n++) { const s = JSON.parse(fs.readFileSync(new URL(`./round3/sealed/${n}.json`, import.meta.url), 'utf8')), at = Date.parse(ROUND3.opens); assert.ok(Math.abs(timeOf(s.round) - at) < 3000, `contract ${n} is locked to the wrong time`); assert.match(s.box, /^-----BEGIN AGE ENCRYPTED FILE-----/); } ok('all eight are locked to when they open'); }

// ---- The bot
const { run: bot } = await import('./round3/bot.mjs'), { read } = await import('./round3/board.mjs'), { clans, players } = await import('./round3/game.mjs'), { language, which } = await import('./round3/words.mjs');
const T0 = Date.parse('2027-01-01T18:00:00Z'), round = { n: 3, opens: new Date(T0).toISOString(), ends: new Date(T0 + 10 * 864e5).toISOString() };
const talk = []; let issue = 'A new thread', clock = T0 - 3600e3, id = 100;
const gh = async (method, path, body) => {
  if (method === 'PATCH') { issue = body.body; return {}; }
  if (method === 'POST') { const c = { id: ++id, body: body.body, user: { login: 'github-actions[bot]', type: 'Bot' }, created_at: new Date(clock).toISOString() }; talk.push(c); return c; }
  if (path.startsWith('issues/comments/')) return talk.find((c) => c.id === +path.split('/')[2]);
  return path.includes('/comments?') ? talk.filter((c) => c.created_at >= (/since=([^&]+)/.exec(path)?.[1] ?? '')) : { body: issue };
};
const quiet = async (f) => { const l = console.log; console.log = () => {}; try { return await f(); } finally { console.log = l; } };
const go = (over = {}) => quiet(() => bot({ gh, number: 1, round, now: () => new Date(clock).toISOString(), ...over }));
const post = async (login, body, over) => { clock += 60_000; talk.push({ id: ++id, body, user: { login, type: 'User' }, created_at: new Date(clock).toISOString(), html_url: `https://github.com/x#issuecomment-${id}` }); await go(over); return talk.at(-1).body; };
const has = (text, ...bits) => { for (const b of bits) assert.ok(text.includes(b), `"${b}" should be in:\n${text.slice(0, 700)}`); };
const costs = (cost) => ({ judge: async () => ({ ok: true, cost, bytes: 9, mem: 9, cpu: 9, checks: 20_002 }) }), spare = Object.values(JSON.parse(fs.readFileSync(new URL('./round2/examples.json', import.meta.url), 'utf8'))).map((v) => v?.hex ?? v).filter((v) => typeof v === 'string' && /^[0-9a-f]{100,}$/.test(v)), other = (n) => spare[n], P = PAR.alpha;

has(await post('ann', `/cheaper alpha in Python\n${made.python}`), 'open on Friday 1 January');
has(await post('ann', '/clan Snakes'), "you've started a clan: **Snakes**"); assert.ok(!/alpha|bravo/i.test(issue + talk.map((c) => c.user.type === 'Bot' ? c.body : '').join()), 'they have to stay a surprise');
clock = T0 + 1000; await go(); has(talk.at(-1).body, '# All 8 are open', 'The alpha', 'The bravo', 'in Aiken'); has(issue, '**All 8 are open.**', 'The bravo'); assert.deepEqual(read(issue).levels.length, 8);
const n0 = talk.length; await go(); assert.equal(talk.length, n0, 'it only announces them once');
has(await post('ann', `/cheaper alpha in Python\n${made.python}`), 'The alpha works in Python'.replace('The', 'the'), 'first Python contract', 'still counts at that until yours is cheaper');
has(await post('bob', `/cheaper alpha in opshin\n${made.python}`), 'already entered that exact contract');
has(await post('bob', `/cheaper alpha in TypeScript\n${made.typescript}`), 'first TypeScript contract');
has(await post('bob', '/cheaper something\nab'), 'which contract is that for?');
has(await post('cat', '/clan snakes'), 'welcome to **Snakes**'); has(await post('ann', '/clan leave'), 'only change clans once a day'); has(await post('cat', '/clan <b>'), 'letters and numbers');
has(await post('cat', `/cheaper alpha in Rust\n${other(1)}`, costs(P - 294)), '# New crown','/win/cat/alpha', 'The alpha is yours', 'number 1 in the race');
has(await post('dan', `/cheaper alpha\n${other(2)}`, costs(P - 295)), '# New crown', 'taken from cat', '@cat (by 1)');
has(await post('cat', `/cheaper alpha in Blood\n${other(3)}`, costs(P - 100)), 'your best is already');
{ const s = read(issue); assert.deepEqual(players(s, ['alpha'], PAR).map((p) => [p.name, p.total]), [['dan', P - 295], ['cat', P - 294], ['ann', P], ['bob', P]]); assert.deepEqual(clans(s, ['alpha'], PAR).map((c) => [c.name, c.total, c.members]), [['Snakes', P - 294, 2]]); assert.deepEqual(s.levels[0], { ...s.levels[0], id: 'alpha', par: P }); }
await post('eve', `/cheaper bravo\n${JSON.parse(fs.readFileSync(new URL('../bounty/round-2/plutus.json', import.meta.url), 'utf8')).validators.find((v) => v.title === 'escrow.escrow.else').compiledCode}`, costs(10));
has(await post('ann', '/bug bravo\n{"spend":[{"lock":100,"datum":7,"do":7}]}'), 'good catch', '@eve'); assert.ok(!read(issue).entries.some((e) => e.login === 'eve'));
clock = T0 + 11 * 864e5; await go(); has(talk.at(-1).body, "# That's it", 'dan'); has(await post('ann', '/clan Late'), 'this one is over');
assert.deepEqual(['alpha in Rust', 'The Bravo in plu-ts', '4 in Go', 'three'].map((w) => [which(w), language(w)]), [[0, 'Rust'], [1, 'TypeScript'], [3, 'Go'], [-1, null]]);
ok('the bot: opening, crowns, clans, languages and bugs');
fs.rmSync(drafts, { recursive: true });
