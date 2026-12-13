# 📁 Project Structure

This document outlines the clean, organized structure of the Cardano Create project.

## 🏗️ Root Directory

```
cardano-create/
├── 📄 README.md                 # Main project documentation
├── 📄 SETUP_GUIDE.md            # Complete setup instructions
├── 📄 PROJECT_STRUCTURE.md      # This file - project organization
├── 📄 env.template              # Environment variables template
├── 📄 package.json              # Dependencies and scripts
├── 📄 tsconfig.json             # TypeScript configuration
├── 📄 config-overrides.js       # Webpack configuration overrides
├── 📄 .gitignore                # Git ignore rules
├── 📁 src/                      # Source code
├── 📁 public/                   # Static assets
├── 📁 bounty/                   # Smart contracts (Aiken)
├── 📁 scripts/                  # Dev scripts (wallet-auth signature tests)
└── 📁 supabase/                 # Migrations, Edge Functions, restore guide
```

## 🎯 Source Code Structure

```
src/
├── 📁 components/               # React components
│   ├── 📁 layout/              # Layout components (Header, etc.)
│   ├── 📁 wallet/              # Wallet-related components
│   ├── 📁 forms/               # Form components
│   ├── 📄 CVSection.tsx        # CV/Resume functionality
│   ├── 📄 AdaPrice.tsx         # ADA price display
│   └── 📄 ContractBadge.tsx    # Smart contract indicators
├── 📁 pages/                   # Page components
│   ├── 📄 HomePage.tsx         # Landing page
│   ├── 📄 ProfilePage.tsx      # User profiles
│   ├── 📄 LoginPage.tsx        # Authentication
│   ├── 📄 PostBountyPage.tsx   # Create bounties
│   ├── 📄 BountyDetailPage.tsx # Bounty details
│   └── 📄 ...                  # Other pages
├── 📁 contexts/                # React contexts
│   ├── 📄 AuthContext.tsx      # Authentication state
│   └── 📄 WalletContext.tsx    # Wallet connection state
├── 📁 utils/                   # Utility functions
│   ├── 📄 lucidEvolution.ts    # Main Cardano integration
│   ├── 📄 simpleLucid.ts       # Simplified Lucid wrapper
│   ├── 📄 bountyContract.ts    # Smart contract interactions
│   ├── 📄 universalContract.ts # Universal contract utilities
│   ├── 📄 cardanoWallet.ts     # Wallet utilities
│   ├── 📄 adaPrice.ts          # ADA price fetching
│   └── 📄 wasmInitializer.ts   # WASM initialization
├── 📁 services/                # External service integrations
│   └── 📄 cvParser.ts          # AI-powered CV parsing
├── 📁 supabase/                # Supabase integration
│   ├── 📄 supabaseConfig.ts    # Configuration
│   ├── 📄 profiles.ts          # Profile management
│   ├── 📄 content.ts           # Content management
│   └── 📄 storage.ts           # File storage
└── 📁 types/                   # TypeScript definitions
    ├── 📄 cardano.d.ts         # Cardano wallet types
    └── 📄 pdfjs.d.ts           # PDF.js types
```

## ⚡ Smart Contracts

```
bounty/
└── bounty/                     # Aiken project
    ├── 📄 aiken.toml           # Project configuration
    ├── 📄 aiken.lock           # Dependency lock file
    ├── 📄 plutus.json          # Compiled contract artifacts
    ├── 📁 validators/          # Smart contract code
    │   ├── 📄 bounty.ak        # Main bounty contract
    │   └── 📄 simple_bounty.ak # Simplified contract
    ├── 📁 lib/                 # Aiken libraries
    └── 📁 build/               # Build artifacts (ignored)
```

## 🗄️ Database and Server Code

```
supabase/
├── 📁 migrations/      # Schema, RLS, storage buckets (run in order)
├── 📁 functions/       # Edge Functions: parse-cv, blockfrost-proxy, wallet-auth
├── 📄 config.toml      # Per-function verify_jwt settings
└── 📄 RESTORE.md       # Rebuilding the backend from scratch
```

## 🎨 Key Features by Directory

### 📁 `src/components/`
- **CVSection.tsx**: Complete CV/resume system with AI parsing
- **wallet/**: Wallet connection, balance display, transactions
- **forms/**: Content creation forms (bounties, projects, etc.)
- **layout/**: Navigation, headers, and layout components

### 📁 `src/pages/`
- **ProfilePage.tsx**: User profiles with wallet integration
- **PostBountyPage.tsx**: Smart contract-backed bounty creation
- **HomePage.tsx**: Landing page with content discovery

### 📁 `src/utils/`
- **lucidEvolution.ts**: Main Cardano blockchain integration
- **bountyContract.ts**: Smart contract interaction utilities
- **cardanoWallet.ts**: Wallet connection and management

### 📁 `src/services/`
- **cvParser.ts**: AI-powered CV parsing with Gemini integration

### 📁 `bounty/bounty/validators/`
- **bounty.ak**: Production-ready bounty escrow contract
- **simple_bounty.ak**: Simplified contract for testing

## 🚀 Getting Started

1. **Clone the repository**
2. **Follow SETUP_GUIDE.md** for complete setup instructions
3. **Copy env.template to .env.local** and fill in your API keys
4. **Run the setup scripts** for database and smart contracts
5. **Start developing** with `npm start`

## 🧹 Clean Architecture

This project follows clean architecture principles:

- **Separation of Concerns**: Components, utilities, and services are clearly separated
- **Type Safety**: Full TypeScript coverage with proper type definitions
- **Modular Design**: Each feature is self-contained and reusable
- **Production Ready**: No development artifacts or redundant files
- **Well Documented**: Comprehensive documentation and setup guides

## 📦 Dependencies

All dependencies are production-ready and actively maintained:

- **React 18**: Latest React with modern features
- **Chakra UI**: Professional component library
- **Lucid Evolution**: Latest Cardano transaction library
- **Supabase**: Modern backend-as-a-service
- **Aiken**: Production-ready smart contract language
- **TypeScript**: Full type safety throughout

This structure ensures your friends can easily understand, navigate, and contribute to the codebase! 🎉 