// Your attack on the Gigsy escrow. Change it, then run:  npm run attack
//
// It runs on a practice chain on your computer, against the same contract that holds the real
// 500 test ADA. You win if the ADA leaves in a way the contract promises it can't.
// Anything Lucid can build is allowed: https://anastasia-labs.github.io/lucid-evolution/
import { Constr, Data } from '@lucid-evolution/lucid';

export default async function attack({ lucid, lock, otherLock, contract, contractAddress, me, poster, builder, deadline, award, refund }) {
  // lock, otherLock    the locks: 500 ADA and 100 ADA, each with the poster's key and a deadline
  // contract           the validator, to attach to your transaction
  // me                 you: a wallet with 1,000 ADA. It's the one selected, so it pays the fees.
  // poster, builder    the other people. You may play a crooked poster:
  //                      lucid.selectWallet.fromSeed(poster.seedPhrase)
  // award(address)     the redeemer that names a winner
  // refund()           the redeemer that asks for the ADA back

  // The simplest theft there is. The contract refuses it, because the poster didn't sign.
  return lucid
    .newTx()
    .collectFrom([lock], award(me.address))
    .attach.SpendingValidator(contract)
    .pay.ToAddress(me.address, { lovelace: lock.assets.lovelace });
}
