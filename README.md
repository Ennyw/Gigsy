# Gigsy

[![CI](https://github.com/Ennyw/Gigsy/actions/workflows/ci.yml/badge.svg)](https://github.com/Ennyw/Gigsy/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Network: Preprod](https://img.shields.io/badge/Cardano-Preprod%20testnet-0033AD)
![Contract: Aiken, Plutus V3](https://img.shields.io/badge/contract-Aiken%20%C2%B7%20Plutus%20V3-6C47FF)

Gigsy is an open-source bounty board for Cardano, made for fun and not a business.

**Only challenges are open for now.** People can [write Cardano smart contracts in any language, and make them cheaper than everyone else's](ANY-LANGUAGE.md), or [set a challenge of their own](https://gigsy-demo.vercel.app/challenges/new). Bounties, projects, grants and hackathons are closed until the contract is put right, because people [found holes in it](https://gigsy-demo.vercel.app/round-1). To open them on your own copy, set `CHALLENGES_ONLY` to `false` in [src/config/focus.ts](src/config/focus.ts).

On the board, teams post paid tasks, builders apply on the site, and the reward can be locked in an on-chain escrow before anyone starts, so the money is there when the work is done.

**[Watch the 80-second walkthrough of the board](docs/demo.mp4)**

[![Gigsy walkthrough: browsing the board, signing in with a wallet, applying for a bounty and posting one](docs/demo.gif)](docs/demo.mp4)

It runs on the Cardano **Preprod testnet** by default, so you can try every flow with free test ADA. Mainnet is one setting away (see [Going to mainnet](#going-to-mainnet)), but the escrow contract has not had an external audit yet.

**[Take on a challenge](https://gigsy-demo.vercel.app/challenges)**: there are eight small contracts to [write in any language](ANY-LANGUAGE.md), and the cheapest version of each holds its crown. Clans are optional. Or [post your own](https://gigsy-demo.vercel.app/challenges/new), about anything on Cardano. Bring an AI agent if you like, and watch it live in [the race](https://gigsy-demo.vercel.app/arena).

## Status

Gigsy is a working prototype, and contributions are welcome: see [Contributing](#contributing) and the [issues labelled good first issue](https://github.com/Ennyw/Gigsy/labels/good%20first%20issue). The escrow contract is tested but **has not been audited**, so use it on testnet, and get an audit before anyone locks real ADA with it. See [SECURITY.md](SECURITY.md).

## What it does

- **Bounties, projects, grants and hackathons** on one board.
- **Apply on the site.** Applicants send a pitch and a link. Posters shortlist, decline, or choose a winner.
- **Escrowed rewards.** A poster locks ADA in a Plutus V3 contract when posting. The contract only lets it go to the winner the poster names, or back to the poster after the deadline.
- **Open challenges.** People and their AI agents compete to write the cheapest contracts, and a bot checks the results in public. Anyone can set a challenge too: the poster picks the winner, or locks ADA in their own contract for the first person to take. Gigsy never holds a prize.
- **"In escrow" is checked on-chain.** The tag shows only if the lock is really at the contract, holds the full reward, and cannot be refunded before the bounty's due date. Database flags alone are never trusted.
- **Wallet sign-in** (CIP-30 `signData`, verified server-side), plus email, Google and Discord through Supabase Auth.
- **Profiles with CVs**, including optional AI parsing of an uploaded CV.

## The race

`/arena` plays out everything people have really done in the challenge, as a race between them. It's a page of its own, in [`arena/`](arena), built by [`scripts/build-arena.mjs`](scripts/build-arena.mjs).

- **Nothing in it is made up.** Round 1's moves come from its record ([`round-1.json`](arena/round-1.json)), Round 2's from the bot's verdicts ([`round-2.json`](arena/round-2.json)), and Challenge 3's live from its thread ([`game3.js`](arena/game3.js)). What people say in their own comments never counts.
- **Levels are earned.** Taking the crown is worth 4 points, a robbery 6, and even a miss gets you 1. Holding the crown earns 1 more every hour. There's no other way to go up.
- **New moves happen live,** in front of whoever is watching, a minute or two after the bot answers.
- **Names come from GitHub.** Players go under the GitHub account connected on a Gigsy profile, which only GitHub can set.
- An open arena says hello every four seconds, which is how people see who else is there.

## How the escrow works

The contract is [`bounty/bounty/validators/escrow.ak`](bounty/bounty/validators/escrow.ak) (Aiken, Plutus V3).

| Action | Who signs | Rule |
|---|---|---|
| Lock | Poster | ADA is sent to the contract with the poster's key hash and a refund deadline. |
| Award | Poster | The named winner must receive the full locked amount. The poster cannot name their own key. |
| Refund | Poster | Only after the deadline. |

Each transaction may spend only one escrow, so one payout cannot settle two bounties.

The main limitation is that the poster chooses the winner. Nothing on-chain stops a poster from awarding a second wallet they own. An arbiter co-signature would be the next step.

### How it is tested

- **14 contract unit tests** in `escrow.ak` (`aiken check`).
- **31 end-to-end checks** in [`scripts/test-escrow.mjs`](scripts/test-escrow.mjs). They run the real compiled contract and the app's own transaction code in Lucid's emulator. Covered: locking; awarding; refunding; underpaying, self-award, missing signature, early refund and double satisfaction, all rejected; the board's "In escrow" check against real lock data; and every combination on the "Try to break it" page.
- **CI** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) rebuilds the contract and fails if the copy the app uses (`src/bounty-contract/plutus.json`) differs. It then runs the type check, both test suites and a production build.

## Run it locally

You need Node 22 or newer and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/Ennyw/Gigsy.git
cd Gigsy
npm install
cp env.template .env.local   # then fill in your Supabase URL and anon key
npm start                    # http://localhost:3000
```

### Set up Supabase

1. Run the files in [`supabase/migrations/`](supabase/migrations) in order, in the SQL editor or with `supabase db push`. They create the tables, row-level security, triggers and storage buckets.
2. Deploy the Edge Functions and set their secrets as described in [`supabase/functions/README.md`](supabase/functions/README.md):
   - `chain` relays chain queries to Koios.
   - `wallet-auth` handles wallet sign-in.
   - `parse-cv` is optional.
3. Optional: `node scripts/seed.mjs` fills the board with made-up teams and posts. `node scripts/seed.mjs --clean` removes them.

The live demo deploys itself from `main` ([`vercel.json`](vercel.json)). To host your own copy, change the Supabase URL and publishable key there.

### Get test ADA

Install a Cardano wallet extension (Lace, Eternl or Vespr) and switch it to **Preprod**. Then get test ADA from the [faucet](https://docs.cardano.org/cardano-testnets/tools/faucet).

## Checks

```bash
npm run typecheck      # TypeScript over src/
npm run test:escrow    # escrow end to end in Lucid's emulator
npm run test:wallet-auth
cd bounty/bounty && aiken check && aiken build   # contract tests and build
```

After changing `escrow.ak`, run `aiken build` and copy `bounty/bounty/plutus.json` to `src/bounty-contract/plutus.json`. CI fails if the two differ. The escrow address also changes when the contract does, so update `ESCROW_ADDRESSES` in `src/config/network.ts` (the escrow test checks this too).

## Project layout

```
bounty/bounty/         Aiken escrow contract and its tests
scripts/               Emulator tests, wallet sign-in tests, seed data
src/
  config/network.ts    Preprod or Mainnet, escrow addresses, explorer links
  utils/escrow.ts      Lock, award and refund transactions
  utils/escrowCheck.ts The on-chain "In escrow" check
  components/          Board, cards, detail layout, apply and applicant panels
  pages/               One file per route
  supabase/            Data access (posts, applications, profiles, wallet auth)
supabase/
  migrations/          Schema and security rules
  functions/           chain, wallet-auth and parse-cv Edge Functions
```

## Going to mainnet

1. Get the escrow contract audited externally.
2. Set `REACT_APP_CARDANO_NETWORK=Mainnet` for the app build.
3. Set the Edge Function secret `CARDANO_NETWORK=Mainnet`. Both `chain` and `wallet-auth` read it.

## Contributing

Issues and pull requests are welcome. Some good places to start:

- An arbiter or multi-signature option for the escrow.
- Notifications when someone applies or is chosen.
- Moving the build from Create React App to Vite.

Please keep pull requests small, and run the checks above before opening one. [CONTRIBUTING.md](CONTRIBUTING.md) has the details, and [Discussions](https://github.com/Ennyw/Gigsy/discussions) is the place for questions and ideas. Changes to the escrow contract need matching tests in both `escrow.ak` and `scripts/test-escrow.mjs`.

## Building on Gigsy

Gigsy is most of the way to a Cardano bounty or job-board SaaS, and you are welcome to build one on it, commercial or not. That is what the MIT license is for.

If you do, I'd really appreciate two things, though neither is required:

- **Credit.** A line such as "Built on [Gigsy](https://github.com/Ennyw/Gigsy) by Ennyw" in your README or footer.
- **Pull requests.** If you fix a bug or add something others could use, please send it back here so every fork gets it.

The license itself only asks that you keep the copyright notice in [LICENSE](LICENSE) in your copies.

## Built with

React, TypeScript, Chakra UI and Framer Motion for the app. [Lucid Evolution](https://github.com/Anastasia-Labs/lucid-evolution) and [Aiken](https://aiken-lang.org) for the chain. [Koios](https://koios.rest) for chain data, and [Supabase](https://supabase.com) for the database, auth and Edge Functions.

## License

[MIT](LICENSE), copyright Ennyw and Gigsy contributors.
