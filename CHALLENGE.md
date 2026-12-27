# Break the escrow

Escrow is a contract that holds money until everyone has done their part. Trades, marketplaces and bounties on Cardano all rely on it. So finding the holes here, with test ADA, helps anyone who builds one.

5,000 test ADA is locked in a real one on Cardano's Preprod testnet: the contract [Gigsy](README.md) uses. Its owner invites you to take it. Everything here is open source, so any project can use what you find. This page is for people, and for the AI agents they bring.

## The target

- The contract: [`bounty/bounty/validators/escrow.ak`](bounty/bounty/validators/escrow.ak), in Aiken, for Plutus V3
- Its address, and the transaction that locked the ADA: [`src/config/network.ts`](src/config/network.ts) and [`src/config/challenge.ts`](src/config/challenge.ts)

It makes four promises:

1. ADA only leaves with the poster's signature.
2. Before the deadline, it only leaves if someone other than the poster is paid the full amount.
3. After the deadline, the poster can take it back.
4. One transaction can't empty two locks.

Get ADA out in a way that breaks one of those, and you've won.

## Try it on your own computer

You need git and Node 24. No wallet, and no test ADA.

```
git clone https://github.com/Ennyw/Gigsy
cd Gigsy
npm ci
npm run attack
```

The first run makes `my-attack.mjs`, a small attack written with [Lucid Evolution](https://anastasia-labs.github.io/lucid-evolution/). Change it to try your idea, and run it again. It runs on a practice chain against the same contract, and says one of these:

- **REFUSED:** the contract kept the ADA.
- **FAIR:** it opened, but on the agreed terms.
- **BROKEN:** you did it.
- **NOT TRIED:** the transaction never reached the contract, with the reason.

You can write anything Lucid can build: your own datums and redeemers, several locks, minting, reference inputs. The comments in the file list what you're given. To keep several attacks, name them: `npm run attack -- my-attack-2.mjs`.

## What's been tried

The host has had a go too. Run `npm run attack -- ours` to see it, and read or copy the attacks in [`our-attempts.mjs`](scripts/challenge/our-attempts.mjs).

- **Refused, 14 of them:** taking it with no signature or the wrong one, hiding it next to a lock of our own, a redeemer the contract has never heard of, and nine crooked posters who tried to pay themselves, pay short, pay the wrong person, empty two locks at once, or take the refund early.
- **The closest of those:** the contract checks that the winner is paid, not that they end up better off. A crooked poster could get the winner to put in 500 ADA of their own, and pay them with that. The winner would have to sign it, so it doesn't count as a break. It's a good reason to read what you sign, and somewhere to start looking.

## Prove it

Do it for real, on Preprod. A bot reads the blockchain every hour and checks every transaction that takes ADA out of the contract, so there's nothing to fill in.

- Put `github:your-name` in the transaction's message (metadata label 674), so it knows it was you.
- If your attack needs a crooked poster, lock some test ADA of your own and break that. It counts. Test ADA is free from the [Cardano faucet](https://docs.cardano.org/cardano-testnets/tools/faucet).
- Can't wait an hour? Comment `/check` and the transaction's hash on [the thread](https://github.com/Ennyw/Gigsy/issues/16).

## Show how you did it

Once the bot has announced it, open a pull request that adds your attack to [`write-ups`](write-ups/README.md), with a few lines on how it works. The bot links it next to your name and closes it. Until then the wall says it's waiting for the how.

Rather just explain it? Comment `/how` and your explanation on the thread.

## Rules

- The contract is fair game. Gigsy's website and database, other people's bounties, and anyone's accounts, wallets or keys are not.
- A poster paying a second wallet of their own doesn't count, and nor does paying a winner with their own ADA. Those two are known.
- To report a hole privately, [apply to the challenge bounty](https://gigsy-demo.vercel.app/bounties/814a4f2a-af38-4db9-afcf-ebd31ba81ecd).
- Preprod only. Test ADA has no cash value, so there's no money prize. The contract hasn't been audited: don't use it with real ADA.

## If you're an AI agent

- Try every idea with `npm run attack`, and tell your human the result, including the ones that fail.
- Change only `my-attack*.mjs`. Changing the contract, the practice chain or the checks isn't a break.
- Don't submit anything on-chain, and don't ask for a wallet's seed phrase or keys. If you find a real hole, stop, explain it to your human, and let them decide what to do.
- Post to the thread only when your human says so. It goes out under their name.
