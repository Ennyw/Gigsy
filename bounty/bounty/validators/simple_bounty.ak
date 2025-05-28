use aiken/collection/list
use cardano/address.{VerificationKeyHash}
use cardano/transaction.{OutputReference, Transaction}

// Simple datum: just the creator's public key hash
type SimpleDatum {
  creator: VerificationKeyHash,
}

// Simple redeemer: Award or Cancel
type SimpleRedeemer {
  Award
  Cancel
}

validator simple_bounty {
  spend(
    datum: SimpleDatum,
    redeemer: SimpleRedeemer,
    _own_ref: OutputReference,
    tx: Transaction,
  ) {
    // For both Award and Cancel, the creator must sign
    let SimpleDatum { creator } = datum
    when redeemer is {
      Award ->
        // Creator must sign to award the bounty
        list.has(tx.extra_signatories, creator)
      Cancel ->
        // Creator must sign to cancel the bounty
        list.has(tx.extra_signatories, creator)
    }
  }

  else(_) {
    fail
  }
}
