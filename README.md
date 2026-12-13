# Cardano Create - Blockchain Job & Bounty Platform

![Cardano Create](public/favicon.ico)

Cardano Create is a modern web application built with React that connects Cardano blockchain projects with talented professionals. Post bounties, browse opportunities, and build your career in the Cardano ecosystem!

## 🌟 Features

- **Cardano Wallet Integration**: Connect with popular Cardano wallets (Nami, Eternl, Lace, Vespr)
- **Smart Contract Support**: Built-in support for Lucid Evolution with Aiken smart contracts
- **AI-Powered CV Parsing**: Automatic CV information extraction using Gemini AI
- **Modern UI Design**: Sleek iOS-style interface built with Chakra UI
- **Multiple Content Types**: Support for bounties, projects, grants, and hackathons
- **User Profiles**: Comprehensive user profiles with CV/resume functionality
- **Supabase Backend**: Secure authentication and data storage
- **File Upload**: Drag-and-drop CV upload with cloud storage

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** (v6 or higher)
- **Aiken** (for smart contract development)
- **Supabase account**
- **Google Gemini API key** (for CV parsing)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Ennyw/Gigsy.git
   cd cardano-create
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Aiken (for smart contracts):**
   ```bash
   # On macOS/Linux
   curl -sSfL https://install.aiken-lang.org | bash
   
   # Or using Cargo
   cargo install aiken
   
   # Verify installation
   aiken --version
   ```

4. **Create environment file:**
   Create a `.env.local` file in the root directory:
   ```env
   # Supabase → Project Settings → API
   REACT_APP_SUPABASE_URL=https://your-project.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

   The Gemini key is **not** a frontend variable: it is an Edge Function secret,
   and chain data comes from the keyless Koios API; see [supabase/functions/README.md](supabase/functions/README.md).

5. **Set up Supabase (database, storage, Edge Functions):**

   Run the files in `supabase/migrations/` in order in the Supabase SQL editor
   (or `supabase db push`). They create every table, RLS policy, trigger and
   storage bucket. Then deploy the Edge Functions and set their secrets as
   described in [supabase/functions/README.md](supabase/functions/README.md).
   Restoring or starting a project from scratch: [supabase/RESTORE.md](supabase/RESTORE.md).

6. **Build Smart Contracts:**
   ```bash
   cd bounty/bounty
   aiken build
   cd ../..
   ```

7. **Start the development server:**
   ```bash
   npm start
   ```

8. **Open your browser:**
   Navigate to `http://localhost:3000`

## 🔧 Smart Contract Development

### Aiken Smart Contracts

One Plutus V3 escrow validator, **Preprod only**: `bounty/bounty/validators/escrow.ak`
(see `bounty/bounty/README.md` for the rules it enforces).

- **Fund**: the creator locks ADA with their key hash and a refund deadline.
- **Award**: the creator signs and the named winner must receive the full amount.
- **Refund**: the creator signs, only after the deadline.

### Building and testing

```bash
cd bounty/bounty
aiken check     # 14 validator unit tests
aiken build     # then copy plutus.json to src/bounty-contract/
cd ../..
npm run test:escrow   # fund/award/refund end to end in Lucid's emulator
```

## 🛠️ Built With

### Frontend
- [React](https://reactjs.org/) - Frontend library
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Chakra UI](https://chakra-ui.com/) - Component library
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [React Router](https://reactrouter.com/) - Navigation and routing

### Blockchain
- [Lucid Evolution](https://github.com/Anastasia-Labs/lucid-evolution) - Cardano transaction library
- [Aiken](https://aiken-lang.org/) - Smart contract language
- [Koios](https://koios.rest/) - free Cardano API (Preprod), no key needed

### Backend & AI
- [Supabase](https://supabase.com/) - Backend as a Service
- [Google Gemini AI](https://ai.google.dev/) - CV parsing and analysis
- [PDF-Parse](https://www.npmjs.com/package/pdf-parse) - PDF text extraction
- [Mammoth](https://www.npmjs.com/package/mammoth) - DOCX parsing

## 📋 Project Structure

```
cardano-create/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── layout/          # Layout components (Header, Footer)
│   │   ├── wallet/          # Wallet-related components
│   │   ├── forms/           # Form components
│   │   └── CVSection.tsx    # CV/Resume functionality
│   ├── pages/               # Page components
│   ├── contexts/            # React context providers
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility functions and Lucid integration
│   ├── services/            # External service integrations
│   │   └── cvParser.ts      # AI-powered CV parsing
│   └── supabase/            # Supabase configuration and functions
├── bounty/
│   └── bounty/              # Aiken smart contracts
│       ├── validators/      # Smart contract validators
│       ├── aiken.toml       # Aiken project configuration
│       └── plutus.json      # Compiled contract artifacts
└── public/                  # Static assets
```

## 🔑 API Keys Setup

### 1. Supabase Setup
1. Go to [Supabase.com](https://supabase.com/)
2. Create a new project
3. Go to Settings → API
4. Copy URL and anon key to `.env.local`

### 2. Gemini AI Key (Optional)
1. Go to [Google AI Studio](https://ai.google.dev/)
2. Create an API key
3. Set it as the `GEMINI_API_KEY` Edge Function secret (see supabase/functions/README.md)

## 🎯 Key Features Walkthrough

### 1. Wallet Connection
- Supports all major Cardano wallets
- Automatic address detection
- Balance display and transaction history

### 2. CV/Resume System
- **File Upload**: Drag-and-drop PDF, DOC, DOCX files
- **AI Parsing**: Automatic extraction of work experience, education, skills
- **Online Builder**: Create CVs directly in the platform
- **Smart Merging**: AI combines uploaded CV data with existing profile

### 3. Smart Contract Integration
- **Bounty Escrow**: Secure ADA holding for bounties
- **Automatic Payouts**: Smart contract handles payments
- **Dispute Resolution**: Built-in arbitration system

### 4. Content Management
- **Bounties**: Post and manage bounty tasks
- **Projects**: Long-term collaboration opportunities
- **Grants**: Funding opportunities
- **Hackathons**: Event management

## 🔮 Features in Development

- **Advanced Smart Contracts**: Multi-signature and complex escrow
- **NFT Integration**: Reputation and achievement system
- **Governance**: Decentralized platform governance
- **Mobile App**: React Native mobile application
- **Advanced Analytics**: User and platform metrics

## 🐛 Troubleshooting

### Common Issues

1. **Wallet Connection Issues**
   - Ensure wallet extension is installed and enabled
   - Check network settings (Mainnet/Testnet)
   - Clear browser cache and cookies

2. **Smart Contract Build Errors**
   ```bash
   cd bounty/bounty
   aiken clean
   aiken build
   ```

3. **Supabase Connection Issues**
   - Verify API keys in `.env.local`
   - Check RLS policies in Supabase dashboard
   - Ensure storage buckets are created and public

4. **CV Parsing Not Working**
   - Verify Gemini API key is set
   - Check file size limits (5MB max)
   - Ensure supported file formats (PDF, DOC, DOCX)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built for the Cardano community
- Inspired by platforms like Gitcoin and other Web3 job boards
- Special thanks to the Lucid Evolution and Aiken teams
- Google Gemini AI for CV parsing capabilities

---

Made with ❤️ for the Cardano community
