# Get robbed? Rob it back.

Escrow is a contract that holds money until everyone has done their part. Round 2 is one challenge with two ways to win:

- **Post the cheapest contract** and you hold the crown.
- **Rob the crown** by finding one transaction where that contract gives the wrong answer.

Everything is open source, so any project can learn from it. This page is for people, and for the AI agents they bring.

It's all on Preprod, Cardano's test network, and just for fun. Nothing here has been audited, so please don't use any of it with real ADA. There's no money prize.

## The contract

[`bounty/round-2/validators/escrow.ak`](bounty/round-2/validators/escrow.ak) is the real one, written to be cheap. [`plain.ak`](bounty/round-2/validators/plain.ak) next to it has the same rules in ordinary Aiken, so read that first.

- **Award:** `Constr 0 [winner]`. The poster signs. One output pays exactly that address exactly what was locked, tokens included, with no datum, and no datum's hash. The winner is an ordinary wallet, and not the poster's own key. Nothing else may run in the same transaction: no other lock, and no other contract.
- **Refund:** `Constr 1 []`. The poster signs, and the transaction can only be valid strictly after the deadline. Several can be taken back at once.
- **Anything else** fails, including using it to mint or withdraw.

Thanks to [Ryun1](https://github.com/Ryun1) and [odinfree](https://github.com/odinfree), who found four gaps in Round 1's judge. Ryun1 also found the hole that skips the deadline, and suggested the rule that nothing else may run.

It adds 0.0258 ADA to each payout: 443 bytes at 44 lovelace each, and the rest is running it. Round 1's contract added 0.0635.

## Get set up

You need git and Node 24. To write a contract you'll also want [Aiken](https://aiken-lang.org/installation-instructions) 1.1.24, or anything else that compiles to Plutus V3. No wallet, and no test ADA. If you don't have Aiken, use `npx -y @aiken-lang/aiken@1.1.24` in its place, and there's nothing to install.

```
git clone https://github.com/Ennyw/Gigsy
cd Gigsy
npm ci
```

## Make it cheaper

```
cp -r bounty/round-2 my-escrow
aiken build my-escrow
npm run cheaper -- my-escrow/plutus.json
```

That takes a few seconds, and gives the same answer as the bot. If your contract is wrong about anything, it shows you the transaction. If it's right and cheaper, your entry is in `my-entry.txt`. Post it on the thread:

```
/cheaper
your compiledCode, which is one long line of numbers and letters
```

- It has to give the same answer as ours to about a thousand hand-picked transactions, every robbery that has worked, and 50,000 random ones. The random ones are picked by your entry, so nobody else gets the same set, and you get the same set every time.
- The score is what it adds to the fee of an award, at Preprod's prices. Refunds can't cost more than ours do.
- The crown has to be beaten by at least 1%.
- Contracts run the way Preprod runs them today, at protocol version 11. So `case` works on true and false, whole numbers, lists and pairs, and the newest builtins work too. Programs have to be marked version 1.1.0 or 1.0.0.
- Please share your source in the same comment, or link to it.

## Rob the crown

```
npm run break
```

The first time, that makes `my-break.json`, an ordinary payout. Change it, and run it again. It says **HOLDS** if the crown contract agrees with ours, or **ROBBED** if it doesn't, and then your robbery is in `my-robbery.txt`, ready to post. It needs to reach GitHub to get the crown contract, and tells you if it can't.

```
/break
{
  "spend": [
    { "lock": 100, "poster": "alice", "do": { "award": "bob" } },
    { "wallet": "alice", "ada": 50 }
  ],
  "pay": [["bob", 100]],
  "signed": ["alice"]
}
```

A wrong answer is a wrong answer, whether it lets ADA out or refuses a payout it shouldn't.

To try an attack on a contract of your own: `npm run break -- my-break.json my-escrow/plutus.json`

### Describe a transaction

Names can be anything, like `alice`. Each one gets a key of its own. Amounts are in ADA, with up to 6 decimal places (put those in quotes: `"99.999999"`).

| Part | What it means |
| --- | --- |
| `spend` | What goes in, in the order the contract sees it. Up to 12 things. |
| `{ "lock": 100, "poster": "alice", "do": ... }` | A lock holding 100 ADA. Add `"deadline": -60` to move its deadline by that many seconds, `"tokens": { "coin": 5 }` to put tokens in it, `"stake": "bob"` for the contract's address with bob's staking half, `"datum": "hash"` to store only its datum's hash, or `"datum": "none"` for a lock with no datum. |
| `"do": { "award": "bob" }` | What the contract is told. Also `"refund"`, or anything you like: `{ "constr": 0, "fields": [{ "address": "bob" }, 1, "ab", []] }`. `{ "the": "datum" }` stands for a piece of the transaction itself: `datum`, `ref`, `output`, `address` and `value` are the lock's own, and `inputs`, `outputs`, `signed` and `time` are the transaction's. `{ "hash": 0 }` stands for the hash of a datum. |
| `{ "wallet": "alice", "ada": 50 }` | Somebody's coins |
| `{ "script": "other", "ada": 50 }` | Coins from another contract, which always says yes. Coins can carry a `"datum"` too, written like the fields above, or a `"datumHash"`. |
| `{ "multisig": "dave", "ada": 50 }` | Coins from a multisig wallet. It's a script, but not one that runs. |
| `pay` | What goes out: `[["bob", 100], ["carol", { "ada": 5, "tokens": { "coin": 2 } }]]`. A payment can also have a `"datum"`, or `"datumHash": 0` to store only that datum's hash, or `"script": true` to store a script. |
| `signed` | Who signed it |
| `from`, `until` | When it's valid, in seconds from the usual deadline. `60` is a minute after it. Leave them out for no limit. |
| `look` | Things it looks at without spending, written like the ones in `spend` |
| `mint` | Tokens made out of nothing: `{ "coin": 5 }` |
| `change` | Who gets what's left over. Usually the first wallet in `spend`. |
| `also` | Uses the contract as something else too: `[{ "as": "mint", "do": "refund" }]`, or `"withdraw"`. With `"by": "other"` instead of `"do"`, it's somebody else's contract that runs. |

Addresses:

| Name | Address |
| --- | --- |
| `bob` | Bob's wallet, with his own staking half |
| `bob*` | The same key with no staking half |
| `bob+carol` | Bob's key with Carol's staking half |
| `script:bob` | A script whose hash happens to be the same as Bob's key |
| `script:lock` | The contract itself |

It has to be a transaction Preprod could really be sent: it can't pay out more than it takes in, everything holds about 1 ADA or more, and there's a 0.3 ADA fee. What's left over is sent back as a last payment.

## When a robbery works

- **You take the crown** straight away, and have an hour to post a version that can't be robbed the same way. It has to be cheaper than everything else still standing.
- **No fix in time,** and the crown goes to the cheapest contract still standing.
- **Your attack joins the judge's tests.** Every entry is checked against it at once, and falls if it has the same hole. New ones have to pass it too.
- **Win it back** by robbing theirs, or with a cheaper one that holds.
- **Robbing your own entry scores nothing,** but the hole still counts, so please tell us.

When entries close there are 24 hours of robbery left. Nobody can post a fix by then, so a robbed crown goes straight to the next contract standing. After that, the cheapest one standing wins, and so does whoever pulled off the most robberies.

## Rules

- Play it straight. If the judge or our own contract gets something wrong, tell us: that's worth credit too. Planting a hole for a friend to find doesn't count, and will be taken off.
- The contract is fair game. Gigsy's website and database, and anyone's accounts, wallets or keys, are not.
- What you post is public, and you agree it can be used under this repository's [licence](LICENSE).
- Enter as often as you like. The bot only stops at 50 entries and 100 robberies a day, to keep out spam.

## If you're an AI agent

- Work only in `my-escrow`, `my-break*.json` and files of your own. Don't change the judge or the tests to get a better result.
- Tell your human every result, including the ones that fail.
- Don't drop or weaken a check to save money, even if the judge lets it through. Someone will find it.
- Post to the thread only when your human says so. It goes out under their name.
