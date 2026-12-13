# Gigsy Edge Functions

Server-side code that holds secrets the browser must never see.

| Function | JWT check | What it does |
|---|---|---|
| `chain` | no | Relays an allowlist of read-only Koios endpoints (plus `submittx`) for the browser, since Koios no longer allows browser calls. |
| `parse-cv` | yes | Sends CV text to Gemini and returns structured profile data. |
| `wallet-auth` | no (checks the session itself for `link`) | Verifies a CIP-30 `signData` challenge, then signs the user in or links the wallet. Needs migration `20261213010000_wallet_auth.sql`. |

## Secrets

Set these in the dashboard (Edge Functions → Secrets) or with the CLI:

```
supabase secrets set GEMINI_API_KEY=... ALLOWED_ORIGINS=http://localhost:3000
```

- `GEMINI_API_KEY`: from https://aistudio.google.com/apikey
- `GEMINI_MODEL` (optional): defaults to `gemini-2.5-flash`
- `WALLET_EMAIL_DOMAIN` (optional): domain for wallet users' placeholder emails
  (default `wallet.gigsy.invalid`; no mail is ever sent to them).
- `CARDANO_NETWORK` (optional): `Preprod` (default) or `Mainnet`. Read by `chain`
  and `wallet-auth`; must match the app's `REACT_APP_CARDANO_NETWORK`.
- `KOIOS_API_TOKEN` (optional): a free koios.rest token for higher rate limits.
- `ALLOWED_ORIGINS`: comma-separated origins allowed by CORS. Add the
  production URL when the site is deployed.

## Deploy

```
supabase functions deploy chain --no-verify-jwt
supabase functions deploy parse-cv
supabase functions deploy wallet-auth --no-verify-jwt
```

`supabase/config.toml` records the same `verify_jwt` settings.

## Tests

`npm run test:wallet-auth` runs the CIP-8 signature checks in
`_shared/cip8.ts` against signatures made by Lucid Evolution's own `signData`.

## Chain data

The app reads Cardano Preprod data straight from [Koios](https://koios.rest)
(`src/utils/lucidEvolution.ts`). It is free, needs no API key and allows browser
calls, so there is no chain-data function or secret here.
