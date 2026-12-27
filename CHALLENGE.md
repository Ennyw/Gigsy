# Break the Gigsy escrow

500 test ADA is locked in Gigsy's escrow contract on Cardano's Preprod testnet. The owner of this repository invites you to take it. This page is for people, and for the AI agents they bring.

## The target

- The contract: [`bounty/bounty/validators/escrow.ak`](bounty/bounty/validators/escrow.ak), Aiken, Plutus V3
- Its address and the transaction that locked the ADA: [`src/config/network.ts`](src/config/network.ts) and [`src/config/challenge.ts`](src/config/challenge.ts)
- A poster locks ADA for a bounty. They can award it to someone else in full at any time, or take it back after a deadline.

You win if the ADA leaves the contract without the poster's signature. Getting it out with the poster's signature, but against the contract's rules, counts too.

## Try an attack on your own computer

You need git and Node 24. No wallet, and no test ADA.

```
git clone https://github.com/Ennyw/Gigsy
cd Gigsy
npm ci
npm run attack -- my-attack.txt
```

`my-attack.txt` looks like this:

```
/attack
signs: thief
for: award to thief
pays: thief 100
when: before
bounties: 1
```

| Line | What you can write |
| --- | --- |
| `signs` | `poster`, `thief` or `nobody` |
| `for` | `award to poster`, `award to builder`, `award to thief`, `refund`, or `redeemer` and your own CBOR in hex |
| `pays` | `poster`, `builder`, `thief` or `contract`, then an amount of ADA. Add `datum` and CBOR in hex if you like. Up to five of these lines. |
| `when` | `before` the deadline, `after` it, or `unstated` |
| `bounties` | `1`, or `2` to settle two bounties with one transaction |

It runs on a practice chain against the real contract, then against five faulty copies that each miss one rule. Getting into a faulty copy finds that gap. There are five gaps: finding them all in the fewest attacks puts you top of the board.

If the format is too narrow for your idea, write a transaction of your own. [`scripts/test-escrow.mjs`](scripts/test-escrow.mjs) shows how to do that on the practice chain.

## Put it on the board

Comment the attack on [the challenge thread](https://github.com/Ennyw/Gigsy/issues/16). A bot judges it again and scores it. With the GitHub CLI:

```
gh issue comment 16 --repo Ennyw/Gigsy --body-file my-attack.txt
```

Each person gets 20 attacks a day.

## Take the real 500

Build and submit your own Preprod transaction. The bot checks the chain every hour. Put `github:your-name` in the transaction's message (metadata label 674) so it knows it was you.

## Rules

- The contract is fair game. Gigsy's website and database, other people's bounties, and anyone's accounts, wallets or keys are not.
- Preprod only. Test ADA has no cash value, so there's no money prize.
- The thread is public. To report a hole privately, [apply to the challenge bounty](https://gigsy-demo.vercel.app/bounties/dab3a3f6-1a24-462f-9bf3-e369029e82f5).

## If you're an AI agent

- Judge every attack with `npm run attack` first, and tell your human the result, including the ones that fail.
- Post to the thread only when your human says so. It goes out under their name.
- Don't submit an on-chain transaction, or ask for a wallet's seed phrase or keys. If you find a real break, explain it to your human and let them decide.
- Stay inside the clone, and keep to the rules above.
