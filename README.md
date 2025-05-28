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
- **Blockfrost API key**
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
   # Cardano Network Configuration
   REACT_APP_BLOCKFROST_API_KEY=your_blockfrost_api_key_here
   REACT_APP_CARDANO_NETWORK=Mainnet
   
   # Supabase Configuration
   REACT_APP_SUPABASE_URL=your_supabase_url
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # AI Features (Optional - for CV parsing)
   REACT_APP_GEMINI_API_KEY=your_gemini_api_key_here
   ```

5. **Set up Supabase Database:**
   
   Run these SQL commands in your Supabase SQL Editor:
   
   ```sql
   -- Create profiles table with all necessary columns
   CREATE TABLE IF NOT EXISTS profiles (
     id UUID REFERENCES auth.users(id) PRIMARY KEY,
     email TEXT,
     full_name TEXT,
     bio TEXT,
     location TEXT,
     website TEXT,
     github TEXT,
     linkedin TEXT,
     twitter TEXT,
     skills TEXT[],
     profile_picture_url TEXT,
     banner_image_url TEXT,
     cardano_wallet TEXT,
     cardano_address TEXT,
     cv_file_url TEXT,
     cv_file_name TEXT,
     cv_content JSONB,
     social_links JSONB,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   
   -- Enable RLS
   ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
   
   -- Create policies
   CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
   CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
   CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
   ```

6. **Set up Supabase Storage:**
   
   In your Supabase Dashboard, create these storage buckets:
   - `profile-images` (public)
   - `banner-images` (public)
   - `cv-files` (public)
   
   Run this SQL for storage policies:
   ```sql
   -- CV Files bucket policies
   INSERT INTO storage.buckets (id, name, public) VALUES ('cv-files', 'cv-files', true);
   
   CREATE POLICY "CV files are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'cv-files');
   CREATE POLICY "Users can upload CV files" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'cv-files' AND auth.role() = 'authenticated');
   CREATE POLICY "Users can update own CV files" ON storage.objects FOR UPDATE USING (bucket_id = 'cv-files' AND auth.uid()::text = (storage.foldername(name))[1]);
   CREATE POLICY "Users can delete own CV files" ON storage.objects FOR DELETE USING (bucket_id = 'cv-files' AND auth.uid()::text = (storage.foldername(name))[1]);
   ```

7. **Build Smart Contracts:**
   ```bash
   cd bounty/bounty
   aiken build
   cd ../..
   ```

8. **Start the development server:**
   ```bash
   npm start
   ```

9. **Open your browser:**
   Navigate to `http://localhost:3000`

## 🔧 Smart Contract Development

### Aiken Smart Contracts

The project includes Aiken smart contracts for bounty management:

- **Location**: `bounty/bounty/validators/`
- **Main Contract**: `bounty.ak` - Full bounty contract with escrow
- **Simple Contract**: `simple_bounty.ak` - Simplified version for testing

### Building Contracts

```bash
cd bounty/bounty
aiken build
aiken check
```

### Contract Features

- **Escrow System**: Secure ADA holding for bounties
- **Multi-signature Support**: Require multiple approvals
- **Deadline Management**: Automatic deadline enforcement
- **Dispute Resolution**: Built-in arbitration system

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
- [Blockfrost](https://blockfrost.io/) - Cardano API provider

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
├── sql/                     # Database migration scripts
└── public/                  # Static assets
```

## 🔑 API Keys Setup

### 1. Blockfrost API Key
1. Go to [Blockfrost.io](https://blockfrost.io/)
2. Create an account and project
3. Copy your API key to `.env.local`

### 2. Supabase Setup
1. Go to [Supabase.com](https://supabase.com/)
2. Create a new project
3. Go to Settings → API
4. Copy URL and anon key to `.env.local`

### 3. Gemini AI Key (Optional)
1. Go to [Google AI Studio](https://ai.google.dev/)
2. Create an API key
3. Add to `.env.local` for CV parsing features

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
