-- Bounties Table
CREATE TABLE IF NOT EXISTS public.bounties (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  logo TEXT,
  description TEXT NOT NULL,
  requirements TEXT,
  responsibilities TEXT,
  location TEXT,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  payment TEXT,
  payment_amount DECIMAL,
  deadline DATE,
  skills TEXT[],
  application_url TEXT,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'closed', 'draft')),
  contact_email TEXT NOT NULL,
  website TEXT,
  featured BOOLEAN DEFAULT FALSE,
  -- Smart Contract Fields
  contract_tx_hash TEXT,
  contract_amount DECIMAL,
  contract_address TEXT,
  is_contract_backed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects Table (for long-term opportunities)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  logo TEXT,
  description TEXT NOT NULL,
  location TEXT,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  payment TEXT,
  deadline TEXT,
  skills TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active',
  contact_email TEXT NOT NULL,
  website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Grants Table
CREATE TABLE IF NOT EXISTS public.grants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  logo TEXT,
  description TEXT NOT NULL,
  location TEXT,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  amount TEXT,
  deadline TEXT,
  application_type TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  contact_email TEXT NOT NULL,
  website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Hackathons Table
CREATE TABLE IF NOT EXISTS public.hackathons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  logo TEXT,
  description TEXT NOT NULL,
  location TEXT,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  prize_pool TEXT,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  registration_deadline TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'upcoming',
  contact_email TEXT NOT NULL,
  website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Function to create content tables
CREATE OR REPLACE FUNCTION create_content_tables()
RETURNS void AS $$
BEGIN
  -- Create tables if they don't exist
  -- Bounties Table
  CREATE TABLE IF NOT EXISTS public.bounties (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    logo TEXT,
    description TEXT NOT NULL,
    requirements TEXT,
    responsibilities TEXT,
    location TEXT,
    category TEXT NOT NULL,
    type TEXT NOT NULL,
    payment TEXT,
    payment_amount DECIMAL,
    deadline DATE,
    skills TEXT[],
    application_url TEXT,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'closed', 'draft')),
    contact_email TEXT NOT NULL,
    website TEXT,
    featured BOOLEAN DEFAULT FALSE,
    -- Smart Contract Fields
    contract_tx_hash TEXT,
    contract_amount DECIMAL,
    contract_address TEXT,
    is_contract_backed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Projects Table (for long-term opportunities)
  CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    logo TEXT,
    description TEXT NOT NULL,
    location TEXT,
    category TEXT NOT NULL,
    type TEXT NOT NULL,
    payment TEXT,
    deadline TEXT,
    skills TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active',
    contact_email TEXT NOT NULL,
    website TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
  );

  -- Grants Table
  CREATE TABLE IF NOT EXISTS public.grants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    organization TEXT NOT NULL,
    logo TEXT,
    description TEXT NOT NULL,
    location TEXT,
    category TEXT NOT NULL,
    type TEXT NOT NULL,
    amount TEXT,
    deadline TEXT,
    application_type TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    contact_email TEXT NOT NULL,
    website TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
  );

  -- Hackathons Table
  CREATE TABLE IF NOT EXISTS public.hackathons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    organization TEXT NOT NULL,
    logo TEXT,
    description TEXT NOT NULL,
    location TEXT,
    category TEXT NOT NULL,
    type TEXT NOT NULL,
    prize_pool TEXT,
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    registration_deadline TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'upcoming',
    contact_email TEXT NOT NULL,
    website TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
  );

  -- Enable Row Level Security for all tables
  ALTER TABLE public.bounties ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.grants ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.hackathons ENABLE ROW LEVEL SECURITY;

  -- Create RLS policies for bounties
  CREATE POLICY "Enable read access for all users" ON public.bounties
    FOR SELECT USING (true);
  
  CREATE POLICY "Enable insert for authenticated users only" ON public.bounties
    FOR INSERT WITH CHECK (auth.uid() = user_id);
  
  CREATE POLICY "Enable update for users based on user_id" ON public.bounties
    FOR UPDATE USING (auth.uid() = user_id);
  
  CREATE POLICY "Enable delete for users based on user_id" ON public.bounties
    FOR DELETE USING (auth.uid() = user_id);

  -- Create RLS policies for projects
  CREATE POLICY "Enable read access for all users" ON public.projects
    FOR SELECT USING (true);
  
  CREATE POLICY "Enable insert for authenticated users only" ON public.projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);
  
  CREATE POLICY "Enable update for users based on user_id" ON public.projects
    FOR UPDATE USING (auth.uid() = user_id);
  
  CREATE POLICY "Enable delete for users based on user_id" ON public.projects
    FOR DELETE USING (auth.uid() = user_id);

  -- Create RLS policies for grants
  CREATE POLICY "Enable read access for all users" ON public.grants
    FOR SELECT USING (true);
  
  CREATE POLICY "Enable insert for authenticated users only" ON public.grants
    FOR INSERT WITH CHECK (auth.uid() = user_id);
  
  CREATE POLICY "Enable update for users based on user_id" ON public.grants
    FOR UPDATE USING (auth.uid() = user_id);
  
  CREATE POLICY "Enable delete for users based on user_id" ON public.grants
    FOR DELETE USING (auth.uid() = user_id);

  -- Create RLS policies for hackathons
  CREATE POLICY "Enable read access for all users" ON public.hackathons
    FOR SELECT USING (true);
  
  CREATE POLICY "Enable insert for authenticated users only" ON public.hackathons
    FOR INSERT WITH CHECK (auth.uid() = user_id);
  
  CREATE POLICY "Enable update for users based on user_id" ON public.hackathons
    FOR UPDATE USING (auth.uid() = user_id);
  
  CREATE POLICY "Enable delete for users based on user_id" ON public.hackathons
    FOR DELETE USING (auth.uid() = user_id);

  -- Create triggers for updating the updated_at column
  -- For bounties
  DROP TRIGGER IF EXISTS update_bounties_updated_at ON public.bounties;
  CREATE TRIGGER update_bounties_updated_at
  BEFORE UPDATE ON public.bounties
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

  -- For projects
  DROP TRIGGER IF EXISTS update_projects_updated_at ON public.projects;
  CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

  -- For grants
  DROP TRIGGER IF EXISTS update_grants_updated_at ON public.grants;
  CREATE TRIGGER update_grants_updated_at
  BEFORE UPDATE ON public.grants
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

  -- For hackathons
  DROP TRIGGER IF EXISTS update_hackathons_updated_at ON public.hackathons;
  CREATE TRIGGER update_hackathons_updated_at
  BEFORE UPDATE ON public.hackathons
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

  -- Create indices for faster lookups
  CREATE INDEX IF NOT EXISTS idx_bounties_user_id ON public.bounties(user_id);
  CREATE INDEX IF NOT EXISTS idx_bounties_status ON public.bounties(status);
  CREATE INDEX IF NOT EXISTS idx_bounties_category ON public.bounties(category);
  CREATE INDEX IF NOT EXISTS idx_bounties_featured ON public.bounties(featured);
  CREATE INDEX IF NOT EXISTS idx_bounties_contract_backed ON public.bounties(is_contract_backed);
  CREATE INDEX IF NOT EXISTS idx_bounties_created_at ON public.bounties(created_at);
  
  CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
  CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
  CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
  
  CREATE INDEX IF NOT EXISTS idx_grants_user_id ON public.grants(user_id);
  CREATE INDEX IF NOT EXISTS idx_grants_status ON public.grants(status);
  CREATE INDEX IF NOT EXISTS idx_grants_featured ON public.grants(featured);
  
  CREATE INDEX IF NOT EXISTS idx_hackathons_user_id ON public.hackathons(user_id);
  CREATE INDEX IF NOT EXISTS idx_hackathons_status ON public.hackathons(status);
  CREATE INDEX IF NOT EXISTS idx_hackathons_featured ON public.hackathons(featured);
END;
$$ LANGUAGE plpgsql; 