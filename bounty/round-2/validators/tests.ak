//// What the contract does and doesn't do. scripts/test-round2.mjs tries tens of thousands more.

use aiken/collection/list
use aiken/interval
use cardano/address.{Address, Script, VerificationKey}
use cardano/assets
use cardano/script_context.{ScriptContext, Spending}
use cardano/transaction.{
  Input, Mint, NoDatum, Output, OutputReference, Spend, Transaction,
}
use escrow
use plain.{Award, BountyDatum, BountyRedeemer, Refund}

const poster = #"22222222222222222222222222222222222222222222222222222222"

const winner = #"33333333333333333333333333333333333333333333333333333333"

const contract = #"11111111111111111111111111111111111111111111111111111111"

const deadline = 1_800_000_000_000

fn wallet(key) -> Address {
  Address { payment_credential: VerificationKey(key), stake_credential: None }
}

fn script(hash) -> Address {
  Address { payment_credential: Script(hash), stake_credential: None }
}

fn holding(address, lovelace) -> Output {
  Output {
    address,
    value: assets.from_lovelace(lovelace),
    datum: NoDatum,
    reference_script: None,
  }
}

fn ref(index) -> OutputReference {
  OutputReference {
    transaction_id: #"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    output_index: index,
  }
}

fn spending(outputs: List<Output>) -> List<Input> {
  list.indexed_map(
    outputs,
    fn(i, output) { Input { output_reference: ref(i), output } },
  )
}

/// Every lock the transaction spends has a redeemer. What's in it doesn't matter here.
fn running(locks: List<Int>) {
  let any: Data = 0
  list.map(locks, fn(index) { Pair(Spend(ref(index)), any) })
}

/// An ordinary payout: the poster pays the fee from their own wallet.
fn payout() -> Transaction {
  Transaction {
    ..transaction.placeholder,
    inputs: spending(
      [holding(wallet(poster), 5), holding(script(contract), 100)],
    ),
    outputs: [holding(wallet(winner), 100), holding(wallet(poster), 4)],
    extra_signatories: [poster],
    redeemers: running([1]),
  }
}

fn taken_back(from) -> Transaction {
  Transaction {
    ..payout(),
    outputs: [holding(wallet(poster), 104)],
    validity_range: interval.after(from),
  }
}

fn opens(redeemer: BountyRedeemer, tx: Transaction) -> Bool {
  let datum: Data = BountyDatum { creator: poster, deadline }
  escrow.escrow.else(
    ScriptContext {
      transaction: tx,
      redeemer,
      info: Spending { output: ref(1), datum: Some(datum) },
    },
  )
}

test pays_the_winner() {
  opens(Award(wallet(winner)), payout())
}

test needs_the_poster() fail {
  opens(
    Award(wallet(winner)),
    Transaction { ..payout(), extra_signatories: [winner] },
  )
}

test pays_exactly_what_was_locked() fail {
  let tx = Transaction { ..payout(), outputs: [holding(wallet(winner), 99)] }
  opens(Award(wallet(winner)), tx)
}

test never_pays_the_poster() fail {
  let tx = Transaction { ..payout(), outputs: [holding(wallet(poster), 100)] }
  opens(Award(wallet(poster)), tx)
}

/// How Round 1's contract was broken.
test never_pays_a_script() fail {
  let tx = Transaction { ..payout(), outputs: [holding(script(poster), 100)] }
  opens(Award(script(poster)), tx)
}

test never_pays_itself() fail {
  let tx = Transaction { ..payout(), outputs: [holding(script(contract), 100)] }
  opens(Award(script(contract)), tx)
}

test one_payment_settles_one_lock() fail {
  let tx = Transaction {
    ..payout(),
    inputs: spending(
      [
        holding(wallet(poster), 5),
        holding(script(contract), 100),
        holding(script(contract), 100),
      ],
    ),
    redeemers: running([1, 2]),
  }
  opens(Award(wallet(winner)), tx)
}

/// The other contract might be happy with the very same payment.
test one_payment_settles_one_contract() fail {
  let tx = Transaction {
    ..payout(),
    inputs: spending(
      [
        holding(wallet(poster), 5),
        holding(script(contract), 100),
        holding(script(winner), 100),
      ],
    ),
    redeemers: running([1, 2]),
  }
  opens(Award(wallet(winner)), tx)
}

test pays_out_tokens_too() fail {
  let locked = assets.add(assets.from_lovelace(100), contract, "token", 5)
  let tx = Transaction {
    ..payout(),
    inputs: spending(
      [
        holding(wallet(poster), 5),
        Output { ..holding(script(contract), 100), value: locked },
      ],
    ),
  }
  opens(Award(wallet(winner)), tx)
}

test refund_after_the_deadline() {
  opens(Refund, taken_back(deadline + 1))
}

test no_refund_at_the_deadline() fail {
  opens(Refund, taken_back(deadline))
}

test no_refund_without_a_start_time() fail {
  opens(
    Refund,
    Transaction {
      ..taken_back(deadline + 1),
      validity_range: interval.everything,
    },
  )
}

test no_refund_without_the_poster() fail {
  opens(
    Refund,
    Transaction { ..taken_back(deadline + 1), extra_signatories: [winner] },
  )
}

/// A contract doesn't have to spend anything to run.
test nothing_else_can_run() fail {
  let any: Data = 0
  let tx = Transaction {
    ..payout(),
    redeemers: [Pair(Spend(ref(1)), any), Pair(Mint(winner), any)],
  }
  opens(Award(wallet(winner)), tx)
}
