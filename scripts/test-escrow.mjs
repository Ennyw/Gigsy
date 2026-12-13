// Runs the bounty escrow end to end in Lucid's emulator with the compiled
// validator from src/bounty-contract/plutus.json and the app's own escrow.ts.
// Usage: node --import ./scripts/ts-hooks.mjs scripts/test-escrow.mjs
import { Emulator, Lucid, generateEmulatorAccount, paymentCredentialOf, Constr, Data } from '@lucid-evolution/lucid';
const escrow = await import('../src/utils/escrow.ts');

const creator = generateEmulatorAccount({ lovelace: 1_000_000_000n });
const hunter = generateEmulatorAccount({ lovelace: 50_000_000n });
const emulator = new Emulator([creator, hunter]);
const lucid = await Lucid(emulator, 'Custom');
// escrow.ts compares deadlines with Date.now(); follow the emulator's clock.
Date.now = () => emulator.now();

const as = (account) => { lucid.selectWallet.fromSeed(account.seedPhrase); return account.address; };
const balance = async (addr) => (await lucid.utxosAt(addr)).reduce((s, u) => s + u.assets.lovelace, 0n);
const confirm = () => emulator.awaitBlock(1);

let passed = 0, failed = 0;
const ok = (name, cond) => { cond ? passed++ : failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); };
const rejects = async (name, fn, match) => {
  try { await fn(); ok(`${name} (unexpectedly succeeded)`, false); }
  catch (e) { const m = String(e?.message ?? e); ok(name, !match || match.test(m)); if (match && !match.test(m)) console.log('      got:', m.slice(0, 200)); }
};
// Spends an escrow UTxO with no off-chain guards, so only the validator decides.
const rawSpend = async (utxo, redeemer, payTo, opts = {}) => {
  let tx = lucid.newTx().collectFrom([utxo], redeemer).attach.SpendingValidator(escrow.escrowValidator())
    .pay.ToAddress(payTo, { lovelace: opts.pay ?? utxo.assets.lovelace });
  if (opts.signer) tx = tx.addSigner(opts.signer);
  if (opts.validFrom) tx = tx.validFrom(opts.validFrom);
  const built = await tx.complete();
  return (await built.sign.withWallet().complete()).submit();
};
const ONE_HOUR = 3_600_000;

// --- Fund -------------------------------------------------------------------
as(creator);
const deadline1 = emulator.now() + ONE_HOUR;
const lock1 = await escrow.lockBountyFunds(lucid, creator.address, 10, deadline1);
confirm();
const u1 = await escrow.findEscrowUtxo(lucid, lock1.txHash);
const d1 = escrow.parseBountyDatum(u1.datum);
ok('fund: 10 ADA locked at the escrow address', u1.assets.lovelace === 10_000_000n && u1.address === lock1.contractAddress);
ok('fund: inline datum holds creator key and deadline', d1.creator === paymentCredentialOf(creator.address).hash && d1.deadline === deadline1);
await rejects('fund: refuses under 2 ADA', () => escrow.lockBountyFunds(lucid, creator.address, 1, deadline1), /at least 2 ADA/);
await rejects('fund: refuses a past deadline', () => escrow.lockBountyFunds(lucid, creator.address, 5, emulator.now() - 1), /future/);

// --- Award: rejected cases (validator only) ---------------------------------
const award = (addr) => Data.to(new Constr(0, [escrow.addressToData(addr)]));
as(hunter);
await rejects('award: hunter cannot award to themselves', () => rawSpend(u1, award(hunter.address), hunter.address, { signer: hunter.address }));
as(creator);
await rejects('award: creator cannot underpay the winner', () => rawSpend(u1, award(hunter.address), hunter.address, { signer: creator.address, pay: 9_000_000n }));
await rejects('award: creator cannot award themselves', () => rawSpend(u1, award(creator.address), creator.address, { signer: creator.address }));
await rejects('award: needs the creator signature', () => rawSpend(u1, award(hunter.address), hunter.address));
await rejects('award: off-chain blocks self-award', () => escrow.awardBounty(lucid, creator.address, lock1.txHash, creator.address), /yourself/);
as(hunter);
await rejects('award: off-chain blocks non-creator', () => escrow.awardBounty(lucid, hunter.address, lock1.txHash, hunter.address), /Only the bounty creator/);

// --- Award: success ---------------------------------------------------------
as(creator);
const hunterBefore = await balance(hunter.address);
await escrow.awardBounty(lucid, creator.address, lock1.txHash, hunter.address);
confirm();
ok('award: hunter receives the full 10 ADA', (await balance(hunter.address)) - hunterBefore === 10_000_000n);
await rejects('award: escrow is gone afterwards', () => escrow.findEscrowUtxo(lucid, lock1.txHash), /not found/);

// --- Refund -----------------------------------------------------------------
const deadline2 = emulator.now() + ONE_HOUR;
const lock2 = await escrow.lockBountyFunds(lucid, creator.address, 20, deadline2);
confirm();
const u2 = await escrow.findEscrowUtxo(lucid, lock2.txHash);
const refund = Data.to(new Constr(1, []));
await rejects('refund: off-chain blocks before deadline', () => escrow.refundBounty(lucid, creator.address, lock2.txHash), /after the deadline/);
await rejects('refund: validator rejects before deadline', () => rawSpend(u2, refund, creator.address, { signer: creator.address, validFrom: emulator.now() - 1000 }));
await rejects('refund: validator rejects with no validity start', () => rawSpend(u2, refund, creator.address, { signer: creator.address }));

emulator.awaitSlot(3600 + 120); // two minutes past the deadline
as(hunter);
await rejects('refund: validator rejects non-creator after deadline', () => rawSpend(u2, refund, hunter.address, { signer: hunter.address, validFrom: emulator.now() - 1000 }));
as(creator);
const creatorBefore = await balance(creator.address);
await escrow.refundBounty(lucid, creator.address, lock2.txHash);
confirm();
const gained = (await balance(creator.address)) - creatorBefore;
ok(`refund: creator gets 20 ADA back minus fee (net +${Number(gained) / 1e6} ADA)`, gained > 19_000_000n && gained < 20_000_000n);

// --- One payout cannot close two bounties -----------------------------------
const lockA = await escrow.lockBountyFunds(lucid, creator.address, 10, emulator.now() + ONE_HOUR);
confirm();
const lockB = await escrow.lockBountyFunds(lucid, creator.address, 10, emulator.now() + ONE_HOUR);
confirm();
const uA = await escrow.findEscrowUtxo(lucid, lockA.txHash);
const uB = await escrow.findEscrowUtxo(lucid, lockB.txHash);
await rejects('award: two escrows in one tx are rejected', async () => {
  const tx = await lucid.newTx().collectFrom([uA, uB], award(hunter.address))
    .attach.SpendingValidator(escrow.escrowValidator())
    .pay.ToAddress(hunter.address, { lovelace: 10_000_000n })
    .addSigner(creator.address).complete();
  return (await tx.sign.withWallet().complete()).submit();
});

// The UI reads locks from fixed addresses; they must match the compiled validator.
{
  const { validatorToAddress } = await import('@lucid-evolution/lucid');
  const { ESCROW_ADDRESSES } = await import('../src/config/network.ts');
  for (const net of ['Preprod', 'Mainnet']) {
    ok(`config: ${net} escrow address matches the validator`, validatorToAddress(net, escrow.escrowValidator()) === ESCROW_ADDRESSES[net]);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
