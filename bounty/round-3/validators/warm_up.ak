//// The warm-up for Challenge 3. It's always open and isn't scored, so you can get your language working.
//// The real ones are written like this too, to be read and not to be cheap. Preprod only, and not audited.

use cardano/transaction.{OutputReference, Transaction}

/// Whoever says its number back can open it.
/// Datum: a whole number. Redeemer: the same number.
validator echo {
  spend(datum: Option<Int>, number: Int, _own: OutputReference, _tx: Transaction) {
    expect Some(hidden) = datum
    number == hidden
  }

  // It only ever unlocks ADA. Used for anything else, it fails.
  else(_) {
    fail
  }
}
