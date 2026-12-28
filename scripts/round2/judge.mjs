// Round 2's judge. It answers two questions:
//
//   judge(hex)          does this contract do the same job as ours, and what does it cost?
//   rob(hex, tx)        does it give the wrong answer to this one transaction?
//
// "The same job" means the same answer as our contract (bounty/round-2/validators/escrow.ak) to every
// fixed transaction in cases.mjs, to every attack that has worked, and to 50,000 random ones. The random
// ones are picked by the entry itself, so each entry gets its own, and gets the same ones every time.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { AWARDS, FIXED, REFUNDS, randomly } from './cases.mjs';
import { allowed, build, contexts, load, run } from './world.mjs';

const { validators } = JSON.parse(fs.readFileSync(new URL('../../bounty/round-2/plutus.json', import.meta.url), 'utf8'));
export const OURS = validators.find((v) => v.title === 'escrow.escrow.else').compiledCode;
export const RANDOM = 50_000;
export const MAX_BYTES = 4000;

/** Something wrong with what was sent in, in words for the person who sent it. */
export class BadEntry extends Error {}

/** What a contract adds to a fee, in lovelace: Preprod's prices for its size and its running time. */
export const price = (bytes, mem, cpu) => Math.ceil(bytes * 44 + mem * 0.0577 + cpu * 0.0000721);

/** The compiled contract as one CBOR byte string, however it was pasted. */
export const clean = (text) => {
  const script = String(text).replace(/\s+/g, '').toLowerCase();
  if (!/^(?:[0-9a-f]{2})+$/.test(script)) throw new BadEntry("That isn't a compiled contract. Paste the `compiledCode` from your `plutus.json`: it's all numbers and the letters a to f.");
  if (script.length / 2 > MAX_BYTES) throw new BadEntry(`That's over ${MAX_BYTES} bytes, so it can't be the cheap one.`);
  const inner = (h) => {
    const n = parseInt(h.slice(0, 2), 16), size = { 0x58: 1, 0x59: 2 }[n];
    const from = size ? 2 + size * 2 : 2, length = size ? parseInt(h.slice(2, from), 16) : n - 0x40;
    return (size || (n >= 0x40 && n < 0x58)) && h.length === from + length * 2 ? h.slice(from) : null;
  };
  const once = inner(script);
  if (!once) throw new BadEntry("That isn't a compiled contract. Paste the whole `compiledCode` from your `plutus.json`.");
  const program = inner(once) ?? once;
  // Preprod only takes Plutus V3 programs marked 1.0.0 or 1.1.0 so far. Ryun1 found that Round 1's judge took any.
  if (!/^01(00|01)00/.test(program)) throw new BadEntry('That program has to be marked version 1.1.0 (or 1.0.0). Preprod would refuse any other.');
  return inner(once) ? once : script; // some tools wrap it twice
};
/** The same for one contract however it's wrapped, so it can't be entered twice. */
export const fingerprint = (text) => {
  const h = clean(text), n = parseInt(h.slice(0, 2), 16);
  return createHash('sha256').update(h.slice({ 0x58: 4, 0x59: 6 }[n] ?? 2)).digest('hex').slice(0, 12);
};
const open = (hex) => { try { return load(hex); } catch { throw new BadEntry("That doesn't read as a Plutus contract. Did you paste the whole of it?"); } };

const average = (program, list) => {
  let mem = 0, cpu = 0;
  for (const tx of list) {
    const r = run(program, build(tx));
    if (!r) return { refused: tx };
    mem += r.mem; cpu += r.cpu;
  }
  return { mem: Math.round(mem / list.length), cpu: Math.round(cpu / list.length) };
};
/** What an award and a refund cost with this contract, or { refused } with the first ordinary one it turned down. */
export const measure = (hex) => {
  const program = open(hex), bytes = hex.length / 2;
  const a = average(program, AWARDS), r = a.refused ? a : average(program, REFUNDS);
  return r.refused ? r : { bytes, award: price(bytes, a.mem, a.cpu), refund: price(bytes, r.mem, r.cpu), mem: a.mem, cpu: a.cpu };
};

const ours = load(OURS);
/** What our contract says: the rules in world.mjs are quicker, and the two are checked against each other. */
const answer = (t, shown) => !!run(ours, t, shown);

/** { tx, opened } for a transaction this contract gets wrong, or null. */
const wrong = (program, tx, t = build(tx)) => {
  const shown = contexts(t), opened = !!run(program, t, shown);
  // Only a difference needs the slower question.
  return opened !== allowed(t) && opened !== answer(t, shown) ? { tx, opened } : null;
};

const says = ({ opened }) => (opened ? 'It let ADA out in a transaction our contract refuses. Cheap, but not safe.' : 'It refused a transaction our contract allows.');

/** { ok: true, bytes, award, refund, mem, cpu, checks } or { ok: false, why, tx }. `attacks` are the ones that have worked before. */
export const judge = (text, attacks = [], random = RANDOM) => {
  const hex = clean(text), program = open(hex);
  const cost = measure(hex);
  if (cost.refused) return { ok: false, why: 'It refused an ordinary payout or refund.', tx: cost.refused };
  const known = [...attacks, ...FIXED];
  for (const tx of known) { const w = wrong(program, tx); if (w) return { ok: false, why: says(w), tx, attack: attacks.includes(tx) || undefined }; }
  let n = 0;
  for (const { tx, t } of randomly(hex)) {
    if (n++ >= random) break;
    const w = wrong(program, tx, t);
    if (w) return { ok: false, why: says(w), tx };
  }
  const limit = measure(OURS).refund;
  if (cost.refund > limit) return { ok: false, why: `Refunds would cost more than they do with our contract (${cost.refund} lovelace, against ${limit}).` };
  return { ok: true, ...cost, checks: known.length + random };
};

/** Tries one transaction on a contract. { broke, opened, should }. Throws Impossible if Preprod could never be sent it. */
export const rob = (hex, tx) => {
  const t = build(tx), shown = contexts(t);
  const opened = !!run(open(clean(hex)), t, shown), should = answer(t, shown);
  return { broke: opened !== should, opened, should };
};
