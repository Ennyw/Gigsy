# Gigsy Edge Functions

Server-side code that holds secrets the browser must never see.

| Function | JWT check | What it does |
|---|---|---|
| `parse-cv` | yes | Sends CV text to Gemini and returns structured profile data. |
| `blockfrost-proxy` | no (see file header) | Forwards Lucid's chain queries to Blockfrost **Preprod** only. |

## Secrets

Set these in the dashboard (Edge Functions → Secrets) or with the CLI:

```
supabase secrets set GEMINI_API_KEY=... BLOCKFROST_PREPROD_KEY=preprod... ALLOWED_ORIGINS=http://localhost:3000
```

- `GEMINI_API_KEY`: from https://aistudio.google.com/apikey
- `GEMINI_MODEL` (optional): defaults to `gemini-2.5-flash`
- `BLOCKFROST_PREPROD_KEY`: a **Preprod** project key from https://blockfrost.io.
  The proxy refuses any key that does not start with `preprod`.
- `ALLOWED_ORIGINS`: comma-separated origins allowed by CORS. Add the
  production URL when the site is deployed.

## Deploy

```
supabase functions deploy parse-cv
supabase functions deploy blockfrost-proxy --no-verify-jwt
```

`supabase/config.toml` records the same `verify_jwt` settings.
