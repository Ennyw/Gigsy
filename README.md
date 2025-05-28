# Cardano Create - Blockchain Job & Bounty Platform

![Cardano Create](public/favicon.ico)

Cardano Create is a modern web application built with React that connects Cardano blockchain projects with talented professionals. Post bounties, browse opportunities, and build your career in the Cardano ecosystem!

## 🌟 Features

- **Cardano Wallet Integration**: Connect with popular Cardano wallets (Nami, Eternl, Lace, Vespr)
- **Smart Contract Support**: Built-in support for Lucid Evolution and legacy Lucid
- **Modern UI Design**: Sleek and responsive interface built with Chakra UI
- **Multiple Content Types**: Support for bounties, projects, grants, and hackathons
- **User Profiles**: Comprehensive user profiles with Cardano wallet integration
- **Supabase Backend**: Secure authentication and data storage

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm (v6 or higher)
- Supabase account
- Blockfrost API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/cardano-create.git
   cd cardano-create
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory:
   ```env
   REACT_APP_BLOCKFROST_API_KEY=your_blockfrost_api_key
   REACT_APP_CARDANO_NETWORK=Mainnet
   REACT_APP_SUPABASE_URL=your_supabase_url
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the development server:
   ```bash
   npm start
   ```

5. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## 🛠️ Built With

- [React](https://reactjs.org/) - Frontend library
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Chakra UI](https://chakra-ui.com/) - Component library
- [Lucid Evolution](https://github.com/Anastasia-Labs/lucid-evolution) - Cardano transaction library
- [Supabase](https://supabase.com/) - Backend as a Service
- [React Router](https://reactrouter.com/) - Navigation and routing
- [Framer Motion](https://www.framer.com/motion/) - Animation library

## 📋 Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── layout/       # Layout components (Header, Footer)
│   ├── wallet/       # Wallet-related components
│   ├── forms/        # Form components
│   ├── ui/           # Generic UI components
│   └── auth/         # Authentication components
├── pages/            # Page components
├── contexts/         # React context providers
├── types/            # TypeScript type definitions
├── utils/            # Utility functions and Lucid integration
├── supabase/         # Supabase configuration and functions
└── theme/            # Theme configuration
```

## 🔧 Database Setup

Run the following SQL commands in your Supabase SQL Editor:

```sql
-- Add columns to the profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_wallet TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cardano_address TEXT;

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name IN ('cardano_wallet', 'cardano_address');
```

## 🔮 Features in Development

- Smart contract escrow system
- On-chain bounty management
- NFT-based reputation system
- Decentralized governance
- Advanced search and filtering
- Real-time notifications

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built for the Cardano community
- Inspired by platforms like Gitcoin and other Web3 job boards
- Special thanks to the Lucid Evolution team for their excellent library

---

Made with ❤️ for the Cardano community
