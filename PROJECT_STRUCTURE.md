# Project structure

```
bounty/bounty/          Aiken escrow validator (validators/escrow.ak) and its blueprint
scripts/                Node checks: test-escrow (Lucid emulator), test-cip8, e2e-live, seed data
src/
  bounty-contract/      Copy of the compiled blueprint the app uses
  components/
    bounty/             Bounty card helpers (reward, due date)
    forms/              ContentPostForm, the shared multi-step post form
    layout/             Header and footer
    listing/            PinCard, ListingPage (card boards) and DetailLayout
    CVSection.tsx       CV upload and parsed CV on the profile
    WalletConnect.tsx   Wallet picker and balance
  contexts/             AuthContext (Supabase auth, wallet sign-in) and WalletContext (CIP-30)
  pages/                One file per route
  supabase/             Supabase client and data access (content, profiles, storage, wallet auth)
  theme/                Chakra theme: Pinboard palette, fonts, components
  utils/                escrow.ts (lock, award, refund) and lucidEvolution.ts (Koios, Preprod)
supabase/
  migrations/           Schema, wallet auth and hardening
  functions/            wallet-auth (CIP-8 sign-in) and parse-cv
```

Everything chain-related targets the Cardano **Preprod** testnet. See README.md to run it.
