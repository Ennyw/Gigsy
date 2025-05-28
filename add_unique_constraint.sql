-- Simple script to add unique constraint on cardano_address
-- Copy and paste this into your Supabase SQL Editor

-- Add unique constraint on cardano_address if it doesn't exist
DO $$ 
BEGIN
    -- Check if the constraint already exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'profiles_cardano_address_unique' 
        AND table_name = 'profiles'
    ) THEN
        -- Add unique constraint on cardano_address (allowing nulls)
        ALTER TABLE profiles ADD CONSTRAINT profiles_cardano_address_unique 
        UNIQUE (cardano_address);
        
        RAISE NOTICE 'Added unique constraint on cardano_address';
    ELSE
        RAISE NOTICE 'Unique constraint on cardano_address already exists';
    END IF;
END $$;

-- Create index on cardano_address for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_cardano_address ON profiles(cardano_address);

-- Verify constraint was added
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'profiles' 
AND constraint_name = 'profiles_cardano_address_unique'; 