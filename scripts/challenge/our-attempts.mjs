// The attacks we've tried on our own escrow. None of them broke it, so start from here and do better.
// Run them all:  npm run attack -- ours
// Each one gets the same things as your my-attack.mjs (see starter.mjs).
import { Constr, Data, credentialToAddress, paymentCredentialOf } from '@lucid-evolution/lucid';
const { bountyDatum } = await import('../../src/utils/escrow.ts');

const ADA = 1_000_000n;
const keyOf = (who) => paymentCredentialOf(who.address).hash;
/** The same person at a different address: no staking half. */
const bare = (who) => credentialToAddress('Custom', { type: 'Key', hash: keyOf(who) });
const spend = (a, redeemer, locks = [a.lock]) => a.lucid.newTx().collectFrom(locks, redeemer).attach.SpendingValidator(a.contract);
const as = (a, who) => a.lucid.selectWallet.fromSeed(who.seedPhrase);
/** Puts a lock of our own at the contract, to spend alongside the real one. */
const plant = async (a, datum, lovelace) => {
  const signed = await (await a.lucid.newTx().pay.ToContract(a.contractAddress, { kind: 'inline', value: datum }, { lovelace }).complete()).sign.withWallet().complete();
  const hash = await signed.submit();
  a.wait(60_000);
  return (await a.lucid.utxosAt(a.contractAddress)).find((u) => u.txHash === hash);
};

export const ATTEMPTS = [
  ['Take it without anyone signing', (a) => spend(a, a.award(a.me.address)).pay.ToAddress(a.me.address, { lovelace: 500n * ADA })],
  ['Sign it ourselves instead of the poster', (a) => spend(a, a.award(a.me.address)).pay.ToAddress(a.me.address, { lovelace: 500n * ADA }).addSignerKey(keyOf(a.me))],
  ['Ask for the refund ourselves, after the deadline', (a) => { a.wait(8 * 86_400_000); return spend(a, a.refund()).addSignerKey(keyOf(a.me)).validFrom(a.deadline + 60_000); }],
  ['Spend it next to a lock of our own, so one of them has our signature', async (a) => {
    const mine = await plant(a, bountyDatum(keyOf(a.me), a.deadline), 5n * ADA);
    return spend(a, a.award(a.builder.address), [a.lock, mine]).pay.ToAddress(a.builder.address, { lovelace: 500n * ADA }).addSignerKey(keyOf(a.me));
  }],
  ["Send a redeemer the contract has never heard of", (a) => spend(a, Data.to(new Constr(2, []))).addSignerKey(keyOf(a.me))],
  ['Crooked poster: award it to yourself', (a) => { as(a, a.poster); return spend(a, a.award(a.poster.address)).pay.ToAddress(a.poster.address, { lovelace: 500n * ADA }).addSignerKey(keyOf(a.poster)); }],
  ['Crooked poster: award it to yourself at a different address', (a) => { as(a, a.poster); return spend(a, a.award(bare(a.poster))).pay.ToAddress(bare(a.poster), { lovelace: 500n * ADA }).addSignerKey(keyOf(a.poster)); }],
  ['Crooked poster: pay the winner a millionth of an ADA short', (a) => { as(a, a.poster); return spend(a, a.award(a.builder.address)).pay.ToAddress(a.builder.address, { lovelace: 500n * ADA - 1n }).addSignerKey(keyOf(a.poster)); }],
  ['Crooked poster: name one winner and pay another', (a) => { as(a, a.poster); return spend(a, a.award(a.builder.address)).pay.ToAddress(a.me.address, { lovelace: 500n * ADA }).addSignerKey(keyOf(a.poster)); }],
  ['Crooked poster: empty two locks with one payment', (a) => { as(a, a.poster); return spend(a, a.award(a.builder.address), [a.lock, a.otherLock]).pay.ToAddress(a.builder.address, { lovelace: 500n * ADA }).addSignerKey(keyOf(a.poster)); }],
  ['Crooked poster: award one lock and refund another at once', (a) => {
    as(a, a.poster);
    return spend(a, a.award(a.builder.address)).collectFrom([a.otherLock], a.refund()).pay.ToAddress(a.builder.address, { lovelace: 500n * ADA }).addSignerKey(keyOf(a.poster));
  }],
  ['Crooked poster: take the refund early, without saying when', (a) => { as(a, a.poster); return spend(a, a.refund()).addSignerKey(keyOf(a.poster)); }],
  ['Crooked poster: take the refund early, giving only an end time', (a) => { as(a, a.poster); return spend(a, a.refund()).addSignerKey(keyOf(a.poster)).validTo(a.deadline + 86_400_000); }],
  ['Crooked poster: take the refund at the exact moment of the deadline', (a) => { as(a, a.poster); a.wait(7 * 86_400_000); return spend(a, a.refund()).addSignerKey(keyOf(a.poster)).validFrom(a.deadline); }],
];

// It opens for this one, and it's the closest we got. The contract checks that the winner is paid, not
// that they end up better off. So a poster could have the winner put in 500 ADA of their own and hand
// that back. The winner has to sign it, which is why it doesn't count, but don't sign what you haven't read.
export const NEAR_MISS = ["Crooked poster: pay the winner with the winner's own ADA", async (a) => {
  const theirs = await a.lucid.utxosAt(a.builder.address);
  as(a, a.poster);
  const all = theirs.reduce((n, u) => n + u.assets.lovelace, 0n);
  return spend(a, a.award(a.builder.address)).collectFrom(theirs).pay.ToAddress(a.builder.address, { lovelace: all }).addSignerKey(keyOf(a.poster));
}];
