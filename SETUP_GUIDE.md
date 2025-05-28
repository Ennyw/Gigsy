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
# Cardano Network Configuration
REACT_APP_BLOCKFROST_API_KEY=your_blockfrost_api_key_here
REACT_APP_CARDANO_NETWORK=Mainnet

# Supabase Configuration  
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# AI Features (Optional - for CV parsing)
REACT_APP_GEMINI_API_KEY=your_gemini_api_key_here
```

### Getting API Keys:

#### 🔗 Blockfrost API Key
1. Go to [Blockfrost.io](https://blockfrost.io/)
2. Sign up for a free account
3. Create a new project
4. Copy the API key from your project dashboard
5. Paste it in `.env.local` as `REACT_APP_BLOCKFROST_API_KEY`

#### 🗄️ Supabase Setup
1. Go to [Supabase.com](https://supabase.com/)
2. Sign up and create a new project
3. Wait for the project to be ready (2-3 minutes)
4. Go to Settings → API
5. Copy the "Project URL" and "anon public" key
6. Add them to `.env.local`

#### 🤖 Gemini AI Key (Optional)
1. Go to [Google AI Studio](https://ai.google.dev/)
2. Sign in with Google account
3. Create an API key
4. Add it to `.env.local` as `REACT_APP_GEMINI_API_KEY`

## 🗄️ Step 4: Database Setup

### 4.1 Create Tables
In your Supabase SQL Editor, run:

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

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
```

### 4.2 Create Content Tables
```sql
-- Bounties table
CREATE TABLE IF NOT EXISTS bounties (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  payment TEXT,
  deadline TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'open',
  skills TEXT[],
  user_id UUID REFERENCES auth.users(id),
  contract_amount DECIMAL,
  is_contract_backed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table  
CREATE TABLE IF NOT EXISTS projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  skills TEXT[],
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Grants table
CREATE TABLE IF NOT EXISTS grants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  amount TEXT,
  deadline TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'open',
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Hackathons table
CREATE TABLE IF NOT EXISTS hackathons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  location TEXT,
  status TEXT DEFAULT 'upcoming',
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for all tables
ALTER TABLE bounties ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE hackathons ENABLE ROW LEVEL SECURITY;

-- Create policies for all tables
CREATE POLICY "Anyone can view bounties" ON bounties FOR SELECT USING (true);
CREATE POLICY "Users can create bounties" ON bounties FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own bounties" ON bounties FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Users can create projects" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects" ON projects FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view grants" ON grants FOR SELECT USING (true);
CREATE POLICY "Users can create grants" ON grants FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own grants" ON grants FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view hackathons" ON hackathons FOR SELECT USING (true);
CREATE POLICY "Users can create hackathons" ON hackathons FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own hackathons" ON hackathons FOR UPDATE USING (auth.uid() = user_id);
```

## 📁 Step 5: Storage Setup

### 5.1 Create Storage Buckets
In Supabase Dashboard → Storage, create these buckets:

1. **profile-images** (make it public)
2. **banner-images** (make it public)  
3. **cv-files** (make it public)

### 5.2 Storage Policies
In Supabase SQL Editor:

```sql
-- CV Files bucket policies
INSERT INTO storage.buckets (id, name, public) VALUES ('cv-files', 'cv-files', true) ON CONFLICT DO NOTHING;

CREATE POLICY "CV files are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'cv-files');
CREATE POLICY "Users can upload CV files" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'cv-files' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update own CV files" ON storage.objects FOR UPDATE USING (bucket_id = 'cv-files' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own CV files" ON storage.objects FOR DELETE USING (bucket_id = 'cv-files' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Profile images policies
INSERT INTO storage.buckets (id, name, public) VALUES ('profile-images', 'profile-images', true) ON CONFLICT DO NOTHING;

CREATE POLICY "Profile images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'profile-images');
CREATE POLICY "Users can upload profile images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'profile-images' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update own profile images" ON storage.objects FOR UPDATE USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own profile images" ON storage.objects FOR DELETE USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Banner images policies
INSERT INTO storage.buckets (id, name, public) VALUES ('banner-images', 'banner-images', true) ON CONFLICT DO NOTHING;

CREATE POLICY "Banner images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'banner-images');
CREATE POLICY "Users can upload banner images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'banner-images' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update own banner images" ON storage.objects FOR UPDATE USING (bucket_id = 'banner-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own banner images" ON storage.objects FOR DELETE USING (bucket_id = 'banner-images' AND auth.uid()::text = (storage.foldername(name))[1]);
```

## ⚡ Step 6: Build Smart Contracts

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

## 🚀 Step 7: Start Development Server

```bash
npm start
```

The app should open at `http://localhost:3000`

## ✅ Step 8: Test Everything

### 8.1 Test Wallet Connection
1. Install a Cardano wallet extension (Nami, Eternl, Lace, or Vespr)
2. Create/import a wallet
3. Go to the app and try connecting your wallet
4. You should see your wallet address and balance

### 8.2 Test Profile Features
1. Sign up/login with email
2. Connect your Cardano wallet
3. Edit your profile
4. Upload a profile picture
5. Try the CV upload feature

### 8.3 Test Content Creation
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