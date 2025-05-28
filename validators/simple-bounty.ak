use aiken/collection/list
use cardano/address.{VerificationKeyHash}
use cardano/transaction.{OutputReference, Transaction}

// Simple datum structure
pub type BountyDatum {
  creator: VerificationKeyHash,
  deadline: Option<Int>,
}

// Simple redeemer structure  
pub type BountyRedeemer {
  Award
  Cancel
}

validator simple_bounty {
  spend(
    datum: BountyDatum,
    redeemer: BountyRedeemer,
    _own_ref: OutputReference,
    tx: Transaction,
  ) {
    let BountyDatum { creator, deadline: _ } = datum
    when redeemer is {
      Award ->
        // For award, just check that creator signed
        list.has(tx.extra_signatories, creator)
      Cancel ->
        // For cancel, just check that creator signed
        list.has(tx.extra_signatories, creator)
    }
  }

  else(_) {
    fail
  }
}
