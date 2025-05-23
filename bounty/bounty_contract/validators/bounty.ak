use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use aiken/interval.{Finite, Interval, IntervalBound}
use cardano/address.{Address}
use cardano/assets
use cardano/script_context.{ScriptContext, Spending}
use cardano/transaction.{OutputReference, Transaction, ValidityRange}
use cardano/transaction/certificate
use cardano/transaction/credential
use cardano/transaction/value

// Bool and Option are generally available from the prelude

/// Bounty Contract
///
/// This contract locks funds that can be awarded to a chosen recipient by the bounty creator,
/// or canceled by the creator (potentially with a time-lock constraint).
///
/// # Logic Overview
///
/// 1. The bounty creator can award the funds to any recipient at any time.
/// 2. The bounty creator can cancel the bounty and reclaim the funds:
///    - If a deadline was set in the datum, cancellation is only allowed after that deadline.
///    - If no deadline was set, cancellation is allowed at any time.
/// 3. All operations require the creator's signature.

// Datum: Data stored with the locked funds
pub type Datum {
  creator: VerificationKeyHash,
  // The public key hash of the bounty creator
  deadline: Option<Int>,
  // Optional deadline (POSIX time) after which the creator can cancel the bounty
}

// Redeemer: Actions that can be performed on the bounty
pub type Redeemer {
  Award
  // Creator awards the bounty to the transaction outputs
  Cancel
  // Creator cancels the bounty and reclaims funds
}

/// The main validator for the bounty contract
validator bounty_contract {
  fn spend(
    datum_opt: Option<Datum>,
    redeemer: Redeemer,
    utxo_ref: OutputReference,
    ctx: ScriptContext,
  ) -> Bool {
    when ctx.purpose is {
      Spending(output_reference) -> {
        when datum_opt is {
          None -> False
          Some(datum) -> {
            let tx = ctx.transaction
            let creator_vkey = datum.creator
            
            // Check that the creator has signed the transaction
            if !list.has(tx.extra_signatories, creator_vkey) {
              trace @"Creator signature required"
              False
            } else {
              when redeemer is {
                // Award - Creator can award the bounty at any time
                Award -> {
                  trace @"Award bounty"
                  True
                }
                // Cancel - Creator can only cancel after deadline (if one exists)
                Cancel -> {
                  when datum.deadline is {
                    // If a deadline was set, validate that the current time is after it
                    Some(deadline_time) -> {
                      when tx.validity_range.upper_bound is {
                        // No upper bound means the transaction is valid indefinitely
                        // which doesn't make sense for this check
                        IntervalBound::PosInf -> {
                          trace @"Missing upper bound for validity range"
                          False
                        }
                        IntervalBound::Finite(upper_time) -> {
                          // Check if current time (using lower bound) is after the deadline
                          when tx.validity_range.lower_bound is {
                            IntervalBound::NegInf -> {
                              trace @"Missing lower bound for validity range"
                              False
                            }
                            IntervalBound::Finite(current_time) -> {
                              if current_time >= deadline_time {
                                trace @"Cancel after deadline allowed"
                                True
                              } else {
                                trace @"Cannot cancel before deadline"
                                False
                              }
                            }
                          }
                        }
                      }
                    }
                    // If no deadline was set, creator can cancel anytime
                    None -> {
                      trace @"Cancel with no deadline allowed"
                      True
                    }
                  }
                }
              }
            }
          }
        }
      }
      _ -> False
    }
  }
}
