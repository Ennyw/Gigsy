# Project structure

```
bounty/bounty/          Aiken escrow validator (validators/escrow.ak) and its blueprint
arena/                  The arena: a page of its own, built by scripts/build-arena.mjs
scripts/                Node checks: test-escrow (Lucid emulator), test-cip8, e2e-live, seed data
src/
  bounty-contract/      Copy of the compiled blueprint the app uses
  components/
    bounty/             Bounty card helpers, apply form, applicants list
    forms/              ContentPostForm, the shared multi-step post form
    layout/             Header and footer
    listing/            PinCard, ListingPage (card boards) and DetailLayout
    CVSection.tsx       CV upload and parsed CV on the profile
    WalletConnect.tsx   Wallet picker and balance
  contexts/             AuthContext (Supabase auth, wallet sign-in) and WalletContext (CIP-30)
  pages/                One file per route
  supabase/             Supabase client and data access (content, profiles, storage, wallet auth)
  theme/                Chakra theme: Pinboard palette, fonts, components
  config/               network.ts: Preprod or Mainnet, escrow addresses
  utils/                escrow.ts (lock, award, refund), escrowCheck.ts (on-chain check), lucidEvolution.ts
supabase/
  migrations/           Schema, wallet auth, hardening, bounty applications
  functions/            chain (Koios relay), wallet-auth (CIP-8 sign-in) and parse-cv
```

Chain features target the Cardano **Preprod** testnet unless REACT_APP_CARDANO_NETWORK=Mainnet. See README.md to run it.
