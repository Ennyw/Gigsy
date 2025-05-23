use aiken/collection/list
use aiken/crypto
use aiken/interval.{Finite, IntervalBound, NegInf, PosInf}
use aiken/time
use aiken/transaction.{OutputReference, Transaction, TransactionId, ValidityRange}
use aiken/transaction/credential.{VerificationKey}
use aiken/transaction/value
use cardano/script_context.{ScriptContext, Spending}

use ../validators/bounty.{Award, Cancel, Datum, Redeemer, bounty_contract}

// Test helper function to create a transaction with specified validity range and signatories
fn build_test_context(
  valid_range: ValidityRange,
  signatories: List<crypto.VerificationKeyHash>,
) -> ScriptContext {
  let tx =
    Transaction {
      inputs: [],
      reference_inputs: [],
      outputs: [],
      fee: value.zero(),
      mint: value.zero(),
      certificates: [],
      withdrawals: [],
      validity_range: valid_range,
      extra_signatories: signatories,
      redeemers: [],
      datums: [],
      id: TransactionId { hash: #"" },
    }

  ScriptContext {
    purpose: Spending(
      OutputReference { transaction_id: TransactionId { hash: #"" }, output_index: 0 },
    ),
    transaction: tx,
  }
}

// Test creator awarding bounty
test award_bounty_success() {
  // Define creator verification key hash
  let creator_vkey = #"deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef"

  // Define datum with creator and no deadline
  let datum = Datum { creator: creator_vkey, deadline: None }

  // Define validity range (from now until later)
  let now = time.now()
  let valid_range =
    ValidityRange {
      lower_bound: Finite(now),
      upper_bound: Finite(now + 3600),
    }

  // Build context with creator signature
  let ctx = build_test_context(valid_range, [creator_vkey])

  // Verify the Award action succeeds
  let result = bounty_contract(Some(datum), Award, OutputReference { transaction_id: TransactionId { hash: #"" }, output_index: 0 }, ctx)

  // Should return True since the creator signed
  result
}

// Test cancellation without deadline
test cancel_no_deadline_success() {
  // Define creator verification key hash
  let creator_vkey = #"deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef"

  // Define datum with creator and no deadline
  let datum = Datum { creator: creator_vkey, deadline: None }

  // Define validity range (from now until later)
  let now = time.now()
  let valid_range =
    ValidityRange {
      lower_bound: Finite(now),
      upper_bound: Finite(now + 3600),
    }

  // Build context with creator signature
  let ctx = build_test_context(valid_range, [creator_vkey])

  // Verify the Cancel action succeeds
  let result = bounty_contract(Some(datum), Cancel, OutputReference { transaction_id: TransactionId { hash: #"" }, output_index: 0 }, ctx)

  // Should return True since the creator signed and there's no deadline
  result
}

// Test cancellation with deadline (after deadline)
test cancel_after_deadline_success() {
  // Define creator verification key hash
  let creator_vkey = #"deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef"

  // Define deadline (1 hour ago)
  let now = time.now()
  let deadline = now - 3600

  // Define datum with creator and deadline
  let datum = Datum { creator: creator_vkey, deadline: Some(deadline) }

  // Define validity range (from now until later)
  let valid_range =
    ValidityRange {
      lower_bound: Finite(now),
      upper_bound: Finite(now + 3600),
    }

  // Build context with creator signature
  let ctx = build_test_context(valid_range, [creator_vkey])

  // Verify the Cancel action succeeds
  let result = bounty_contract(Some(datum), Cancel, OutputReference { transaction_id: TransactionId { hash: #"" }, output_index: 0 }, ctx)

  // Should return True since the creator signed and current time > deadline
  result
}

// Test cancellation with deadline (before deadline) - should fail
test cancel_before_deadline_fails() {
  // Define creator verification key hash
  let creator_vkey = #"deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef"

  // Define deadline (1 hour in the future)
  let now = time.now()
  let deadline = now + 3600

  // Define datum with creator and deadline
  let datum = Datum { creator: creator_vkey, deadline: Some(deadline) }

  // Define validity range (from now until later)
  let valid_range =
    ValidityRange {
      lower_bound: Finite(now),
      upper_bound: Finite(now + 1800),
    }

  // Build context with creator signature
  let ctx = build_test_context(valid_range, [creator_vkey])

  // Verify the Cancel action fails
  let result = bounty_contract(Some(datum), Cancel, OutputReference { transaction_id: TransactionId { hash: #"" }, output_index: 0 }, ctx)

  // Should return False since current time < deadline
  !result
}

// Test that missing creator signature fails for both Award and Cancel
test missing_signature_fails() {
  // Define creator verification key hash
  let creator_vkey = #"deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef"
  
  // Define different signer
  let other_vkey = #"beefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdead"

  // Define datum with creator and no deadline
  let datum = Datum { creator: creator_vkey, deadline: None }

  // Define validity range (from now until later)
  let now = time.now()
  let valid_range =
    ValidityRange {
      lower_bound: Finite(now),
      upper_bound: Finite(now + 3600),
    }

  // Build context with different signer (not creator)
  let ctx = build_test_context(valid_range, [other_vkey])

  // Verify the Award action fails
  let award_result = bounty_contract(Some(datum), Award, OutputReference { transaction_id: TransactionId { hash: #"" }, output_index: 0 }, ctx)
  
  // Verify the Cancel action fails
  let cancel_result = bounty_contract(Some(datum), Cancel, OutputReference { transaction_id: TransactionId { hash: #"" }, output_index: 0 }, ctx)

  // Both should fail because the creator didn't sign
  !award_result && !cancel_result
} 