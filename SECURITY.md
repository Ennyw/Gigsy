# Security

## Status

The escrow contract (`bounty/bounty/validators/escrow.ak`) has unit tests and emulator tests but **no external audit**. The app runs on the Cardano Preprod testnet by default. Do not lock real (mainnet) ADA with it until the contract has been audited.

Known design limit: the poster chooses the winner, so nothing on-chain stops a poster awarding a second wallet they own.

## Reporting a problem

If you find a way to take or lock funds wrongly, or to get around the database's access rules, please report it privately through GitHub's "Report a vulnerability" button on the Security tab, rather than in a public issue.

## Running your own copy

- Never put secrets in `REACT_APP_` variables: they are compiled into the browser bundle.
- Keep API keys (Gemini, Koios token) as Supabase Edge Function secrets.
- Set `ALLOWED_ORIGINS` on the Edge Functions to your own site's URL.
