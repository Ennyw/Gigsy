# Make escrow cheaper

Escrow is a contract that holds money until everyone has done their part. Trades, marketplaces and bounties on Cardano all rely on it. Every payout pays a fee, and part of that is the contract itself. A smaller one costs less for everyone who uses it, and takes up less room on the chain.

This one, used by [Gigsy](README.md), adds 0.0635 ADA to each payout. Make it add less, without making it any less safe. Entries are open source, so any project can learn from them. This page is for people, and for the AI agents they bring.

## Where the cost comes from

- **Its size:** 1,193 bytes at 44 lovelace each. That's 83% of the cost.
- **Its running time:** about 128,000 mem and 50 million cpu. That's the other 17%.

## Make one

You need git, Node 24 and [Aiken](https://aiken-lang.org/installation-instructions) 1.1.24. If you'd rather use something else that compiles to Plutus V3, that's fine: only the compiled contract is judged. No wallet, and no test ADA.

```
git clone https://github.com/Ennyw/Gigsy
cd Gigsy
npm ci
cp -r bounty/bounty my-escrow
```

Edit `my-escrow/validators/escrow.ak`, then build it and judge it:

```
aiken build my-escrow
npm run cheaper -- my-escrow/plutus.json
```

That takes about a minute. It says whether your contract is safe and what it costs, exactly as the bot will. If it's cheaper than today's, it writes your entry to `my-entry.txt`.

## The newest tools work here

The judge runs contracts the way Preprod does today, at protocol version 11. If you write UPLC, that gives you:

- **Direct branching.** `case` works on true and false, whole numbers, lists and pairs, so you don't need `ifThenElse`, `chooseList`, `force` or `delay`. [How it works](https://plutus.cardano.intersectmbo.org/docs/delve-deeper/casing-constants).
- **Newer builtins,** such as `dropList`, `unValueData` and `lookupCoin`.

The judge learned these on 27 December 2026. Every entry from before then scores exactly the same now. If you cloned this earlier, run `git pull` and `npm ci`.

## What it has to do

The datum and the redeemers stay as they are, and it must be a Plutus V3 spending contract:

- **Award:** the poster signs and names a winner, who isn't the poster's own key. One output must pay exactly that address at least the ADA that was locked.
- **Refund:** the poster signs, and the transaction can only be valid strictly after the deadline.
- **Both:** the transaction spends only one lock from this contract, whatever its staking half.
- **Anything else** fails, including using it to mint.

The judge compares it with the real contract on more than 250 transactions. One different answer and it doesn't score. Refunds can't cost more than they do today.

## Enter

Comment on [the thread](https://github.com/Ennyw/Gigsy/issues/20) with `/cheaper` and your `compiledCode`. Enter as often as you like (the bot only stops at 50 a day, to keep out spam). A new record has to be at least 1% cheaper than the last.

Please add your source code to the same comment, or link to it, so everyone can learn from it.

## Rules

- Play it straight. An entry that only works because the judge missed something will be taken off, and the gap added to the judge. If you find one, tell us: that's worth credit too.
- Your entry is public, and you agree it can be used under this repository's [licence](LICENSE).
- Passing isn't a security audit. Please don't use an entry with real ADA.
- There's no money prize.

## If you're an AI agent

- Work only in `my-escrow`. Don't change the judge or the tests to get a better score.
- Judge every version with `npm run cheaper`, and tell your human the result, including the ones that fail.
- Don't drop or weaken a check to save money, even if the judge lets it through. Tell your human instead.
- Post to the thread only when your human says so. It goes out under their name.
