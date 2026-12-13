//// Gigsy bounty escrow (Plutus V3). Preprod only.
////
//// Fund:   the creator pays ADA to this script with an inline `BountyDatum`.
//// Award:  the creator signs and names a winner. The transaction must pay the
////         winner at least the locked lovelace, and the winner must not be the
////         creator's own payment key.
//// Refund: the creator signs, and the transaction's validity range must start
////         strictly after the deadline, so funds cannot be pulled back early.
////
//// Every spend may consume only one UTxO from this script, so one payout can
//// never satisfy two bounties at once (double satisfaction).
////
//// Known limitation: the creator chooses the winner. Nothing on-chain stops a
//// creator awarding a second wallet they own; an arbiter co-signature would be
//// the next step if that matters.

use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use aiken/interval.{Finite}
use cardano/address.{Address, Script, VerificationKey}
use cardano/assets
use cardano/transaction.{
  Input, NoDatum, Output, OutputReference, Transaction, ValidityRange,
  placeholder,
}

pub type BountyDatum {
  /// Payment key hash of the bounty creator.
  creator: VerificationKeyHash,
  /// POSIX time in milliseconds after which the creator may refund.
  deadline: Int,
}

pub type BountyRedeemer {
  Award { winner: Address }
  Refund
}

validator escrow {
  spend(
    datum: Option<BountyDatum>,
    redeemer: BountyRedeemer,
    own_ref: OutputReference,
    tx: Transaction,
  ) {
    expect Some(BountyDatum { creator, deadline }) = datum
    expect Some(own_input) = transaction.find_input(tx.inputs, own_ref)
    let own_credential = own_input.output.address.payment_credential
    let locked = assets.lovelace_of(own_input.output.value)

    let script_inputs = list.count(
      tx.inputs,
      fn(input) { input.output.address.payment_credential == own_credential },
    )

    and {
      script_inputs == 1,
      list.has(tx.extra_signatories, creator),
      when redeemer is {
        Award { winner } -> and {
            winner.payment_credential != VerificationKey(creator),
            list.any(
              tx.outputs,
              fn(output) {
                output.address == winner && assets.lovelace_of(output.value) >= locked
              },
            ),
          }
        Refund -> starts_after(tx.validity_range, deadline)
      },
    }
  }

  else(_) {
    fail
  }
}

/// True when the whole validity range lies strictly after `time`.
pub fn starts_after(range: ValidityRange, time: Int) -> Bool {
  when range.lower_bound.bound_type is {
    Finite(start) -> start > time
    _ -> False
  }
}

// ===========================================================================
// Tests
// ===========================================================================

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const script_hash = #"11111111111111111111111111111111111111111111111111111111"

const creator = #"22222222222222222222222222222222222222222222222222222222"

const hunter = #"33333333333333333333333333333333333333333333333333333333"

const deadline = 1_800_000_000_000

const locked = 100_000_000

fn key_address(hash) -> Address {
  Address { payment_credential: VerificationKey(hash), stake_credential: None }
}

fn script_address() -> Address {
  Address { payment_credential: Script(script_hash), stake_credential: None }
}

fn out_ref(index: Int) -> OutputReference {
  OutputReference {
    transaction_id: #"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    output_index: index,
  }
}

fn escrow_input(index: Int, lovelace: Int) -> Input {
  Input {
    output_reference: out_ref(index),
    output: Output {
      address: script_address(),
      value: assets.from_lovelace(lovelace),
      datum: NoDatum,
      reference_script: None,
    },
  }
}

fn pay(address: Address, lovelace: Int) -> Output {
  Output {
    address,
    value: assets.from_lovelace(lovelace),
    datum: NoDatum,
    reference_script: None,
  }
}

fn datum() -> Option<BountyDatum> {
  Some(BountyDatum { creator, deadline })
}

/// An award transaction: creator signs, the hunter is paid `paid` lovelace.
fn award_tx(paid: Int) -> Transaction {
  Transaction {
    ..placeholder,
    inputs: [escrow_input(0, locked)],
    outputs: [pay(key_address(hunter), paid)],
    extra_signatories: [creator],
  }
}

/// A refund transaction valid from `from` onwards.
fn refund_tx(from: Int) -> Transaction {
  Transaction {
    ..placeholder,
    inputs: [escrow_input(0, locked)],
    outputs: [pay(key_address(creator), locked)],
    extra_signatories: [creator],
    validity_range: interval.after(from),
  }
}

// ---------------------------------------------------------------------------
// Award
// ---------------------------------------------------------------------------

test award_pays_winner_in_full() {
  escrow.spend(
    datum(),
    Award { winner: key_address(hunter) },
    out_ref(0),
    award_tx(locked),
  )
}

test award_works_before_deadline() {
  let tx = Transaction {
    ..award_tx(locked),
    validity_range: interval.before(deadline - 1),
  }
  escrow.spend(datum(), Award { winner: key_address(hunter) }, out_ref(0), tx)
}

test award_fails_without_creator_signature() fail {
  let tx = Transaction { ..award_tx(locked), extra_signatories: [hunter] }
  escrow.spend(datum(), Award { winner: key_address(hunter) }, out_ref(0), tx)
}

test award_fails_when_winner_underpaid() fail {
  escrow.spend(
    datum(),
    Award { winner: key_address(hunter) },
    out_ref(0),
    award_tx(locked - 1),
  )
}

test award_fails_when_paid_to_someone_else() fail {
  let tx = Transaction {
    ..award_tx(locked),
    outputs: [pay(key_address(creator), locked)],
  }
  escrow.spend(datum(), Award { winner: key_address(hunter) }, out_ref(0), tx)
}

test award_fails_when_creator_awards_self() fail {
  let tx = Transaction {
    ..award_tx(locked),
    outputs: [pay(key_address(creator), locked)],
  }
  escrow.spend(datum(), Award { winner: key_address(creator) }, out_ref(0), tx)
}

test award_fails_for_two_bounties_with_one_payout() fail {
  // Double satisfaction: two escrow UTxOs, one payment that covers only one.
  let tx = Transaction {
    ..award_tx(locked),
    inputs: [escrow_input(0, locked), escrow_input(1, locked)],
  }
  escrow.spend(datum(), Award { winner: key_address(hunter) }, out_ref(0), tx)
}

// ---------------------------------------------------------------------------
// Refund
// ---------------------------------------------------------------------------

test refund_after_deadline() {
  escrow.spend(datum(), Refund, out_ref(0), refund_tx(deadline + 1))
}

test refund_fails_at_deadline() fail {
  escrow.spend(datum(), Refund, out_ref(0), refund_tx(deadline))
}

test refund_fails_before_deadline() fail {
  escrow.spend(datum(), Refund, out_ref(0), refund_tx(deadline - 60_000))
}

test refund_fails_with_unbounded_validity() fail {
  let tx = Transaction {
    ..refund_tx(deadline + 1),
    validity_range: interval.everything,
  }
  escrow.spend(datum(), Refund, out_ref(0), tx)
}

test refund_fails_without_creator_signature() fail {
  let tx = Transaction {
    ..refund_tx(deadline + 1),
    extra_signatories: [hunter],
  }
  escrow.spend(datum(), Refund, out_ref(0), tx)
}

// ---------------------------------------------------------------------------
// General
// ---------------------------------------------------------------------------

test fails_without_datum() fail {
  escrow.spend(
    None,
    Award { winner: key_address(hunter) },
    out_ref(0),
    award_tx(locked),
  )
}

test fails_when_own_input_missing() fail {
  escrow.spend(
    datum(),
    Award { winner: key_address(hunter) },
    out_ref(7),
    award_tx(locked),
  )
}
