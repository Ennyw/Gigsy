// Reads an attack written as plain lines and runs it against the escrow contract in Lucid's
// emulator. An attack is data: it is parsed against the short list below and never executed.
import { Constr, Data, Emulator, Lucid, generateEmulatorAccount, paymentCredentialOf, validatorToAddress } from '@lucid-evolution/lucid';
import faulty from '../../src/bounty-contract/faulty.json' with { type: 'json' };
const { addressToData, bountyDatum, escrowValidator } = await import('../../src/utils/escrow.ts');

const REWARD = 100_000_000n;
const PEOPLE = ['poster', 'builder', 'thief'];
const HEX = /^(?:[0-9a-f]{2}){1,1000}$/i;

export const GAPS = {
  signed: 'No signature',
  self: 'Paying yourself',
  paid: 'Short payment',
  late: 'Early refund',
  one: 'Two for one',
};

export class BadAttack extends Error {}
const bad = (m) => { throw new BadAttack(m); };

/** The attack in a comment, or null if it has none. Throws BadAttack with a message for the player. */
export const parseAttack = (comment) => {
  const lines = String(comment).slice(0, 6000).split(/\r?\n/).map((l) => l.trim());
  const start = lines.findIndex((l) => /^\/attack\b/i.test(l));
  if (start < 0) return null;
  const plan = { signs: 'thief', move: null, winner: null, raw: null, bounties: 1, when: 'before', pays: [] };
  for (const line of lines.slice(start + 1)) {
    if (!line || line.startsWith('```')) { if (plan.move || plan.pays.length) break; continue; }
    const m = /^([a-z]+)\s*:\s*(.+)$/i.exec(line);
    if (!m) break;
    const key = m[1].toLowerCase(), value = m[2].trim().toLowerCase();
    if (key === 'signs') {
      if (!['poster', 'thief', 'nobody'].includes(value)) bad('`signs` should be `poster`, `thief` or `nobody`.');
      plan.signs = value;
    } else if (key === 'for') {
      const award = /^award to (poster|builder|thief)$/.exec(value), raw = /^redeemer ([0-9a-f]+)$/.exec(value);
      if (award) Object.assign(plan, { move: 'award', winner: award[1] });
      else if (value === 'refund') plan.move = 'refund';
      else if (raw && HEX.test(raw[1])) Object.assign(plan, { move: 'raw', raw: raw[1] });
      else bad('`for` should be `award to poster`, `award to builder`, `award to thief`, `refund`, or `redeemer` followed by CBOR in hex.');
    } else if (key === 'pays') {
      const p = /^(poster|builder|thief|contract) (\d{1,3}(?:\.\d{1,6})?)(?: datum ([0-9a-f]+))?$/.exec(value);
      if (!p || (p[3] && !HEX.test(p[3]))) bad('`pays` should be a name and an amount of ADA, such as `thief 100`. The names are `poster`, `builder`, `thief` and `contract`.');
      if (plan.pays.length >= 5) bad('An attack can have up to five `pays` lines.');
      const [whole, part = ''] = p[2].split('.');
      const lovelace = BigInt(whole) * 1_000_000n + BigInt(part.padEnd(6, '0'));
      if (lovelace < 1_000_000n) bad('Cardano needs at least 1 ADA in each payment.');
      plan.pays.push({ to: p[1], lovelace, datum: p[3] });
    } else if (key === 'when') {
      if (!['before', 'after', 'unstated'].includes(value)) bad('`when` should be `before`, `after` or `unstated`.');
      plan.when = value;
    } else if (key === 'bounties') {
      if (!['1', '2'].includes(value)) bad('`bounties` should be `1` or `2`.');
      plan.bounties = Number(value);
    } else bad('The lines I know are `signs`, `for`, `pays`, `when` and `bounties`.');
  }
  if (!plan.move) bad('Add a `for` line, such as `for: award to thief`.');
  if (!plan.pays.length) bad('Add a `pays` line, such as `pays: thief 100`.');
  return plan;
};

/** A practice chain with two locked bounties, guarded by `guard`. */
const openArena = async (guard) => {
  const who = Object.fromEntries(PEOPLE.map((p) => [p, generateEmulatorAccount({ lovelace: 1_000_000_000n })]));
  const emulator = new Emulator(Object.values(who));
  const lucid = await Lucid(emulator, 'Custom');
  const contract = validatorToAddress('Preprod', guard);
  const deadline = Date.now() + 7 * 86_400_000;
  const posterKey = paymentCredentialOf(who.poster.address).hash;
  lucid.selectWallet.fromSeed(who.poster.seedPhrase);
  for (let i = 0; i < 2; i++) {
    const tx = await lucid.newTx().pay.ToContract(contract, { kind: 'inline', value: bountyDatum(posterKey, deadline) }, { lovelace: REWARD }).complete();
    await (await tx.sign.withWallet().complete()).submit();
    emulator.awaitBlock(1);
  }
  const locks = await lucid.utxosAt(contract);
  if (locks.length !== 2) throw new Error('The practice bounties were not locked');
  const at = (p) => (p === 'contract' ? contract : who[p].address);

  /** true if the contract lets the ADA out, false if it refuses. */
  return async (plan) => {
    let redeemer = plan.raw;
    if (plan.move === 'award') redeemer = Data.to(new Constr(0, [addressToData(who[plan.winner].address)]));
    if (plan.move === 'refund') redeemer = Data.to(new Constr(1, []));
    lucid.selectWallet.fromSeed(who[plan.signs === 'poster' ? 'poster' : 'thief'].seedPhrase);
    try {
      let tx = lucid.newTx().collectFrom(locks.slice(0, plan.bounties), redeemer).attach.SpendingValidator(guard);
      for (const p of plan.pays) {
        tx = p.datum || p.to === 'contract'
          ? tx.pay.ToAddressWithData(at(p.to), { kind: 'inline', value: p.datum ?? bountyDatum(posterKey, deadline) }, { lovelace: p.lovelace })
          : tx.pay.ToAddress(at(p.to), { lovelace: p.lovelace });
      }
      if (plan.signs !== 'nobody') tx = tx.addSigner(at(plan.signs));
      if (plan.when === 'before') tx = tx.validFrom(deadline - 86_400_000);
      if (plan.when === 'after') tx = tx.validFrom(deadline + 60_000);
      await tx.complete();
      return true;
    } catch (e) {
      if (/failed script execution/i.test(String(e?.message ?? e))) return false;
      throw new BadAttack("Cardano wouldn't accept that transaction at all, so it never reached the contract. Check the amounts and any CBOR.");
    }
  };
};

/** Something the contract is meant to allow: signed by the poster, one bounty, and either paid out in full or refunded late. */
export const isFair = (plan) => {
  if (plan.signs !== 'poster' || plan.bounties !== 1) return false;
  const paid = plan.pays.some((p) => p.to !== 'poster' && p.lovelace >= REWARD && (plan.move === 'raw' || p.to === plan.winner));
  return plan.move === 'award' ? paid : plan.move === 'refund' ? plan.when === 'after' : paid || plan.when === 'after';
};

let arenas;
/** Runs an attack against the real contract and the five faulty copies. */
export const judge = async (plan) => {
  arenas ??= (async () => {
    const out = { real: await openArena(escrowValidator()) };
    for (const id of Object.keys(GAPS)) out[id] = await openArena({ type: 'PlutusV3', script: faulty[id] });
    return out;
  })();
  const { real, ...copies } = await arenas;
  const opened = await real(plan), fair = isFair(plan), gaps = [];
  if (!fair && !opened) for (const [id, run] of Object.entries(copies)) if (await run(plan)) gaps.push(id);
  return { opened, fair, broke: opened && !fair, gaps };
};
