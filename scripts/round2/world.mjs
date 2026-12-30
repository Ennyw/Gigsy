// A transaction, described in a few words, and what a contract says about it.
//
// The judge, its random tests and `/break` all share this. A transaction looks like this:
//
//   {
//     "spend": [
//       { "lock": 100, "poster": "alice", "do": { "award": "bob" } },
//       { "wallet": "alice", "ada": 50 }
//     ],
//     "pay": [["bob", 100]],
//     "signed": ["alice"],
//     "from": 60
//   }
//
// CHEAPER.md explains every part. The contract is shown exactly what Preprod would show it:
// scripts/test-round2.mjs compares this with transactions built by a real wallet library.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { PlutusVM, Program } from 'scalus';

export class Impossible extends Error {}
const no = (why) => { throw new Impossible(why); };

// ---- Plutus data, as CBOR
const hex = (b) => Buffer.from(b).toString('hex');
const head = (major, n) => {
  n = BigInt(n); const m = major << 5;
  if (n < 24n) return hex([m | Number(n)]);
  for (const [i, size] of [[24, 1], [25, 2], [26, 4], [27, 8]]) if (n < 1n << BigInt(size * 8)) return hex([m | i]) + n.toString(16).padStart(size * 2, '0');
  throw no('That number is too big.');
};
const list = (items) => (items.length ? `9f${items.join('')}ff` : '80');
export const C = (tag, ...fields) => (tag < 7 ? head(6, 121 + tag) : tag < 128 ? head(6, 1280 + tag - 7) : `${head(6, 102)}82${head(0, tag)}`) + list(fields);
export const I = (n) => (BigInt(n) >= 0n ? head(0, n) : head(1, -1n - BigInt(n)));
export const B = (h) => head(2, h.length / 2) + h;
export const L = (items) => list(items);
export const M = (pairs) => head(5, pairs.length) + pairs.flat().join('');
const NONE = C(1), some = (x) => C(0, x);

// ---- Who
/** Everyone's key is made from their name, so any name will do. */
export const keyOf = (name) => (/^[0-9a-f]{56}$/.test(name) ? name : createHash('sha256').update(`gigsy ${name}`).digest('hex').slice(0, 56));
const NAME = /^(script:)?([\w-]{1,64})(\*|\+(script:)?([\w-]{1,64}))?$/;
/**
 * An address, from a name:
 *   bob          bob's wallet, with his own staking half
 *   bob*         the same key with no staking half, so a different address
 *   bob+carol    bob's key with carol's staking half
 *   script:bob   a script, whose hash happens to be the same as bob's key
 *   script:lock  the contract itself
 */
export const who = (name) => {
  const m = (typeof name === 'string' && NAME.exec(name)) || no(`"${String(name).slice(0, 80)}" isn't a name. Use letters, like "bob".`);
  const cred = C(m[1] ? 1 : 0, B(keyOf(m[2])));
  const stake = m[3] === '*' ? null : m[3] ? [m[4], m[5]] : m[1] ? null : [null, `${m[2]}'s stake`];
  return { script: !!m[1], key: keyOf(m[2]), data: C(0, cred, stake ? some(C(0, C(stake[0] ? 1 : 0, B(keyOf(stake[1]))))) : NONE), id: `${cred}${stake ? `${!!stake[0]}${keyOf(stake[1])}` : ''}` };
};

// ---- How much. An amount is ADA, or { ada, tokens: { name: 5 } }.
export const lovelace = (ada) => {
  const m = /^(\d{1,11})(?:\.(\d{1,6}))?$/.exec(String(ada)) ?? no(`"${String(ada).slice(0, 40)}" isn't an amount of ADA. Use a number, with up to 6 decimal places.`);
  return BigInt(m[1]) * 1_000_000n + BigInt((m[2] ?? '').padEnd(6, '0'));
};
const holds = (amount) => {
  const v = new Map(), o = typeof amount === 'object' && amount ? amount : { ada: amount };
  v.set('', lovelace(o.ada ?? 0));
  for (const [t, n] of Object.entries(o.tokens ?? {})) {
    if (!/^[\w-]{1,32}$/.test(t)) no(`"${t.slice(0, 40)}" isn't a token's name.`);
    if (!Number.isSafeInteger(n) || n < 1) no(`There have to be 1 or more of ${t}.`);
    v.set(keyOf(`token ${t}`), BigInt(n));
  }
  return v;
};
const add = (into, v, sign = 1n) => { for (const [k, n] of v) into.set(k, (into.get(k) ?? 0n) + n * sign); };
const valueData = (v, ada = true) => M([...v].filter(([k, n]) => n !== 0n && (ada || k)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, n]) => [B(k), M([[B(k ? '746f6b656e' : ''), I(n)]])]));
// What Preprod asks an output to hold, near enough.
const least = (v, datum) => BigInt(980_000 + (datum ? 260_000 : 0) + (v.size - 1) * 170_000);

// ---- What the contract is told to do
const DEEP = 6;
/** Pieces of the transaction itself, which an instruction can be made of. odinfree and Ryun1 found that squeezed contracts can trip over these. */
export const PIECES = ['datum', 'ref', 'output', 'address', 'value', 'inputs', 'outputs', 'signed', 'time'];
const raw = (x, here = null, depth = 0) => {
  if (depth > DEEP) no('That instruction is too deep.');
  if (typeof x === 'number' && Number.isSafeInteger(x)) return I(x);
  if (typeof x === 'string' && /^([0-9a-f]{2}){0,64}$/.test(x)) return B(x);
  if (Array.isArray(x) && x.length <= 20) return L(x.map((y) => raw(y, here, depth + 1)));
  if (x && typeof x === 'object') {
    if ('the' in x) return here?.[x.the] ?? no(`"the" can be ${PIECES.map((p) => `"${p}"`).join(', ')}, in what a lock is told to do.`);
    if ('address' in x) return who(x.address).data;
    if ('key' in x) return B(keyOf(String(x.key)));
    if ('hash' in x) return B(hashOf(raw(x.hash, here, depth + 1)));
    if (Number.isInteger(x.constr) && x.constr >= 0 && x.constr < 1000 && (x.fields ?? []).length <= 20) return C(x.constr, ...(x.fields ?? []).map((y) => raw(y, here, depth + 1)));
    if (Array.isArray(x.map) && x.map.length <= 20) return M(x.map.map(([k, v]) => [raw(k, here, depth + 1), raw(v, here, depth + 1)]));
  }
  return no('I couldn\'t read that instruction. Use {"award": "bob"}, "refund", or {"constr": 0, "fields": [...]}.');
};
const redeemer = (x, here) => {
  if (x === 'refund') return C(1);
  if (x && typeof x === 'object' && 'award' in x) return C(0, who(x.award).data);
  return x === undefined ? no('Say what to do with the lock: "do": {"award": "bob"} or "do": "refund".') : raw(x, here);
};

/** Every lock's deadline, unless it says otherwise. Times are in seconds from here. */
export const DEADLINE = 1_800_000_000_000;
const at = (s) => (Number.isSafeInteger(s) && Math.abs(s) < 1e9 ? DEADLINE + s * 1000 : no('Times are whole seconds from the deadline. 60 is a minute after it, and -60 a minute before.'));
export const LOCK = 'script:lock';
/** Stands in for a real datum's hash. A contract can't work out what it's the hash of. */
const hashOf = (datum) => createHash('sha256').update(datum).digest('hex');
const FEE = 300_000n;
const KNOWN = { tx: ['spend', 'pay', 'signed', 'from', 'until', 'look', 'mint', 'change', 'also'], in: ['lock', 'poster', 'deadline', 'tokens', 'do', 'stake', 'datum', 'wallet', 'script', 'multisig', 'ada', 'datumHash'], out: ['ada', 'tokens', 'datum', 'datumHash', 'script'] };
const only = (o, keys, where) => { for (const k of Object.keys(o)) if (!keys.includes(k)) no(`I don't know what "${k.slice(0, 40)}" means in ${where}.`); };
const array = (x, max, what) => (x === undefined ? [] : Array.isArray(x) && x.length <= max ? x : no(`"${what}" should be a list of up to ${max}.`));

/** What's attached to a coin or a payment: a datum, only the hash of one, or nothing. */
const attached = (x) => {
  if (x.datum !== undefined && x.datumHash !== undefined) no('Use "datum" or "datumHash", not both.');
  const datum = x.datum ?? x.datumHash;
  return { datum: datum === undefined ? null : raw(datum), hashed: x.datumHash !== undefined };
};
const input = (x, free = false) => {
  if (!x || typeof x !== 'object') no('Each thing you spend is a lock, a wallet or a script.');
  if (!free) only(x, KNOWN.in, 'something you spend');
  // Challenge 3's contracts each have a datum of their own, so there a lock says all of it.
  if (free && 'lock' in x) {
    only({ ...x, hashed: undefined }, [...KNOWN.in, 'hashed'], 'something you spend');
    const value = holds({ ada: x.lock, tokens: x.tokens }), datum = x.datum === undefined ? null : raw(x.datum);
    if (value.get('') < least(value, true)) no('A lock has to hold about 1.5 ADA or more.');
    return { ours: true, runs: true, address: who(x.stake ? `${LOCK}+${x.stake}` : LOCK), value, datum, hashed: datum !== null && x.hashed === true, do: x.do ?? 0, says: x };
  }
  if ('lock' in x) {
    if ('datumHash' in x) no('For a lock, write "datum": "hash".');
    const value = holds({ ada: x.lock, tokens: x.tokens });
    const deadline = x.deadline === undefined ? DEADLINE : at(x.deadline);
    const address = who(x.stake ? `${LOCK}+${x.stake}` : LOCK);
    if (![undefined, 'none', 'hash'].includes(x.datum)) no('A lock has an ordinary datum, or "datum": "hash" to store only its hash, or "datum": "none".');
    const datum = x.datum === 'none' ? null : C(0, B(keyOf(String(x.poster ?? no('Say who the lock\'s "poster" is.')))), I(deadline));
    if (value.get('') < least(value, true)) no('A lock has to hold about 1.5 ADA or more.');
    return { ours: true, runs: true, address, value, datum, hashed: x.datum === 'hash', poster: x.poster === undefined ? null : keyOf(String(x.poster)), deadline, do: x.do };
  }
  if (free) only(x, KNOWN.in, 'something you spend');
  if (x.multisig !== undefined) return { ...input({ script: x.multisig, ada: x.ada, tokens: x.tokens, ...(x.datum !== undefined && { datum: x.datum }), ...(x.datumHash !== undefined && { datumHash: x.datumHash }) }), runs: false };
  const name = x.wallet ?? (x.script === undefined ? no('Each thing you spend is a "lock", a "wallet", a "script" or a "multisig".') : (typeof x.script === 'string' ? `script:${x.script}` : x.script));
  const address = who(name), value = holds({ ada: x.ada, tokens: x.tokens });
  if (address.id === who(LOCK).id || (address.script && address.key === keyOf('lock'))) no('Use "lock" to spend from the contract itself.');
  const { datum, hashed } = attached(x);
  if (value.get('') < least(value, datum)) no('Everything on Cardano holds about 1 ADA or more, and a bit more with a datum.');
  return { ours: false, runs: address.script, address, value, datum, hashed };
};

const payment = ([name, x]) => {
  const more = x && typeof x === 'object' ? x : {};
  only(more, KNOWN.out, 'a payment');
  // A payment can also store a datum, or just its hash, or a script for others to use.
  return { address: who(name), value: holds(x), ...attached(more), script: more.script === true };
};

/** Works out the whole transaction. Throws Impossible if the network would never accept it, whatever the contract says. */
export const build = (tx, free = false) => {
  if (!tx || typeof tx !== 'object' || Array.isArray(tx)) no('A transaction is written as { "spend": [...], "pay": [...], "signed": [...] }.');
  only(tx, KNOWN.tx, 'a transaction');
  // Whoever is spending can pick which of their coins to use, so they can have any order they like.
  const ins = array(tx.spend, 12, 'spend').map((x) => input(x, free)), look = array(tx.look, 6, 'look').map((x) => input(x, free));
  const mint = tx.mint ? holds({ tokens: tx.mint }) : new Map();
  const also = array(tx.also, 3, 'also').map((a) => ({ as: ['mint', 'withdraw'].includes(a?.as) ? a.as : no('"also" can run a contract to "mint" or "withdraw".'), by: a.by === undefined ? null : who(`script:${a.by}`).key, do: a.by === undefined ? a.do : 0 }));
  if (also.some((a) => a.by === keyOf('lock'))) no('Leave out "by" to use the contract itself.');
  if (!ins.some((i) => i.ours) && !also.some((a) => !a.by)) no('It has to spend at least one lock.');
  for (const a of also) if (a.as === 'mint') mint.set(a.by ?? keyOf('lock'), 1n);
  if (new Set(also.map((a) => `${a.as} ${a.by}`)).size < also.length) no('It can only use each contract once for each of those.');

  const outs = array(tx.pay, 12, 'pay').map((p) => (Array.isArray(p) && p.length === 2 ? payment(p) : no('Each payment is a name and an amount, like ["bob", 100].')));
  const left = new Map();
  for (const i of ins) add(left, i.value);
  add(left, mint); for (const o of outs) add(left, o.value, -1n);
  const names = [...left].filter(([k]) => k), spare = (left.get('') ?? 0n) - FEE;
  if (names.some(([, n]) => n < 0n)) no('It pays out tokens that it never had.');
  if (spare < 0n) no(`It pays out more than it takes in. It needs ${Number(-spare) / 1e6} ADA more, counting a 0.3 ADA fee. Add a wallet to "spend".`);
  // What's left over goes back to whoever is paying, as a last output. A tiny bit goes to the fee.
  let fee = FEE;
  const change = new Map([...left].filter(([k, n]) => k && n)); change.set('', spare);
  if (spare >= least(change, false)) {
    const back = tx.change ?? array(tx.spend, 12).find((i) => i.wallet)?.wallet ?? 'alice';
    outs.push({ address: who(back), value: change });
  } else if (change.size > 1) no("There are tokens left over, and not enough ADA to send them back with. Add a wallet to \"spend\".");
  else fee += spare;
  for (const o of outs) if (o.value.get('') < least(o.value, o.datum) + (o.script ? 1_000_000n : 0n)) no('Every payment has to be about 1 ADA or more, and more with a datum or a script.');

  const signed = [...new Set(array(tx.signed, 12, 'signed').map((s) => keyOf(typeof s === 'string' && NAME.test(s) ? s.replace(/\*$/, '') : no('"signed" is a list of names.'))))].sort();
  const from = tx.from === undefined ? null : at(tx.from), until = tx.until === undefined ? null : at(tx.until);
  if (from !== null && until !== null && until <= from) no('"until" has to be later than "from".');
  return { ins, look, outs, fee, mint, also, signed, from, until };
};

// ---- What the contract is shown
const spare = createHash('sha256').update('gigsy tx').digest('hex');
export const coinOf = (kind, n) => ({ id: (n + 1).toString(16).padStart(2, '0') + createHash('sha256').update(`${kind} ${n}`).digest('hex').slice(2), index: n % 3 });
const refOf = (kind, n) => { const { id, index } = coinOf(kind, n); return C(0, B(id), I(index)); };
const outData = ({ address, value, datum, hashed, script }) => C(0, address.data, valueData(value), !datum ? C(0) : hashed ? C(1, B(hashOf(datum))) : C(2, datum), script ? some(B(keyOf('a stored script'))) : NONE);
const bound = (t, lower) => (t === null ? C(0, C(lower ? 0 : 2), C(1)) : C(0, C(1, I(t)), C(lower ? 1 : 0)));

const timeOf = (t) => C(0, bound(t.from, true), bound(t.until, false));
/** What the pieces in PIECES are for the thing in place `n`. */
const piecesOf = (t, n) => {
  const i = t.ins[n] ?? t.ins[0];
  return i && { datum: i.datum ?? NONE, ref: refOf('in', Math.max(0, n)), output: outData(i), address: i.address.data, value: valueData(i.value), inputs: L(t.ins.map((x, k) => C(0, refOf('in', k), outData(x)))), outputs: L(t.outs.map(outData)), signed: L(t.signed.map(B)), time: timeOf(t) };
};

/** One ScriptContext for each time the contract runs in this transaction. */
export const contexts = (t) => {
  // Everything that runs, ours and other people's. Only ours are asked.
  const byKey = (as) => t.also.filter((a) => a.as === as).map((a) => ({ ...a, key: a.by ?? keyOf('lock') })).sort((a, b) => (a.key < b.key ? -1 : 1));
  const runs = [
    ...t.ins.map((i, n) => i.runs && { ours: i.ours, purpose: C(1, refOf('in', n)), info: C(1, refOf('in', n), i.datum ? some(i.datum) : NONE), red: i.ours ? redeemer(i.do, piecesOf(t, n)) : I(0) }).filter(Boolean),
    ...byKey('mint').map((a) => ({ ours: !a.by, purpose: C(0, B(a.key)), info: C(0, B(a.key)), red: redeemer(a.do, piecesOf(t, 0)) })),
    ...byKey('withdraw').map((a) => ({ ours: !a.by, purpose: C(2, C(1, B(a.key))), info: C(2, C(1, B(a.key))), red: redeemer(a.do, piecesOf(t, 0)) })),
  ];
  const info = C(0,
    L(t.ins.map((i, n) => C(0, refOf('in', n), outData(i)))), L(t.look.map((i, n) => C(0, refOf('look', n), outData(i)))), L(t.outs.map(outData)),
    I(t.fee), valueData(t.mint, false), L([]), M(byKey('withdraw').map((a) => [C(1, B(a.key)), I(0)])),
    timeOf(t), L(t.signed.map(B)), M(runs.map((r) => [r.purpose, r.red])), M([...new Map(t.ins.filter((i) => i.hashed && i.runs).map((i) => [hashOf(i.datum), i.datum]))].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, d]) => [B(k), d])), B(spare), M([]), L([]), NONE, NONE);
  return runs.filter((r) => r.ours).map((r) => C(0, info, r.red, r.info));
};

// ---- Running it, the way Preprod does today
const PlutusV3 = JSON.parse(fs.readFileSync(new URL('./v3-costs.json', import.meta.url), 'utf8'));
export const LIMIT = { mem: 16_500_000n, cpu: 10_000_000_000n };
const vm = new PlutusVM({ plutusVersion: 'PlutusV3', protocolMajorVersion: 11, costModel: PlutusV3, maxBudget: { memory: LIMIT.mem, steps: LIMIT.cpu } });
export const load = (script) => new Program(script);

/** Runs a loaded contract on a built transaction: { mem, cpu } if it opened, or null if any lock said no. */
export const run = (program, t, shown = contexts(t)) => {
  let mem = 0, cpu = 0;
  for (const c of shown) {
    const r = vm.evaluateScript(program, [c]);
    if (!r.isSuccess) return null;
    mem += Number(r.budget.memory); cpu += Number(r.budget.steps);
  }
  return { mem, cpu };
};

/** The rules in plain JavaScript, worked out from the description. It never runs a contract, so it's a check on all of them. */
export const allowed = (t) => {
  if (t.also.some((a) => !a.by)) return false;
  const locks = t.ins.filter((i) => i.ours), running = t.ins.filter((i) => i.runs).length + t.also.length;
  return locks.length > 0 && locks.every((lock) => {
    if (!lock.datum || !t.signed.includes(lock.poster)) return false;
    const red = redeemer(lock.do, piecesOf(t, t.ins.indexOf(lock)));
    if (red === C(1)) return t.from !== null && t.from > lock.deadline;
    return running === 1 && t.outs.some((o) => !o.datum && !o.script && red === C(0, o.address.data) && !o.address.script && o.address.key !== lock.poster && valueData(o.value) === valueData(lock.value));
  });
};
