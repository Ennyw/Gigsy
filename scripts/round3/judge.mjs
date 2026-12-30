// Challenge 3's judge. It never knows or cares what language a contract was written in: it runs what
// was compiled, on transactions Preprod could really be sent, and compares the answers with ours.
import { BadEntry, clean, price } from '../round2/judge.mjs';
import { PIECES, contexts, load, run } from '../round2/world.mjs';
import { dice } from '../round2/cases.mjs';
import { Impossible } from '../round2/world.mjs';
import { LEVELS, OURS, WARMUP, levelOf, make, rules, sensible, spell } from './levels.mjs';

export const RANDOM = 20_000;
const programs = Object.fromEntries([WARMUP, ...LEVELS].map((l) => [l.id, load(OURS[l.id])]));
const open = (hex) => { try { return load(hex); } catch { throw new BadEntry("That doesn't read as a Plutus contract. Did you paste the whole of it?"); } };

const NAMES = ['alice', 'bob', 'carol', 'dave'], ODD = [0, 1, -1, '', 'ab', [], [0], { key: 'bob' }, { address: 'alice' }, { constr: 0, fields: [] }, { constr: 1, fields: [] }, { constr: 1, fields: [0] }, { constr: 7, fields: [] }, { map: [] }];
const places = (n) => [n, `${n}*`, `script:${n}`, `${n}+carol`, `script:${n}+bob`], more = (x, by) => (typeof x === 'object' ? { ...x, ada: more(x.ada, by) } : ((Math.round(Number(x) * 1e6) + by) / 1e6).toFixed(6));
const locksIn = (tx) => tx.spend.filter((x) => 'lock' in x), rich = (x) => (typeof x === 'object' ? x : { ada: x });
const CHANGES = [
  (tx, { pick }) => { const x = pick(tx.signed); tx.signed = tx.signed.filter((s) => s !== x); },
  (tx, { pick }) => { tx.signed = [pick(NAMES)]; },
  (tx, { pick }) => { tx.signed.push(pick(NAMES)); },
  (tx, { pick }) => { const p = pick(tx.pay); if (p) p[1] = more(p[1], pick([1, -1, 1_000_000, -1_000_000])); },
  (tx, { roll }) => { tx.pay.splice(roll(tx.pay.length || 1), 1); },
  (tx, { pick }) => { const p = pick(tx.pay); if (p) p[0] = pick([...places(pick([...NAMES, 'lock']))]); },
  (tx, { pick }) => { const p = pick(tx.pay); if (p) tx.pay.push(structuredClone(p)); },
  // One payment split in two, which isn't enough by itself
  (tx, { pick }) => { const p = pick(tx.pay); if (p && Number(rich(p[1]).ada) >= 4) { const half = Number(rich(p[1]).ada) / 2; p[1] = { ...rich(p[1]), ada: half.toFixed(6) }; tx.pay.push([p[0], half.toFixed(6)]); } },
  (tx, { pick }) => { const p = pick(tx.pay); if (p) p[1] = { ...rich(p[1]), datum: undefined, datumHash: undefined, ...pick([{ datum: pick(ODD) }, { datumHash: pick(ODD) }, { script: true }]) }; },
  // The right datum, but only its hash, or one out
  (tx, { pick }) => { const p = pick(tx.pay.filter((q) => rich(q[1]).datum !== undefined)); if (p) { const { datum, ...o } = p[1]; p[1] = pick([{ ...o, datumHash: datum }, { ...o, datum: typeof datum === 'number' ? datum + pick([1, -1]) : 0 }, { ...o, datum: [datum] }]); } },
  (tx, { pick, roll }) => { const p = pick(tx.pay); if (p) { const tokens = { ...rich(p[1]).tokens }, t = pick(['coin', 'gold', 'fake']); if (tokens[t] > 1 && roll(2)) tokens[t]--; else if (tokens[t]) delete tokens[t]; else tokens[t] = 1 + roll(5); p[1] = { ...rich(p[1]), tokens }; tx.mint = { coin: 9, gold: 9, fake: 9, silver: 9, zinc: 9 }; } },
  (tx, { pick, roll }) => { const n = locksIn(tx)[0].datum?.fields?.[1]?.time ?? 0; tx.from = pick([undefined, n + roll(3) - 1, 0, 60, -60, 999]); },
  (tx, { pick }) => { tx.until = pick([undefined, -60, 0, 60, 5000]); },
  (tx, { pick }) => { pick(locksIn(tx)).do = pick([...ODD, ...PIECES.map((the) => ({ the })), 'refund', { award: pick(NAMES) }, { word: 'gigsy' }, { word: 'Gigsy' }]); },
  // An answer that spells out the payment, with something on the end that matches what's wrong with it. ramosn found this one.
  (tx, { pick, roll }) => { const p = pick(tx.pay); if (!p) return; const x = pick(ODD), hashed = roll(2); if (roll(2)) p[0] = pick(places(pick(NAMES))); p[1] = { ...rich(p[1]), datum: undefined, datumHash: undefined, [hashed ? 'datumHash' : 'datum']: x }; const fields = [{ address: p[0] }, ...(roll(4) ? [hashed ? { hash: x } : x] : [])]; pick(locksIn(tx)).do = { constr: pick([0, 0, 0, 1]), fields: pick([fields, fields, [...fields, 0]]) }; },
  (tx, { pick, roll }) => { tx.spend.splice(roll(tx.spend.length + 1), 0, structuredClone(pick(locksIn(tx)))); },
  // Two people who turn out to be the same person, like somebody paying themselves
  (tx, { pick }) => { const a = pick(NAMES), b = pick(NAMES), one = JSON.parse(JSON.stringify(tx).replaceAll(new RegExp(`\\b${b}\\b`, 'g'), a)); one.signed = [...new Set(one.signed)]; Object.assign(tx, one); },
  // Another lock like this one, with somebody else's datum
  (tx, d) => { const other = d.level.good(d); tx.spend.splice(d.roll(tx.spend.length + 1), 0, other.spend[0]); if (d.roll(2)) tx.pay.push(...(other.pay ?? [])); if (other.mint) tx.mint = { ...tx.mint, ...other.mint }; },
  (tx, d) => { const other = d.level.good(d); d.pick(locksIn(tx)).datum = other.spend[0].datum; },
  (tx, { pick, roll }) => { tx.spend.splice(roll(tx.spend.length + 1), 0, { [pick(['script', 'multisig', 'wallet'])]: pick(NAMES), ada: pick([2, 100]), ...(roll(2) && { datum: pick(ODD) }) }); },
  (tx, { pick, roll }) => { tx.spend.splice(roll(tx.spend.length + 1), 0, { wallet: pick(NAMES), ada: 3, datum: structuredClone(pick(locksIn(tx)).datum) ?? 0 }); },
  (tx, { pick }) => { const l = pick(locksIn(tx)); if (l.tokens) delete l.tokens; else l.tokens = { coin: 3 }; },
  (tx, { pick }) => { const l = pick(locksIn(tx)); l.stake = pick(NAMES); },
  (tx, { pick }) => { delete pick(locksIn(tx)).datum; },
  (tx, { pick }) => { pick(locksIn(tx)).hashed = true; },
  (tx, d) => { tx.look = [d.pick([d.level.good(d).spend[0], { wallet: 'bob', ada: 100 }, { script: 'other', ada: 5 }])]; },
  (tx, { pick }) => { tx.change = pick(places(pick(['lock', ...NAMES]))); },
  (tx, { pick }) => { tx.also = [{ as: pick(['mint', 'withdraw']), ...pick([{ by: 'other' }, { do: 0 }]) }]; },
  (tx, { roll }) => { for (const list of [tx.spend, tx.pay]) for (let i = list.length - 1; i > 0; i--) { const j = roll(i + 1); [list[i], list[j]] = [list[j], list[i]]; } },
];
/** An endless supply of transactions for one contract. The same seed always gives the same ones. */
export function* randomly(level, seed) {
  const d = { ...dice(`${level.id} ${seed}`), level };
  for (;;) {
    // A quarter of them start as one of the scored transactions, so a contract can't just say yes to anything that looks like one.
    const scored = !d.roll(4); let tx = structuredClone({ pay: [], signed: [], ...(scored ? d.pick(level.score) : level.good(d)) }); if (!scored) tx.spend.splice(d.roll(2), 0, { wallet: d.pick(NAMES), ada: 300 });
    for (let n = d.pick([scored ? 1 : 0, 1, 1, 1, 2, 2, 3, 4]); n > 0; n--) d.pick(CHANGES)(tx, d);
    // Different people half the time. Signers are always in order of their keys, so with the same few names somebody who isn't involved would never come first. ramosn found this one too.
    if (d.roll(2)) { const who = d.roll(1e6); tx = JSON.parse(JSON.stringify(tx).replace(/\b(alice|bob|carol|dave|eve)\b/g, (n) => `${n}${who}`)); if (!d.roll(3)) (tx.signed ??= []).push(...['x', 'y'].slice(d.roll(2)).map((n) => `${n}${who}`)); }
    let t; try { t = make(tx); } catch (e) { if (!(e instanceof Impossible)) throw e; continue; }
    if (sensible(level, t)) yield { tx, t };
  }
}
const average = (program, level) => {
  let mem = 0, cpu = 0; for (const tx of level.score) { const r = run(program, make(tx)); if (!r) return { refused: tx }; mem += r.mem; cpu += r.cpu; }
  return { mem: Math.round(mem / level.score.length), cpu: Math.round(cpu / level.score.length) };
};
/** What a contract adds to the fee of an ordinary transaction. */
export const cost = (id, hex) => { const c = average(open(hex), levelOf(id)), bytes = hex.length / 2; return c.refused ? c : { ...c, bytes, cost: price(bytes, c.mem, c.cpu) }; };
export const PAR = Object.fromEntries([WARMUP, ...LEVELS].map((l) => [l.id, cost(l.id, OURS[l.id]).cost]));

const wrong = (level, program, t) => { const shown = contexts(t), opened = !!run(program, t, shown); return opened !== rules(level, t) && opened !== !!run(programs[level.id], t, shown) ? { opened } : null; };
const says = (w) => (w.opened ? 'It opened for a transaction that ours refuses.' : 'It refused a transaction that ours allows.');
/** { ok: true, cost, bytes, mem, cpu, par, checks } or { ok: false, why, tx }. `attacks` are robberies of this contract that have worked. */
export const judge = (id, text, attacks = [], random = RANDOM) => {
  const level = levelOf(id), hex = clean(text), program = open(hex), c = cost(id, hex);
  if (c.refused) return { ok: false, why: 'It refused an ordinary transaction that has to work.', tx: c.refused };
  for (const tx of attacks) { const w = wrong(level, program, make(tx)); if (w) return { ok: false, why: says(w), tx, attack: true }; }
  let n = 0; for (const { tx, t } of randomly(level, hex)) { if (n++ >= random) break; const w = wrong(level, program, t); if (w) return { ok: false, why: says(w), tx }; }
  return { ok: true, ...c, par: PAR[id], checks: level.score.length + attacks.length + random };
};
/** Tries one transaction on somebody's contract. { broke, opened, should } */
export const rob = (id, hex, tx) => {
  const level = levelOf(id), t = make(tx), shown = contexts(t);
  if (!sensible(level, t)) throw new Impossible(`That isn't a datum anybody would use. It should be ${level.datum}.`);
  const opened = !!run(open(clean(hex)), t, shown), should = !!run(programs[id], t, shown); return { broke: opened !== should, opened, should };
};
export { LEVELS, OURS, WARMUP, spell };
