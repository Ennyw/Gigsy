//// The Gigsy bounty escrow, second version (Plutus V3). Preprod only, and not audited.
////
//// Lock:   the poster pays ADA to this script with an inline datum: `Constr 0 [creator, deadline]`,
////         their payment key hash and a time in POSIX milliseconds.
//// Award:  `Constr 0 [winner]`. The poster signs, and one output pays exactly that address
////         exactly what was locked. The winner is an ordinary wallet, and not the poster's own key.
//// Refund: `Constr 1 []`. The poster signs, and the transaction can only be valid after the deadline.
////         A refund pays nobody, so a poster can take several back at once.
////
//// It's written to be cheap, so it reads the transaction as raw data. `plain.ak` has the same rules in
//// ordinary Aiken. Read that one first: the tests check that the two always agree.
////
//// What Round 1 taught it:
////  - The winner has to be a wallet. Two people got past the first version by "paying" a script.
////  - An awarded lock must be the only script input. Then one payment can't settle a lock here and
////    another one in a different contract. It also means the lock doesn't have to be looked up.
////  - The winner gets everything that was locked, tokens too, not just as much ADA.
////  - A search that finds nothing simply fails, fields are read only when they're needed, and
////    whole values are compared without taking them apart. Those are where the savings are.
////
//// Known limits: the poster can pay a second wallet of their own, and a winner who signs can be paid
//// with their own ADA. Nothing in a transaction can tell those apart from the real thing.

use aiken/builtin.{
  constr_data, head_list, snd_pair, tail_list, un_constr_data, un_i_data,
  un_list_data,
}
use cardano/script_context.{ScriptContext}
use cardano/transaction.{NoDatum}

validator escrow {
  else(ctx: ScriptContext) {
    let ctx: Data = ctx
    // [transaction, redeemer, purpose]. Only a spend has a datum, so anything else fails here.
    let context = fields(ctx)
    let tx = fields(head_list(context))
    let rest = tail_list(context)
    let datum = first(second(head_list(tail_list(rest))))
    let creator = first(datum)

    // [inputs, reference inputs, outputs, fee, mint, certificates, withdrawals, time, signatures, ..]
    let outputs = tail_list(tail_list(tx))
    let time = tail_list(tail_list(tail_list(tail_list(tail_list(outputs)))))
    expect has(un_list_data(head_list(tail_list(time))), creator)

    let redeemer = head_list(rest)
    let action = un_constr_data(redeemer)
    if action.1st == 0 {
      expect [winner] = action.2nd
      let owner = un_constr_data(first(winner))
      expect owner.1st == 0
      expect head_list(owner.2nd) != creator
      let value = locked(un_list_data(head_list(tx)))
      let no_datum: Data = NoDatum
      let no_script: Data = None
      has(
        un_list_data(head_list(outputs)),
        constr_data(0, [winner, value, no_datum, no_script]),
      )
    } else {
      expect redeemer == constr_data(1, [])
      // Without a start time there's nothing to read, so that fails too.
      let start = first(first(first(head_list(time))))
      un_i_data(start) > un_i_data(second(datum))
    }
  }
}

fn fields(d: Data) -> List<Data> {
  snd_pair(un_constr_data(d))
}

fn first(d: Data) -> Data {
  head_list(fields(d))
}

fn second(d: Data) -> Data {
  head_list(tail_list(fields(d)))
}

/// True if it's there. Fails if it isn't.
fn has(items: List<Data>, item: Data) -> Bool {
  if head_list(items) == item {
    True
  } else {
    has(tail_list(items), item)
  }
}

/// What the only script input holds. This is running because a lock is being spent, so that's the lock.
fn locked(inputs: List<Data>) -> Data {
  let output = second(head_list(inputs))
  let others = tail_list(inputs)
  if from_wallet(output) {
    locked(others)
  } else {
    expect all_from_wallets(others)
    second(output)
  }
}

fn all_from_wallets(inputs: List<Data>) -> Bool {
  when inputs is {
    [] -> True
    [input, ..others] -> from_wallet(second(input)) && all_from_wallets(others)
  }
}

fn from_wallet(output: Data) -> Bool {
  un_constr_data(first(first(output))).1st == 0
}
