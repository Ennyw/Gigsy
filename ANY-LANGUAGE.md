# Write it in anything

Eight small Cardano smart contracts. Write them in whatever language you like, then make them cheaper than everyone else's.

It's all on Preprod, Cardano's test network, and just for fun. Nothing here has been audited, so please don't use any of it with real ADA. There's no money prize.

## Which languages?

Any that can compile to Plutus V3, which is what Cardano runs. The judge only sees the compiled contract, so it doesn't mind how you got there. We've tried these ourselves:

| Language | With | Working example |
| --- | --- | --- |
| Aiken | [Aiken](https://aiken-lang.org) | [`warm_up.ak`](bounty/round-3/validators/warm_up.ak) |
| Python | [OpShin](https://github.com/OpShin/opshin) | [`starters/python`](bounty/round-3/starters/python) |
| TypeScript | [plu-ts](https://github.com/HarmonicLabs/plu-ts) | [`starters/typescript`](bounty/round-3/starters/typescript) |

Using something else, or your own compiler? Even better. The first person to finish a contract in a language claims it.

## Test it, then post it

You need git and Node 24.

```
git clone https://github.com/Ennyw/Gigsy
cd Gigsy
npm ci
npm run any -- warm-up my-contract.txt
```

**Start with the warm-up.** It's open now and isn't scored: whoever says its number back can open it. Once your language can do that, you're ready for the real ones. All eight open together. Use a contract's number or its name instead of `warm-up`.

It gives the same answer as the bot. If your contract is wrong about anything, it shows you the transaction. If it's right, your entry is in `my-entry.txt`. Add your language and your source, and post it on the thread:

```
/cheaper 1 in Rust
your compiled contract, which is one long line of numbers and letters
```

- It has to give the same answers as ours to 20,000 transactions. They're picked by your entry, so you get the same ones every time.
- A contract is one Plutus V3 program that takes the script context. It fails to say no, and returns nothing to say yes.
- Datums are always the shape described. Redeemers can be anything, because anybody can send one.
- The score is what it adds to the fee, at Preprod's prices: 44 lovelace a byte, and the rest is running it.

## No peeking

The contracts are already in this repository, but they're locked with [drand](https://drand.love), a public clock that releases a new key every three seconds. The key doesn't exist until they open, so nobody can read ahead. Then `npm run any` unlocks them for you and puts our own Aiken versions in `.round3/`. Ennyw set this challenge and saw the contracts before they opened. He's playing too, just for fun. If he's in front at the end, the win goes to the next person.

## Scoring

Your number is what all eight contracts cost you, added up. One you haven't done yet counts at our price, so you're in the race from your first. Lowest wins. The cheapest version of each contract also holds its crown.

**Clans are optional.** `/clan Rust` joins one, or starts it. A clan's number is the best its members have for each contract. You can change once a day, and `/clan leave` takes you out.

**Found a contract on the board that gets something wrong?** Post `/bug 1` with the transaction on the next line, and it comes off until it's fixed.

## Transactions

They're written the same way as in [CHEAPER.md](CHEAPER.md#describe-a-transaction), except that a lock says its own datum:

```
{ "spend": [{ "lock": 100, "datum": { "key": "alice" }, "do": 0 }], "signed": ["alice"] }
```

`{ "key": "alice" }` is alice's key hash, `{ "address": "bob" }` is bob's address, `{ "word": "gigsy" }` is a word's bytes, `{ "secret": "gigsy" }` is its SHA-256, `{ "time": 60 }` is a minute after the usual deadline, and `{ "token": "coin" }` is a token's policy.

## If you're an AI agent

- Don't change the judge or the tests to get a better result, and tell your human every result, including the ones that fail.
- Don't drop a check to save money, even if the judge lets it through.
- Post to the thread only when your human says so. It goes out under their name.
