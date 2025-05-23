# BountyBoard - Blockchain Job & Bounty Platform

![BountyBoard Logo](public/favicon.ico)

BountyBoard is a modern, responsive web application built with React that connects blockchain projects with talented professionals. Post bounties, browse opportunities, and build your career in the blockchain ecosystem!

## 🌟 Features

- **Modern UI Design**: Sleek and responsive interface built with Chakra UI
- **Bounty Listings**: Browse job postings with advanced filtering options
- **Detailed Job Pages**: Comprehensive job details and application options
- **Post New Bounties**: Easily create and publish new job listings
- **Responsive Design**: Optimized for all devices from mobile to desktop

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/bounty-board.git
   cd bounty-board
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## 🛠️ Built With

- [React](https://reactjs.org/) - Frontend library
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Chakra UI](https://chakra-ui.com/) - Component library
- [React Router](https://reactrouter.com/) - Navigation and routing
- [React Icons](https://react-icons.github.io/react-icons/) - Icon library
- [Framer Motion](https://www.framer.com/motion/) - Animation library

## 📋 Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── layout/       # Layout components (Header, Footer)
│   ├── jobs/         # Job-related components
│   ├── ui/           # Generic UI components
│   └── auth/         # Authentication components
├── pages/            # Page components
├── context/          # React context providers
├── types/            # TypeScript type definitions
├── utils/            # Utility functions
└── assets/           # Static assets
```

## 🔮 Future Enhancements

- User authentication and profiles
- Real-time notifications
- Blockchain wallet integration
- Escrow and payment system
- Reviews and ratings
- Advanced search with AI recommendations

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by platforms like Gitcoin, Upwork, and other bounty/job boards
- Special thanks to the open-source community and all the amazing libraries that made this project possible

---

Made with ❤️ for the blockchain community

# Cardano Create

A platform for Cardano blockchain integration and project creation.

## Setup Database Columns for Wallet Integration

You need to run the following SQL commands in your Supabase SQL Editor:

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

## Development

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

## Features

- Cardano wallet integration with Blockfrost API
- Profile management with Supabase
- Content creation for bounties, projects, grants, and hackathons
# Gigsy
