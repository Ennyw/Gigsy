# 🚀 Complete Setup Guide for Cardano Create

This guide will help you set up the complete Cardano Create development environment with all features working exactly as intended.

## 📋 Prerequisites Checklist

Before starting, make sure you have:

- [ ] **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- [ ] **npm** (comes with Node.js)
- [ ] **Git** - [Download here](https://git-scm.com/)
- [ ] **Cardano wallet** (Nami, Eternl, Lace, or Vespr)

## 🔧 Step 1: Clone and Install

```bash
# Clone the repository
git clone https://github.com/Ennyw/Gigsy.git
cd cardano-create

# Install all dependencies
npm install
```

## 🏗️ Step 2: Install Aiken (Smart Contracts)

### On macOS/Linux:
```bash
curl -sSfL https://install.aiken-lang.org | bash
```

### On Windows:
```bash
# Using Cargo (install Rust first from https://rustup.rs/)
cargo install aiken
```

### Verify Installation:
```bash
aiken --version
# Should output something like: aiken 1.1.17
```

## 🔑 Step 3: Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase → Project Settings → API
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

The Gemini key is **not** a frontend variable: it is an Edge Function secret,
and chain data comes from the keyless Koios API; see [supabase/functions/README.md](supabase/functions/README.md).

#### 🗄️ Supabase Setup
1. Create a project at [Supabase.com](https://supabase.com/)
2. Go to Settings → API, copy the "Project URL" and "anon public" key into `.env.local`

## 🗄️ Step 4: Database, Storage and Edge Functions

1. In the Supabase SQL editor, run each file in `supabase/migrations/` in
   filename order (or use `supabase link` + `supabase db push`). This creates
   all tables, RLS policies, triggers and storage buckets.
2. Deploy the Edge Functions and set their secrets: see
   [supabase/functions/README.md](supabase/functions/README.md).

## ⚡ Step 5: Build Smart Contracts

```bash
cd bounty/bounty
aiken build
cd ../..
```

You should see output like:
```
    Compiling bounty 0.0.0 (bounty/bounty)
    Compiling...
    Success!
```

## 🚀 Step 6: Start Development Server

```bash
npm start
```

The app should open at `http://localhost:3000`

## ✅ Step 7: Test Everything

### 7.1 Test Wallet Connection
1. Install a Cardano wallet extension (Nami, Eternl, Lace, or Vespr)
2. Create/import a wallet
3. Go to the app and try connecting your wallet
4. You should see your wallet address and balance

### 7.2 Test Profile Features
1. Sign up/login with email
2. Connect your Cardano wallet
3. Edit your profile
4. Upload a profile picture
5. Try the CV upload feature

### 7.3 Test Content Creation
1. Create a bounty
2. Create a project
3. View the content on the respective pages

## 🐛 Troubleshooting

### Common Issues:

#### 1. "Cannot resolve 'fs'" Error
This is normal - the app uses browser-compatible libraries.

#### 2. Wallet Not Connecting
- Make sure wallet extension is installed and unlocked
- Try refreshing the page
- Check browser console for errors

#### 3. Supabase Errors
- Verify your API keys in `.env.local`
- Check that all tables and policies are created
- Make sure storage buckets exist and are public

#### 4. Smart Contract Build Fails
```bash
cd bounty/bounty
aiken clean
aiken build
```

#### 5. CV Parsing Not Working
- Make sure you have a Gemini API key
- Check file size (max 5MB)
- Try with a different file format

## 🎯 What You Should See

After successful setup:

1. **Homepage**: Clean interface with bounties and hackathons
2. **Wallet Tab**: Connect wallet, see balance, send transactions
3. **Profile**: Upload CV, edit profile, see your content
4. **CV Parsing**: Upload a CV and see AI extract information
5. **Content Creation**: Post bounties, projects, grants, hackathons

## 🆘 Need Help?

If you run into issues:

1. Check the browser console for errors
2. Verify all environment variables are set
3. Make sure Supabase tables and policies are created
4. Try clearing browser cache
5. Check that Aiken is properly installed

## 🎉 You're Ready!

Once everything is working, you'll have the complete Cardano Create experience with:

- ✅ Cardano wallet integration
- ✅ Smart contract support
- ✅ AI-powered CV parsing
- ✅ File upload and storage
- ✅ Complete content management
- ✅ Professional iOS-style UI

Happy coding! 🚀 