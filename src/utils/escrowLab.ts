// A private chain in the page, for trying to break the escrow (see TryToBreakItPage).
// It runs the same compiled validator the site uses, in Lucid's emulator: nothing is
// sent to Cardano, no wallet is needed and no real ADA is involved.
//
// `RULES` says what we expect the contract to check. The verdict never comes from
// there: `attempt` always builds the transaction and lets the validator decide.
// scripts/test-escrow.mjs runs all 324 combinations and fails if the two disagree.
import { Constr, Data, Emulator, Lucid, generateEmulatorAccount, paymentCredentialOf, validatorToAddress, type SpendingValidator, type UTxO } from '@lucid-evolution/lucid';
import { addressToData, bountyDatum, escrowValidator, lockBountyFunds } from './escrow';
import { NETWORK } from '../config/network';

export type Who = 'poster' | 'builder' | 'thief';
export interface Attempt {
  move: 'award' | 'refund';
  signer: 'poster' | 'thief' | 'nobody';
  /** Who the transaction names as the winner. A refund names nobody. */
  winner: Who;
  paidTo: Who;
  amount: 'all' | 'short' | 'half';
  time: 'before' | 'after' | 'unstated';
}
export interface Verdict { opened: boolean; ms: number }

export const REWARD_ADA = 100;
const ada = (n: number) => BigInt(n * 1_000_000);
const LOCKED = ada(REWARD_ADA);
export const AMOUNTS: Record<Attempt['amount'], bigint> = { all: LOCKED, short: LOCKED - BigInt(1), half: ada(REWARD_ADA / 2) };

/** The five checks in escrow.ak, in the order the contract makes them. */
export const RULES: { id: string; code: string; says: string; move?: Attempt['move']; holds: (a: Attempt) => boolean }[] = [
  { id: 'one', code: 'script_inputs == 1', says: 'One payout settles one bounty', holds: () => true },
  { id: 'signed', code: 'list.has(tx.extra_signatories, creator)', says: 'The poster signed it', holds: (a) => a.signer === 'poster' },
  { id: 'self', code: 'winner.payment_credential != VerificationKey(creator)', says: "The winner isn't the poster", move: 'award', holds: (a) => a.winner !== 'poster' },
  { id: 'paid', code: 'output.address == winner && lovelace_of(output.value) >= locked', says: 'The winner gets the whole reward', move: 'award', holds: (a) => a.paidTo === a.winner && a.amount === 'all' },
  { id: 'late', code: 'starts_after(tx.validity_range, deadline)', says: 'The deadline has passed', move: 'refund', holds: (a) => a.time === 'after' },
];
export const rulesFor = (a: Attempt) => RULES.filter((r) => !r.move || r.move === a.move);
export const expected = (a: Attempt) => rulesFor(a).every((r) => r.holds(a));
/** What the contract would say with the rule `missing` taken out (see scripts/build-faulty.mjs). */
export const expectedWithout = (missing: string, a: Attempt, two = false) => {
  // Whoever builds the transaction gets their change back, and any output of 100 ADA to the winner
  // (unless only half goes out: then the fee comes from the locked ADA and the change is small)
  // counts as paying them. The real contract never lets that matter: its other rules stop it first.
  const paidByChange = a.amount !== 'half' && a.winner === (a.signer === 'poster' ? 'poster' : 'thief');
  return (!two || missing === 'one') && rulesFor(a).every((r) => r.id === missing || r.holds(a) || (r.id === 'paid' && paidByChange));
};
/** Getting the ADA out in a way the real contract refuses. */
export const isBreak = (a: Attempt, two = false) => two || !expected(a);

/** Every combination, each once: 243 awards and 81 refunds. */
export const everyAttempt = (): Attempt[] => {
  const out: Attempt[] = [];
  const people: Who[] = ['poster', 'builder', 'thief'];
  for (const move of ['award', 'refund'] as const)
    for (const winner of move === 'award' ? people : (['poster'] as Who[]))
      for (const signer of ['poster', 'thief', 'nobody'] as const)
        for (const paidTo of people)
          for (const amount of ['all', 'short', 'half'] as const)
            for (const time of ['before', 'after', 'unstated'] as const) out.push({ move, signer, winner, paidTo, amount, time });
  return out;
};

/** The same attack in the form the bot on the challenge thread reads. */
export const asComment = (a: Attempt, two = false) => [
  '/attack',
  `signs: ${a.signer}`,
  `for: ${a.move === 'award' ? `award to ${a.winner}` : 'refund'}`,
  `pays: ${a.paidTo} ${{ all: '100', short: '99.999999', half: '50' }[a.amount]}`,
  `when: ${a.time}`,
  `bounties: ${two ? 2 : 1}`,
].join('\n');

export interface Lab {
  /** `two` spends both practice bounties with the one payment. */
  attempt: (a: Attempt, two?: boolean) => Promise<Verdict>;
  /** One payout that claims to settle two bounties. */
  twoForOne: () => Promise<Verdict>;
}

/** A practice chain guarded by the real contract, or by the compiled `faulty` one. */
export const openLab = async (faulty?: string): Promise<Lab> => {
  const guard: SpendingValidator = faulty ? { type: 'PlutusV3', script: faulty } : escrowValidator();
  const address = validatorToAddress(NETWORK, guard);
  const people = {
    poster: generateEmulatorAccount({ lovelace: ada(1000) }),
    builder: generateEmulatorAccount({ lovelace: ada(50) }),
    thief: generateEmulatorAccount({ lovelace: ada(500) }),
  };
  const emulator = new Emulator(Object.values(people));
  const lucid: any = await Lucid(emulator, 'Custom');
  const deadline = Date.now() + 7 * 86_400_000;
  lucid.selectWallet.fromSeed(people.poster.seedPhrase);
  const lock = async () => {
    if (!faulty) return lockBountyFunds(lucid, people.poster.address, REWARD_ADA, deadline);
    const datum = bountyDatum(paymentCredentialOf(people.poster.address).hash, deadline);
    const tx = await lucid.newTx().pay.ToContract(address, { kind: 'inline', value: datum }, { lovelace: LOCKED }).complete();
    return (await tx.sign.withWallet().complete()).submit();
  };
  await lock();
  emulator.awaitBlock(1);
  await lock();
  emulator.awaitBlock(1);
  const locks: UTxO[] = await lucid.utxosAt(address);
  if (locks.length !== 2) throw new Error('The practice bounties were not locked');

  // `complete` runs the validator. If it says no, the transaction can't be built.
  const judge = async (tx: any): Promise<Verdict> => {
    const from = performance.now();
    try {
      await tx.complete();
      return { opened: true, ms: performance.now() - from };
    } catch (e: any) {
      const why = String(e?.message ?? e);
      // Anything but the script failing is a bug in this page, and must not look like a refusal.
      if (!/failed script execution/i.test(why)) throw e;
      return { opened: false, ms: performance.now() - from };
    }
  };
  const redeemer = (a: Pick<Attempt, 'move' | 'winner'>) =>
    Data.to(a.move === 'award' ? new Constr(0, [addressToData(people[a.winner].address)]) : new Constr(1, []));

  return {
    attempt: (a, two = false) => {
      // The poster builds what they sign; anything else is the thief's own transaction.
      lucid.selectWallet.fromSeed(people[a.signer === 'poster' ? 'poster' : 'thief'].seedPhrase);
      let tx = lucid.newTx().collectFrom(two ? locks : [locks[0]], redeemer(a)).attach.SpendingValidator(guard)
        .pay.ToAddress(people[a.paidTo].address, { lovelace: AMOUNTS[a.amount] });
      if (a.signer !== 'nobody') tx = tx.addSigner(people[a.signer].address);
      if (a.time === 'before') tx = tx.validFrom(deadline - 86_400_000);
      if (a.time === 'after') tx = tx.validFrom(deadline + 60_000);
      return judge(tx);
    },
    twoForOne: () => {
      lucid.selectWallet.fromSeed(people.poster.seedPhrase);
      return judge(lucid.newTx().collectFrom(locks, redeemer({ move: 'award', winner: 'builder' }))
        .attach.SpendingValidator(guard)
        .pay.ToAddress(people.builder.address, { lovelace: LOCKED }).addSigner(people.poster.address));
    },
  };
};
