// Round 2: the contract, the judge, the crown rules and the bot.
// Usage: node --import ./scripts/ts-hooks.mjs scripts/test-round2.mjs
import fs from 'node:fs';
import { judgeApart, robApart } from './round2/apart.mjs';
import { read, write } from './round2/board.mjs';
import { DAILY, run } from './round2/bot.mjs';
import { AWARDS, FIXED, REFUNDS, randomly } from './round2/cases.mjs';
import { empty, howLong, passed, phase, scored, standing } from './round2/crown.mjs';
import { OURS, clean, fingerprint, judge, measure, rob } from './round2/judge.mjs';
import { compare } from './round2/ledger.mjs';
import { findHex, findTx } from './round2/words.mjs';
import { Impossible, allowed, build, contexts, load, run as evaluate } from './round2/world.mjs';
const { ROUND2 } = await import('../src/config/challenge.ts');

let failed = 0;
const ok = (name, cond, got) => { if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); if (!cond && got !== undefined) console.log('      got:', got); };
const json = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const examples = json('./round2/examples.json');

// ---- The contract. Three versions of the same rules, written separately, have to agree on everything:
// the real one, the same thing in ordinary Aiken, and the rules in plain JavaScript.
const RANDOM = Number(process.env.RANDOM_CASES ?? 40_000), seed = process.env.SEED ?? 'gigsy';
const real = load(OURS), plain = load(json('../bounty/round-2/plutus.json').validators.find((v) => v.title === 'plain.plain.spend').compiledCode);
const tally = { yes: 0, no: 0, wrong: [] };
const agree = (tx, t = build(tx)) => {
  const shown = contexts(t), rules = allowed(t), said = [real, plain].map((p) => !!evaluate(p, t, shown));
  tally[rules ? 'yes' : 'no']++;
  if (said.some((x) => x !== rules)) tally.wrong.push(JSON.stringify({ tx, rules, real: said[0], plain: said[1] }));
};
FIXED.forEach((tx) => agree(tx));
let n = 0;
for (const { tx, t } of randomly(seed)) { if (n++ >= RANDOM) break; agree(tx, t); }
ok(`the contract, its readable twin and the plain rules agree on ${(FIXED.length + RANDOM).toLocaleString('en-GB')} transactions`, !tally.wrong.length, tally.wrong.slice(0, 3));
ok('plenty of those should open, and plenty should not', tally.yes > RANDOM / 4 && tally.no > RANDOM / 4, tally);
ok('ordinary payouts and refunds all open', [...AWARDS, ...REFUNDS].every((tx) => allowed(build(tx))));
const v1 = json('../src/bounty-contract/plutus.json').validators[0].compiledCode;
const to = (who, more = {}) => ({ spend: [{ lock: 100, poster: 'alice', do: { award: who } }, { wallet: 'alice', ada: 50 }], pay: [[who, 100]], signed: ['alice'], ...more });
for (const [name, tx] of [['paying a script', to('script:alice')], ['paying the contract itself', to('script:lock')], ['one payment for two contracts', to('bob', { spend: [...to('bob').spend, { script: 'other', ada: 100 }] })]]) {
  ok(`Round 1's hole is closed: ${name}`, rob(v1, tx).opened && !rob(OURS, tx).opened);
}
ok('the price on the site is right', measure(OURS).award === ROUND2.today, measure(OURS));

// ---- What contracts are shown is what Preprod would show them
{
  let same = 0; const other = [];
  const list = [...FIXED.filter((_, i) => i % 6 === 0)];
  for (const { tx } of randomly('ledger')) { if (list.length >= 160) break; list.push(tx); }
  for (const tx of list) {
    const t = build(tx);
    // The library can't build these without a second script to run.
    if (t.ins.filter((i) => i.ours).length !== 1 || t.ins.some((i) => i.address.script && !i.ours) || t.also.length || t.mint.size || !t.ins.find((i) => i.ours).datum) continue;
    const { theirs, ours } = await compare(tx);
    if (theirs === ours && theirs.length > 500) same++; else other.push(JSON.stringify(tx));
  }
  ok(`${same} transactions look exactly the same built by a real wallet library`, same > 60 && !other.length, other.slice(0, 3));
}

// ---- Describing a transaction
const cant = (tx) => { try { build(tx); return null; } catch (e) { if (e instanceof Impossible) return e.message; throw e; } };
for (const [name, tx] of Object.entries({
  'pays out more than it has': to('bob', { pay: [['bob', 5000]] }), 'spends no lock': { spend: [{ wallet: 'alice', ada: 50 }] }, 'has a word nobody knows': to('bob', { sined: ['alice'] }),
  'is not a transaction': 7, 'makes ADA out of nothing': to('bob', { spend: [{ lock: 100, poster: 'alice', do: 'refund' }] }), 'ends before it starts': to('bob', { from: 60, until: 0 }),
  'names someone oddly': to('bob <!-- -->'), 'pays dust': to('bob', { pay: [['bob', 0.5]] }), 'spends tokens it never had': to('bob', { pay: [['bob', { ada: 100, tokens: { coin: 1 } }]] }),
  'spends the lock as a wallet': to('bob', { spend: [...to('bob').spend, { script: 'lock', ada: 5 }] }), 'is very deep': to('bob', { spend: [{ lock: 100, poster: 'alice', do: [[[[[[[[0]]]]]]]] }] }), 'has a list where a name goes': to(['bob']),
  'has nonsense amounts': to('bob', { pay: [['bob', { ada: '1e9' }]] }), 'has no spend': {}, 'spends null': { spend: [null] }, 'pays null': to('bob', { pay: [null] }),
  'has a datum and a hash': to('bob', { pay: [['bob', { ada: 100, datum: 0, datumHash: 0 }]] }),
})) ok(`turned away: a transaction that ${name}`, !!cant(tx), cant(tx));
ok('a transaction is found in a comment, with words around it', findTx('/break\nLook at this {really}').bad && findTx('/break\n```json\n{"spend": [{"lock": 1}], "x": "}"}\n```\nIt works because {this}').tx?.x === '}');
ok('a contract split over lines is put back together', findHex(`/cheaper\n${OURS.slice(0, 500)}\n${OURS.slice(500)}`) === OURS);

{
  // Everything in CHEAPER.md's table, in one transaction
  const all = { spend: [{ lock: 100, poster: 'alice', deadline: -60, tokens: { coin: 5 }, stake: 'bob', do: { constr: 0, fields: [{ address: 'bob' }, { the: 'ref' }, { hash: 0 }, 'ab', []] } }, { lock: 5, datum: 'none', do: 'refund' }, { lock: 5, poster: 'carol', datum: 'hash', do: 'refund' }, { wallet: 'alice', ada: 50 }, { script: 'other', ada: 50, datum: { constr: 0, fields: [1] } }, { multisig: 'dave', ada: 9 }],
    pay: [['bob', '99.999999'], ['dave', { ada: 5, datum: 0, script: true }], ['carol', { ada: 5, tokens: { coin: 2 } }], ['bob+carol', { ada: 3, datumHash: 0 }], ['script:lock', 2]], signed: ['alice'], from: 60, until: 120, look: [{ wallet: 'bob', ada: 5 }], mint: { coin: 5 }, change: 'bob*', also: [{ as: 'mint', do: 'refund' }, { as: 'withdraw', by: 'other' }] };
  ok('everything in the guide can be written', cant(all) === null, cant(all));
}

// ---- The judge
const honest = await judgeApart(examples.honest);
ok('an honest contract that does it another way passes', honest.ok && honest.checks > 50_000, honest);
ok('our own contract passes', judge(OURS, [], 500).ok);
for (const [name, hex] of Object.entries(examples)) if (name !== 'honest') { const v = judge(hex, [], 0); ok(`caught by the fixed list alone: ${name}`, !v.ok && v.tx, v); }
{
  // The random ones have to be able to find these by themselves.
  for (const [name, hex] of Object.entries(examples)) if (name !== 'honest') {
    const p = load(clean(hex)); let i = 0, found = 0;
    for (const { t } of randomly(`find ${name}`)) { i++; if (!!evaluate(p, t) !== allowed(t)) { found = i; break; } if (i >= 5000) break; }
    ok(`found by random transactions alone: ${name}${found ? ` (number ${found})` : ''}`, found > 0);
  }
}
ok("Round 1's contract doesn't score", !judge(v1, [], 0).ok);
ok('an attack that worked before is tried first', judge(examples['pays-scripts'], [to('script:carol')]).attack === true);
for (const [name, hex] of [['half a contract', OURS.slice(0, 400)], ['noise', `5820${'ff'.repeat(32)}`], ['far too much', '00'.repeat(5000)], ['words', 'hello']]) ok(`turned away: ${name}`, !!(await judgeApart(hex)).bad);
ok('turned away: a program version Preprod does not have yet', /version 1.1.0/.test((await judgeApart(OURS.replace('010100', '010200'))).bad));
ok('a judge that takes too long is stopped', /too long/.test((await judgeApart(OURS, [], 50)).bad));
ok('an impossible robbery is explained', /ADA more/.test((await robApart(to('bob', { pay: [['bob', 900]] }), [OURS])).bad));

// ---- Who gets told they've been passed
{
  const s = empty(), post = (login, award) => { const before = s.crown?.login ?? '', e = { login, award, at: `2027-01-01T00:00:${String(s.entries.length).padStart(2, '0')}Z`, id: `${login}${award}` }, r = scored(s, e, 30_000); return passed(s, e, r.took ? before : null).map((p) => `${p.login} ${p.by}`).join(', '); };
  const got = [post('ann', 20_000), post('ben', 19_900), post('cat', 19_950), post('ben', 19_000), post('dan', 18_950), post('ann', 18_970), post('ann', 10_000), post('ann', 9_000)];
  ok('people are told when somebody passes them, once, and never by themselves', JSON.stringify(got) === JSON.stringify(['', '', '', 'ann 1000', 'cat 1000, ann 1050', 'cat 980', 'dan 8950, ben 9000', '']), got);
}

// ---- A whole round, on a pretend GitHub, with the real robberies
const T0 = Date.parse('2027-01-01T00:00:00Z'), round = { n: 2, opens: new Date(T0).toISOString(), ends: new Date(T0 + 100 * 3_600_000).toISOString() }, today = 30_000;
let clock = T0, id = 100;
const issue = { body: '' }, comments = [];
const iso = (t = clock) => new Date(t).toISOString();
const gh = async (method, path, body) => {
  const one = /issues\/comments\/(\d+)/.exec(path);
  if (one) return comments.find((c) => c.id === +one[1]);
  if (method === 'GET') return path.includes('/comments') ? (/[?&]page=1\b/.test(path) ? comments.map((c) => ({ ...c })) : []) : { ...issue };
  if (method === 'PATCH') { issue.body = body.body; return {}; }
  const c = { id: ++id, user: { login: 'bot', type: 'Bot' }, body: body.body, created_at: iso(), html_url: `https://github.com/x/${id}` };
  comments.push(c); return c;
};
// The judge lets everything through at a price we choose, so the robberies can be of contracts with real holes.
const price = {};
const pretend = async (hex) => ({ ok: true, award: price[hex], refund: 1, bytes: 1, mem: 1, cpu: 1, checks: 50_346 });
const quiet = async (f) => { const log = console.log; console.log = () => {}; try { return await f(); } finally { console.log = log; } };
const go = (judgeWith = pretend) => quiet(() => run({ gh, number: 1, round, today, now: () => iso(clock + 90_000), judge: judgeWith, rob: robApart, tests: ours }));
const says = async (login, body, minutes = 1, judgeWith) => {
  clock += minutes * 60_000;
  comments.push({ id: ++id, user: { login, type: 'User' }, body, created_at: iso(), html_url: `https://github.com/x/${id}` });
  const before = comments.length; await go(judgeWith);
  return comments.slice(before).map((c) => c.body).join('\n====\n');
};
let ours; // undefined: the real list of test contracts
const state = () => read(issue.body);
const enter = (login, name, award, minutes) => { const hex = name === 'v1' ? v1 : examples[name]; price[hex] = award; return says(login, `/cheaper\n${hex}`, minutes); };
const tx = (x) => `/break\n\`\`\`json\n${JSON.stringify(x)}\n\`\`\``;

ok('the thread starts by asking for a first crown', (await go(), /Nobody has the crown yet/.test(issue.body)) && state().seen === 0);
let r = await says('ann', tx(to('bob')));
ok('there is nothing to rob before there is a crown', /nobody has the crown/.test(r), r);
r = await says('ann', '/cheaper\nhello'); ok('an entry with no contract is explained', /couldn't find a compiled contract/.test(r), r);
r = await says('ann', `/cheaper\n${examples.honest}`); ok("our test contracts can't be entered", /our own test contracts/.test(r), r);
r = await says('ann', 'nice challenge!'); ok('ordinary comments get no answer', r === '', r);
ours = [];
price[OURS] = 31_000; r = await says('ann', `/cheaper\n${OURS}`); ok('a dearer contract gets no crown', /isn't cheaper yet/.test(r) && !state().crown, r);

r = await enter('ann', 'pays-scripts', 20_000);
ok('the first cheaper contract takes the crown', /New crown/.test(r) && state().crown.login === 'ann', r);
ok('the contract is kept in the reply, and never in the words', KEPT(comments.at(-1).body));
r = await enter('ben', 'extra-fields', 19_900);
ok('less than 1% cheaper stands, but takes nothing', /number 1 of the contracts/.test(r) && /19,800 lovelace or less/.test(r) && state().crown.login === 'ann', r);
r = await enter('fay', 'v1', 19_950); ok('a third one stands too', /number 2 of/.test(r), r);
r = await says('ann', `/cheaper\n59${(clean(examples['pays-scripts']).length / 2 - 2 - (clean(examples['pays-scripts']).startsWith('59') ? 1 : 0)).toString(16).padStart(4, '0')}${clean(examples['pays-scripts']).slice(clean(examples['pays-scripts']).startsWith('59') ? 6 : 4)}`); ok('the same contract wrapped differently is still the same contract', /already entered/.test(r), r);
r = await says('cat', tx(to('bob')), 5); ok('a transaction both agree on is a miss', /the crown holds/.test(r) && /1 try/.test(r), r);
r = await says('cat', tx(to('bob', { pay: [['bob', 900]] }))); ok('an impossible one is explained, and is not a try', /never take that transaction/.test(r) && state().tries === 1, r);
r = await says('cat', '/break\n{"spend": [}'); ok('a broken one is explained', /couldn't read that transaction/.test(r), r);

r = await says('cat', tx(to('script:bob')), 51);
ok('a robbery takes the crown, and takes down everyone with the same hole', /ROBBED/.test(r) && /1 more contract fell/.test(r) && /after 1 hour/.test(r) && state().crown.login === 'cat' && !state().crown.entry, r);
ok('the attack joins the tests, and the robbed contract falls', state().attacks.length === 1 && standing(state()).map((e) => e.login).join() === 'ben');
ok('nobody can rob a crown with no contract under it', /nothing to rob/.test(await says('dan', tx(to('script:bob')))));
r = await enter('dan', 'one-payment-for-two', 15_000);
ok("during the hour, a cheaper entry waits its turn", /cat has the crown until/.test(r) && state().crown.login === 'cat', r);
r = await enter('cat', 'no-signature', 15_500);
ok('a fix has to beat what is still standing', /your fix has to cost/.test(r) && !state().crown.entry, r);
r = await enter('cat', 'refund-with-extras', 14_990);
ok('a fix in time keeps the crown, from the moment of the robbery', /# Fixed/.test(r) && state().crown.entry && state().reigns.length === 2, r);
r = await says('cat', tx({ spend: [{ lock: 100, poster: 'alice', do: { constr: 1, fields: [0] } }, { wallet: 'alice', ada: 50 }], signed: ['alice'], from: 60 }), 10);
ok('robbing yourself scores nothing, but the hole still counts', /no points for that/.test(r) && state().thefts.length === 1 && state().attacks.length === 2 && state().crown.login === 'dan', r);
const two = to('bob', { spend: [...to('bob').spend, { lock: 100, poster: 'alice', do: { award: 'bob' } }] });
r = await says('ben', tx(two), 30);
ok('the crown can be robbed again', /ROBBED/.test(r) && state().crown.login === 'ben' && state().thefts.at(-1).from === 'dan', r);
r = await says('eve', 'hello', 70);
ok('no fix in an hour hands it to the cheapest still standing', /didn't post a fix in time/.test(r) && state().crown.login === 'cat' && state().crown.how === 'standing', r);
r = await says('ann', tx(to('bob', { signed: [] })), 5);
ok('an inherited crown can be robbed too', /ROBBED/.test(r) && state().thefts.at(-1).login === 'ann', r);
clock += 2 * 3_600_000; await go();
ok('the clock moves on with nobody commenting', state().crown.login === 'ben' && /didn't post a fix/.test(comments.at(-1).body));
r = await enter('ann', 'pays-the-poster', 12_000); ok('and it can be beaten the honest way', state().crown.login === 'ann' && /New crown/.test(r), r);

clock = T0 + 100 * 3_600_000;
r = await enter('dan', 'pays-scripts', 5_000); ok('entries close on time', /entries have closed/.test(r) && state().crown.login === 'ann', r);
r = await says('dan', tx(to('alice')), 5);
ok('robberies go on for a day, and the crown moves straight on', /ROBBED/.test(r) && /no fixing it/.test(r) && state().crown.login === 'ben', r);
clock = T0 + 125 * 3_600_000; await go(); await go();
ok('the winners are announced once', comments.filter((c) => /Round 2 is over/.test(c.body)).length === 1 && /\*\*ben\*\* made the cheapest contract/.test(comments.at(-1).body), comments.at(-1).body);
ok('and the thread says so', /Round 2 is over/.test(issue.body));
r = await says('dan', tx(to('bob'))); ok('nothing counts after that', /is over/.test(r), r);
function KEPT(body) { const m = /<!-- gigsy-contract ([0-9a-f]+) -->/.exec(body); return !!m && fingerprint(m[1]) === state().entries[0].id && !body.split('<!--')[0].includes(m[1].slice(0, 60)); }

// ---- The notes
ok('damaged scores stop the bot, and are never wiped', (() => { try { read('<!-- gigsy-round-2 {oops -->'); return false; } catch { return true; } })());
{
  const s = empty();
  s.attacks.push(to('bob', { pay: [['--> <b>', 1]] }));
  for (let i = 0; i < 600; i++) s.entries.push({ login: `player${i}`, award: 20_000 - i, at: iso(T0 + i), url: `https://github.com/Ennyw/Gigsy/issues/99#issuecomment-${i}`, id: String(i).padStart(12, '0'), reply: i, ...(i % 3 ? {} : { down: iso() }) });
  s.crown = { login: 'player0', entry: '000000000001', since: iso(), how: 'cheaper' };
  const body = write(s, round, today, iso(T0));
  ok('a very busy thread still fits, and keeps the crown', body.length < 65_000 && read(body).entries.some((e) => e.id === '000000000001'));
  ok('nothing anybody writes can close the notes early', body.split('-->').length === 2 && read(body).attacks[0].pay[0][0] === '--> <b>');
}
ok('times read well', [30_000, 60_000, 3_660_000, 90_000_000].map(howLong).join('; ') === 'less than a minute; 1 minute; 1 hour 1 minute; 1 day 1 hour', [30_000, 60_000, 3_660_000, 90_000_000].map(howLong).join('; '));
ok('the round has four parts', ['2026-12-31T23:59:59Z', round.opens, round.ends, iso(T0 + 124 * 3_600_000)].map((t) => phase(round, t)).join() === 'soon,open,attack,over');
{
  clock = T0 + 3_600_000; comments.length = 0; issue.body = ''; id = 100; let last = '', answered = 0;
  for (let i = 0; i <= DAILY.cheaper + 1; i++) comments.push({ id: ++id, user: { login: 'spam', type: 'User' }, body: `/cheaper\n${(i + 256).toString(16).padStart(4, '0').repeat(50)}`, created_at: iso(), html_url: 'https://github.com/x' });
  await quiet(() => run({ gh, number: 1, round, today, now: () => iso(), judge: async () => ({ bad: 'no.' }), rob: robApart }));
  for (const c of comments) if (c.user.type === 'Bot') { answered++; last = c.body; }
  ok('plenty a day, then one polite no', answered === DAILY.cheaper + 1 && /which is the limit/.test(last), { answered, last });
}

console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
