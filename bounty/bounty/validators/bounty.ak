use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use cardano/script_context.{ScriptContext}
use cardano/transaction.{OutputReference}

// Datum: Data stored with the locked funds
pub type Datum {
  creator: VerificationKeyHash,
  // The public key hash of the bounty creator
  deadline: Option<Int>,
}

// Optional deadline for cancellation

// Redeemer: Actions that can be performed on the bounty
pub type Redeemer {
  Award
  // Creator awards the bounty to the transaction outputs
  Cancel
}

// Creator cancels the bounty and reclaims funds

validator bounty_contract {
  spend(
    datum_opt: Option<Datum>,
    redeemer: Redeemer,
    _utxo_ref: OutputReference,
    ctx: ScriptContext,
  ) {
    // Extract the datum
    expect Some(datum) = datum_opt
    // Get the transaction from context
    let tx = ctx.transaction
    when redeemer is {
      Award ->
        // For Award: Creator must sign the transaction
        list.has(tx.extra_signatories, datum.creator)
      Cancel ->
        // For Cancel: Creator must sign
        list.has(tx.extra_signatories, datum.creator)
    }
  }

  else(_) {
    False
  }
}
