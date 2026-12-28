//// The same rules as `escrow.ak`, written to be read rather than to be cheap. It isn't used for
//// anything except checking the real one.

use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use aiken/interval.{Finite}
use cardano/address.{Address, Script, VerificationKey}
use cardano/transaction.{
  Input, NoDatum, Output, OutputReference, Transaction, ValidityRange,
}

pub type BountyDatum {
  creator: VerificationKeyHash,
  deadline: Int,
}

pub type BountyRedeemer {
  Award { winner: Address }
  Refund
}

validator plain {
  spend(
    datum: Option<BountyDatum>,
    redeemer: BountyRedeemer,
    _own_ref: OutputReference,
    tx: Transaction,
  ) {
    expect Some(BountyDatum { creator, deadline }) = datum
    and {
      list.has(tx.extra_signatories, creator),
      when redeemer is {
        Award { winner } -> {
          // The lock is the only input that comes from a script.
          expect [lock] = list.filter(tx.inputs, from_script)
          let payment = Output {
            address: winner,
            value: lock.output.value,
            datum: NoDatum,
            reference_script: None,
          }
          and {
            is_someone_else(winner, creator),
            list.has(tx.outputs, payment),
          }
        }
        Refund -> starts_after(tx.validity_range, deadline)
      },
    }
  }

  else(_) {
    fail
  }
}

fn from_script(input: Input) -> Bool {
  when input.output.address.payment_credential is {
    Script(_) -> True
    VerificationKey(_) -> False
  }
}

fn is_someone_else(winner: Address, creator: VerificationKeyHash) -> Bool {
  when winner.payment_credential is {
    VerificationKey(key) -> key != creator
    Script(_) -> False
  }
}

/// True when the whole validity range lies strictly after `time`.
fn starts_after(range: ValidityRange, time: Int) -> Bool {
  when range.lower_bound.bound_type is {
    Finite(start) -> start > time
    _ -> False
  }
}
