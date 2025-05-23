use cardano/script_context.{ScriptContext}
use cardano/address.{Address}
// use aiken/transaction/value // Commented out for diagnostics
use aiken/deprecated.{Option as DeprecatedOption} // Diagnostic import
use collection/list.{find}
use collection/list
use crypto.{VerificationKeyHash}
// Bool and Option are generally available from the prelude
// POSIXTime is also from prelude

// Datum: Data stored with the locked funds
pub type Datum {
  creator: VerificationKeyHash, // The public key hash of the bounty creator
  deadline: Option<POSIXTime>, // Optional deadline for cancellation
}

// Redeemer: Actions that can be performed on the bounty
pub type Redeemer {
  Award { winner_address: Address },
  Cancel,
}

// Validator logic is now at the top level
pub fn spend(datum: Datum, redeemer: Redeemer, ctx: ScriptContext) -> Bool {
  // Common check: transaction must be signed by the creator
  expect ctx.transaction.signed_by(datum.creator)

  when redeemer is {
    Award { winner_address } -> {
      // Get the input being spent from this script
      expect Some(own_input) = list.find(ctx.transaction.inputs, fn(input) { input.output.address == ctx.purpose.script_address })
      let bounty_value = own_input.output.value

      // Check that the bounty_value is paid to the winner_address
      paid_to(ctx.transaction.outputs_spent_by(winner_address), bounty_value)
    }
    Cancel -> {
      // 1. Deadline Check
      let deadline_passed = when datum.deadline is {
        Some(deadline_time) ->
          when ctx.transaction.validity_start is {
            Some(tx_start_time) -> tx_start_time > deadline_time
            None -> False
          }
        None -> True
      }

      // 2. Return to Creator Check
      // Get the input being spent from this script (bounty value)
      expect Some(own_input) = list.find(ctx.transaction.inputs, fn(input) { input.output.address == ctx.purpose.script_address })
      let bounty_value = own_input.output.value

      let returned_to_creator = paid_to_key_credential(
        ctx.transaction.outputs,
        datum.creator,
        bounty_value,
      )

      deadline_passed && returned_to_creator
    }
  }
}
// End of validator 