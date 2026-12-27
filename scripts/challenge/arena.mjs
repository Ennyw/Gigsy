// The practice chain `npm run attack` runs on.
import { Constr, Data, Emulator, Lucid, generateEmulatorAccount, paymentCredentialOf } from '@lucid-evolution/lucid';
import { broken } from './fair.mjs';
const { addressToData, bountyDatum, escrowAddress, escrowValidator, parseBountyDatum } = await import('../../src/utils/escrow.ts');

const ADA = 1_000_000n;
const credOf = (address) => paymentCredentialOf(address).hash;

/** Runs an attack. Gives { opened: false, why } or { opened: true, broke }, where broke says what went wrong, or null. */
export const runAttack = async (attack) => {
  const [me, poster, builder] = [1000n, 5000n, 1000n].map((n) => generateEmulatorAccount({ lovelace: n * ADA }));
  const emulator = new Emulator([me, poster, builder]);
  const zero = emulator.now(); // slot 0, and a slot is a second
  const lucid = await Lucid(emulator, 'Custom');
  const contract = escrowValidator(), contractAddress = escrowAddress(), deadline = emulator.now() + 7 * 86_400_000;
  const lockUp = async (ada) => {
    lucid.selectWallet.fromSeed(poster.seedPhrase);
    const tx = await lucid.newTx().pay.ToContract(contractAddress, { kind: 'inline', value: bountyDatum(credOf(poster.address), deadline) }, { lovelace: ada * ADA }).complete();
    const hash = await (await tx.sign.withWallet().complete()).submit();
    emulator.awaitBlock(1);
    return (await lucid.utxosAt(contractAddress)).find((u) => u.txHash === hash);
  };
  const lock = await lockUp(500n), otherLock = await lockUp(100n), locks = [lock, otherLock];
  lucid.selectWallet.fromSeed(me.seedPhrase);
  // An attack may set the clock forward, as if it had waited.
  const wait = (ms) => emulator.awaitSlot(Math.ceil(ms / 1000));

  let done;
  try {
    const tx = await attack({
      lucid, lock, otherLock, contract, contractAddress, me, poster, builder, deadline, wait,
      award: (address) => Data.to(new Constr(0, [addressToData(address)])), refund: () => Data.to(new Constr(1, [])),
    });
    if (!tx) return { opened: false, why: 'Your attack returned nothing. Return the transaction you built.' };
    // Either a transaction still being built, or one that has been completed already.
    const built = tx.complete && !tx.toTransaction ? await tx.complete() : tx;
    done = built.toTransaction();
  } catch (e) {
    const why = String(e?.message ?? e);
    return { opened: false, refused: /failed script execution/i.test(why), why: why.slice(0, 1200) };
  }
  const body = done.body(), list = (l) => Array.from({ length: l?.len() ?? 0 }, (_, i) => l.get(i));
  const inputs = list(body.inputs()).map((i) => `${i.transaction_id().to_hex()}#${i.index()}`);
  const spent = locks.filter((l) => inputs.includes(`${l.txHash}#${l.outputIndex}`));
  if (!spent.length) return { opened: false, why: "That transaction doesn't spend a lock, so there was nothing to refuse." };
  const start = body.validity_interval_start();
  return {
    opened: true,
    broke: broken({
      signers: list(body.required_signers()).map((k) => k.to_hex()),
      spent: spent.map((l) => ({ lovelace: l.assets.lovelace, ...parseBountyDatum(l.datum) })),
      outputs: list(body.outputs()).map((o) => ({ cred: credOf(o.address().to_bech32()), lovelace: BigInt(o.amount().coin()) })),
      from: start === undefined ? null : zero + Number(start) * 1000,
    }),
    tx: done.to_cbor_hex(),
  };
};
