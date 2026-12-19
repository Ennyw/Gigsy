# Contributing to Gigsy

Thanks for helping. Gigsy is a Cardano bounty board with an on-chain escrow, and it runs on the Preprod
testnet, so you can try every change with free test ADA.

## Find something to work on

- Issues labelled [good first issue](https://github.com/Ennyw/Gigsy/labels/good%20first%20issue) are small and
  self-contained.
- Issues labelled [help wanted](https://github.com/Ennyw/Gigsy/labels/help%20wanted) are bigger.
- Not sure where to start, or have an idea? Ask in [Discussions](https://github.com/Ennyw/Gigsy/discussions).

Comment on an issue before starting so two people don't build the same thing.

## Set up

Follow [Run it locally](README.md#run-it-locally): Node 22 or newer, a free Supabase project, and a wallet
extension (Lace, Eternl or Vespr) switched to Preprod.

## Before you open a pull request

```bash
npm run typecheck
npm run test:escrow
npm run test:wallet-auth
cd bounty/bounty && aiken check && aiken build
```

- Keep pull requests small and about one thing.
- Changes to the escrow contract need matching tests in both `escrow.ak` and `scripts/test-escrow.mjs`. After
  changing it, copy `bounty/bounty/plutus.json` to `src/bounty-contract/plutus.json` and update
  `ESCROW_ADDRESSES` in `src/config/network.ts`. CI checks both.
- Never commit keys, seed phrases or a filled-in `.env.local`.

## Security

The escrow holds real value on mainnet. Please report security problems privately through
[a security advisory](https://github.com/Ennyw/Gigsy/security/advisories/new), not in a public issue. See
[SECURITY.md](SECURITY.md).

## Licence

Gigsy is MIT licensed. By opening a pull request you agree your contribution is licensed the same way.
