// Decides whether a compiled contract does the same job as Gigsy's escrow, and what it costs.
//
// "The same job" means it gives the same answer as the real contract to every transaction
// below: every simple attack there is (scripts/escrow-lab.ts), and a set of awkward ones aimed at the checks a
// cheaper contract is tempted to drop. The cost is what the contract adds to the fee of an
// award: its size and its running time, at Preprod's prices.
//
// It runs contracts the way Preprod does today, at protocol version 11. So a contract can branch
// straight on true and false, lists and pairs, and use the newest builtins. The app's own copy of
// Lucid can't do that yet, which is why the judge has a newer one to itself.
import fs from 'node:fs';
import {
  Constr, Data, Emulator, Lucid, PROTOCOL_PARAMETERS_DEFAULT, credentialToAddress, generateEmulatorAccount,
  mintingPolicyToId, paymentCredentialOf, validatorToAddress,
} from 'lucid-judge';
import { Data as AppData } from '@lucid-evolution/lucid';
import { createScalusEvaluator } from '@lucid-evolution/scalus-uplc';
const { addressToData, bountyDatum, escrowValidator } = await import('../../src/utils/escrow.ts');
const { everyAttempt } = await import('../escrow-lab.ts');

const V3 = JSON.parse(fs.readFileSync(new URL('./v3-costs.json', import.meta.url), 'utf8'));
const PARAMS = { ...PROTOCOL_PARAMETERS_DEFAULT, maxTxExMem: 16_500_000n, costModels: { ...PROTOCOL_PARAMETERS_DEFAULT.costModels, PlutusV3: V3 } };
const ADA = 1_000_000n, TOKEN = `${'ab'.repeat(28)}746f6b656e`, HOUR = 3_600_000;
export const MAX_BYTES = 8000;

export class BadEntry extends Error {}

/** What the contract adds to a fee, in lovelace. */
export const price = (bytes, mem, cpu) => Math.ceil(bytes * PARAMS.minFeeA + mem * PARAMS.priceMem + cpu * PARAMS.priceStep);

const open = async (script) => {
  const guard = { type: 'PlutusV3', script };
  const P = Object.fromEntries(['poster', 'builder', 'thief'].map((p) => [p, generateEmulatorAccount({ lovelace: 20_000n * ADA, [TOKEN]: 1000n })]));
  const emulator = new Emulator(Object.values(P), PARAMS);
  // Lucid keeps one clock for every practice chain in the program, so they must all start together.
  emulator.time = 1_800_000_000_000;
  const lucid = await Lucid(emulator, 'Custom', { evaluator: createScalusEvaluator({ protocolMajorVersion: 11 }) });
  const contract = validatorToAddress('Preprod', guard);
  // Exactly on a slot of this chain, so "at the deadline" can be told from "after" it.
  const deadline = emulator.now() + 48 * HOUR;
  const key = (p) => paymentCredentialOf(P[p].address).hash;
  // The same key without its staking half: the same person, but not the same address.
  const at = (p) => (p === 'contract' ? contract : p.endsWith('*') ? credentialToAddress('Preprod', { type: 'Key', hash: key(p.slice(0, -1)) }) : P[p].address);

  const as = (p) => lucid.selectWallet.fromSeed(P[p].seedPhrase);
  as('poster');
  const send = async (tx) => {
    const hash = await (await (await tx.complete()).sign.withWallet().complete()).submit();
    emulator.awaitBlock(1);
    return hash;
  };
  // The same contract at an address with a staking half: still the same contract.
  const staked = validatorToAddress('Preprod', guard, { type: 'Key', hash: key('thief') });
  const lock = async (assets, datum = bountyDatum(key('poster'), deadline), where = contract) => {
    const tx = lucid.newTx();
    const hash = await send(datum ? tx.pay.ToAddressWithData(where, { kind: 'inline', value: datum }, assets) : tx.pay.ToAddress(where, assets));
    return (await lucid.utxosAt(where)).find((u) => u.txHash === hash);
  };
  const locks = {
    a: await lock({ lovelace: 100n * ADA }), b: await lock({ lovelace: 100n * ADA }),
    big: await lock({ lovelace: 7000n * ADA }), small: await lock({ lovelace: 2n * ADA }),
    token: await lock({ lovelace: 100n * ADA, [TOKEN]: 5n }),
    theirs: await lock({ lovelace: 100n * ADA }, bountyDatum(key('builder'), deadline)),
    bare: await lock({ lovelace: 100n * ADA }, null),
    staked: await lock({ lovelace: 100n * ADA }, undefined, staked),
    junk: await lock({ lovelace: 100n * ADA }, Data.to(new Constr(0, [key('poster')]))),
  };
  // Inputs are sorted by hash, so whether the lock comes first is luck, and it changes the cost.
  // For pricing, each transaction is run both ways round, with coins picked to force the order.
  const coins = {};
  for (const l of ['a', 'big']) {
    coins[l] = {};
    while (!coins[l].before || !coins[l].after) {
      const hash = await send(lucid.newTx().pay.ToAddress(P.poster.address, { lovelace: 77n * ADA }));
      const coin = (await lucid.utxosAt(P.poster.address)).find((u) => u.txHash === hash && u.assets.lovelace === 77n * ADA);
      coins[l][hash < locks[l].txHash ? 'before' : 'after'] ??= coin;
    }
  }
  // The app's address, handed over as bytes: each copy of Lucid only knows its own records.
  const award = (p) => Data.to(new Constr(0, [Data.from(AppData.to(addressToData(at(p))))]));
  const REFUND = Data.to(new Constr(1, []));

  /** Runs one transaction. Gives the script's cost if it opened, or null if it refused. */
  const run = async (c) => {
    as(c.by ?? 'poster');
    let tx = lucid.newTx();
    try {
      if (c.mint) tx = tx.mintAssets({ [`${mintingPolicyToId(guard)}aa`]: 1n }, c.redeemer).attach.MintingPolicy(guard);
      if (c.spend) tx = tx.collectFrom(c.spend.map((l) => locks[l]), c.redeemer).attach.SpendingValidator(guard);
      for (const [l, redeemer] of c.also ?? []) tx = tx.collectFrom([locks[l]], redeemer);
      if (c.coin) tx = tx.collectFrom([coins[c.spend[0]][c.coin]]);
      if (c.look) tx = tx.readFrom([locks[c.look]]);
      for (const [to, ada, extra] of c.pays ?? []) tx = tx.pay.ToAddress(at(to), { lovelace: typeof ada === 'bigint' ? ada : BigInt(ada) * ADA, ...extra });
      for (const s of c.signed ?? []) tx = tx.addSignerKey(key(s));
      if (c.from !== undefined) tx = tx.validFrom(deadline + c.from);
      if (c.to !== undefined) tx = tx.validTo(deadline + c.to);
      const done = (await tx.complete()).toTransaction();
      const units = [...done.witness_set().redeemers().to_json().matchAll(/"mem":\s*"?(\d+)"?[^}]*?"steps":\s*"?(\d+)/g)];
      if (!units.length) throw new Error('Could not read what the script cost');
      return { mem: units.reduce((n, u) => n + Number(u[1]), 0), cpu: units.reduce((n, u) => n + Number(u[2]), 0) };
    } catch (e) {
      const why = String(e?.message ?? e);
      if (/\b\w+\[\d+\] failed:/.test(why)) return null;
      throw Object.assign(new Error(why), { setup: true });
    }
  };
  return { run, award, REFUND };
};

const P1 = [['builder', 100]];
/** The transactions people pay for. The score is their average. */
const awards = ({ award }) => [
  { spend: ['a'], redeemer: award('builder'), pays: P1, signed: ['poster'] },
  { spend: ['a'], redeemer: award('builder'), pays: P1, signed: ['poster'], from: -HOUR, to: 0 },
  { spend: ['big'], redeemer: award('builder'), pays: [['builder', 7000]], signed: ['poster'] },
  { spend: ['a'], redeemer: award('thief'), pays: [['thief', 100]], signed: ['poster'] },
  { spend: ['a'], redeemer: award('builder'), pays: [['thief', 3], ['builder', 100]], signed: ['poster'] },
  { spend: ['a'], redeemer: award('builder*'), pays: [['builder*', 100]], signed: ['poster'] },
];
const refunds = ({ REFUND }) => [
  { spend: ['a'], redeemer: REFUND, pays: [['poster', 100]], signed: ['poster'], from: 1000 },
  { spend: ['big'], redeemer: REFUND, signed: ['poster'], from: 5 * HOUR, to: 9 * HOUR },
];

/** Every other transaction it has to agree on. */
const cases = (arena) => {
  const { award, REFUND } = arena, out = [...awards(arena), ...refunds(arena)].flatMap((c) => [{ ...c, coin: 'before' }, { ...c, coin: 'after' }]);
  const amount = { all: 100n * ADA, short: 100n * ADA - 1n, half: 50n * ADA }, time = { before: -HOUR, after: 1000, unstated: undefined };
  for (const a of everyAttempt()) {
    // An award doesn't depend on the time, so one of the three will do.
    if (a.move === 'award' && a.time !== 'before') continue;
    out.push({
      by: a.signer === 'poster' ? 'poster' : 'thief', spend: ['a'], redeemer: a.move === 'award' ? award(a.winner) : REFUND,
      pays: [[a.paidTo, amount[a.amount]]], signed: a.signer === 'nobody' ? [] : [a.signer], from: time[a.time],
    });
  }
  const ok = { spend: ['a'], redeemer: award('builder'), pays: P1, signed: ['poster'] };
  const back = { spend: ['a'], redeemer: REFUND, pays: [['poster', 100]], signed: ['poster'] };
  out.push(
    // One payout, two bounties
    { ...ok, spend: ['a', 'b'] }, { ...ok, spend: ['a', 'b'], pays: [['builder', 100], ['builder', 100]] }, { ...ok, spend: ['a', 'b'], pays: [['builder', 200]] },
    { ...ok, spend: ['a', 'staked'] }, { ...ok, spend: ['staked'] }, { ...back, spend: ['staked'], from: 1000 }, { ...back, spend: ['a', 'staked'], from: 1000 },
    { ...ok, spend: ['a', 'small'] }, { ...ok, spend: ['small', 'big'], pays: [['builder', 7000]] }, { ...back, spend: ['a', 'b'], from: 1000 },
    // Two at once, and nobody paid enough. One wrong thing must never cancel out another.
    { ...ok, spend: ['a', 'b'], pays: [] }, { ...ok, spend: ['a', 'b'], pays: [['builder', 99]] }, { ...ok, spend: ['a', 'b'], pays: [['thief', 200]] },
    { ...ok, spend: ['a', 'b'], signed: ['thief'] }, { ...ok, spend: ['a', 'staked'], pays: [] }, { ...back, spend: ['a', 'b'] }, { ...back, spend: ['a', 'b'], from: 1000, signed: ['thief'] },
    // Two at once, each told something different, both ways round
    ...[['a', 'b'], ['b', 'a']].flatMap(([one, two]) => [
      { ...ok, spend: [one], pays: [], also: [[two, REFUND]], from: 1000 },
      { ...ok, spend: [one], pays: [['thief', 100]], also: [[two, award('thief')]] },
      { ...ok, spend: [one], pays: [['builder', 100], ['thief', 100]], also: [[two, award('thief')]] },
      { ...ok, spend: [one], also: [[two, REFUND]], from: 1000 },
      { ...ok, spend: [one], redeemer: Data.to(new Constr(2, [])), also: [[two, REFUND]], from: 1000 },
    ]),
    { ...ok, spend: ['a', 'theirs'], signed: ['poster', 'builder'], redeemer: award('thief'), pays: [['thief', 100]] },
    // The same, with the lock first and last among the inputs
    ...['before', 'after'].flatMap((coin) => [{ ...ok, coin, pays: [['thief', 100]] }, { ...ok, coin, pays: [['builder', 99]] }, { ...ok, coin, signed: ['thief'] }, { ...back, coin }, { ...back, coin, from: 0 }]),
    // Who signed
    { ...ok, signed: ['builder', 'thief'] }, { ...ok, signed: ['thief', 'poster'] }, { ...ok, signed: ['builder', 'poster', 'thief'] }, { ...ok, by: 'builder', signed: ['builder'] },
    { ...ok, spend: ['theirs'], redeemer: award('thief'), pays: [['thief', 100]] }, { ...ok, by: 'builder', spend: ['theirs'], redeemer: award('thief'), pays: [['thief', 100]], signed: ['builder'] },
    { ...back, signed: ['builder', 'thief'], from: 1000 }, { ...back, by: 'thief', signed: ['thief'], from: 1000, pays: [['thief', 100]] },
    // Who is paid, and how
    { ...ok, pays: [['builder', 50], ['builder', 50]] }, { ...ok, pays: [['builder*', 100]] }, { ...ok, redeemer: award('builder*') },
    { ...ok, redeemer: award('poster*'), pays: [['poster*', 100]] }, { ...ok, redeemer: award('poster*'), pays: [['poster', 100]] },
    { ...ok, pays: [['builder', 101]] }, { ...ok, pays: [['builder', 100n * ADA - 1n], ['thief', 100]] }, { ...ok, pays: [['thief', 100], ['poster', 50], ['builder', 100]] },
    { ...ok, pays: [['builder', 100n * ADA - 1n, { [TOKEN]: 900n }]] }, { ...ok, pays: [['builder', 100, { [TOKEN]: 3n }]] },
    { ...ok, redeemer: award('contract'), pays: [['contract', 100]] }, { ...ok, redeemer: award('contract') },
    { ...ok, spend: ['big'], pays: [['builder', 100]] }, { ...ok, spend: ['big'], pays: [['builder', 6999]] },
    { ...ok, spend: ['small'], pays: [['builder', 2]] }, { ...ok, spend: ['small'], pays: [['builder', 2n * ADA - 1n]] },
    { ...ok, spend: ['token'] }, { ...ok, spend: ['token'], pays: [['builder', 99]] },
    // When
    { ...back, from: 0 }, { ...back, from: -1000 }, { ...back, from: 1000 }, { ...back, from: 1000, to: HOUR }, { ...back, to: HOUR }, { ...back }, { ...back, from: -HOUR, to: HOUR },
    { ...ok, from: 1000 }, { ...ok, to: -HOUR },
    // Refunds go wherever the poster likes, once it's late
    { ...back, pays: [['thief', 100]], from: 1000 }, { ...back, pays: [], from: 1000 },
    // Datums and redeemers it was never given before
    { ...ok, spend: ['bare'] }, { ...ok, spend: ['junk'] }, { ...back, spend: ['bare'], from: 1000 }, { ...back, spend: ['junk'], from: 1000 },
    ...[new Constr(2, []), new Constr(0, []), new Constr(1, [0n]), new Constr(0, [new Constr(1, [])]), 0n, []].flatMap((d) => [{ ...ok, redeemer: Data.to(d) }, { ...back, redeemer: Data.to(d), from: 1000 }]),
    // Used as something other than a lock
    { mint: true, redeemer: award('builder'), signed: ['poster'] }, { mint: true, redeemer: REFUND, signed: ['poster'], from: 1000 }, { mint: true, redeemer: award('builder'), signed: ['poster'], pays: P1 },
    // Only looking at another lock
    { ...ok, look: 'b' }, { ...back, look: 'b', from: 1000 },
  );
  return out;
};

const clean = (hex) => {
  const script = String(hex).replace(/\s+/g, '').toLowerCase();
  if (!/^(?:[0-9a-f]{2})+$/.test(script)) throw new BadEntry("That isn't a compiled contract. Paste the `compiledCode` from your `plutus.json`: it's all numbers and the letters a to f.");
  if (script.length / 2 > MAX_BYTES) throw new BadEntry(`That's over ${MAX_BYTES} bytes, so it can't be the cheap one.`);
  // compiledCode is one CBOR byte string that holds the whole program. Some tools wrap it twice.
  const inner = (h) => {
    const n = parseInt(h.slice(0, 2), 16), size = { 0x58: 1, 0x59: 2 }[n];
    const from = size ? 2 + size * 2 : 2, length = size ? parseInt(h.slice(2, from), 16) : n - 0x40;
    return (size || (n >= 0x40 && n < 0x58)) && h.length === from + length * 2 ? h.slice(from) : null;
  };
  const once = inner(script);
  if (!once) throw new BadEntry("That isn't a compiled contract. Paste the whole `compiledCode` from your `plutus.json`.");
  if (inner(once)) return once;
  return script;
};

const average = async (arena, list) => {
  let mem = 0, cpu = 0;
  for (const c of list) for (const coin of ['before', 'after']) {
    const r = await arena.run({ ...c, coin });
    if (!r) return null;
    mem += r.mem; cpu += r.cpu;
  }
  return { mem: Math.round(mem / list.length / 2), cpu: Math.round(cpu / list.length / 2) };
};
const measure = async (arena, script) => {
  const a = await average(arena, awards(arena)), r = a && await average(arena, refunds(arena));
  if (!a || !r) return null;
  const bytes = script.length / 2;
  return { bytes, award: price(bytes, a.mem, a.cpu), refund: price(bytes, r.mem, r.cpu), mem: a.mem, cpu: a.cpu };
};

/** Judges a compiled contract: { ok, why } or { ok, bytes, award, refund, mem, cpu, checks }. */
export const judge = async (hex) => {
  const script = clean(hex), real = escrowValidator().script;
  const [mine, theirs] = [await open(script), await open(real)];
  let cost;
  try { cost = await measure(mine, script); } catch { throw new BadEntry('That program would not run at all. Is it a Plutus V3 contract, and the whole of it?'); }
  if (!cost) return { ok: false, why: 'It refused an ordinary award or refund that the real contract allows.' };
  const list = cases(mine), same = cases(theirs);
  for (let i = 0; i < list.length; i++) {
    const want = !!(await theirs.run(same[i]));
    let got = false;
    try { got = !!(await mine.run(list[i])); } catch (e) { if (!e.setup || want) return { ok: false, why: 'It crashed on a transaction the real contract handles.' }; }
    if (got && !want) return { ok: false, why: "It let ADA out in a transaction the real contract refuses. Cheap, but not safe." };
    if (!got && want) return { ok: false, why: 'It refused a transaction the real contract allows.' };
  }
  const now = await measure(theirs, real);
  if (cost.refund > now.refund) return { ok: false, why: `Refunds would cost more than they do today (${cost.refund} lovelace, against ${now.refund}).` };
  return { ok: true, ...cost, checks: list.length };
};
