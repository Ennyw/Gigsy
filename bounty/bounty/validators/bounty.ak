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
    _datum_opt: Option<Datum>,
    _redeemer: Redeemer,
    _utxo_ref: OutputReference,
    _ctx: ScriptContext,
  ) {
    True
  }

  else(_) {
    fail
  }
}
