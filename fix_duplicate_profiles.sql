-- Script to fix duplicate Cardano profiles and add unique constraint
-- Copy and paste this into your Supabase SQL Editor

-- Step 1: Find and display duplicate cardano_address entries
SELECT cardano_address, COUNT(*) as duplicate_count
FROM profiles 
WHERE cardano_address IS NOT NULL 
GROUP BY cardano_address 
HAVING COUNT(*) > 1;

-- Step 2: Remove duplicate profiles, keeping only the most recent one for each cardano_address
DELETE FROM profiles 
WHERE id IN (
    SELECT id FROM (
        SELECT id,
               ROW_NUMBER() OVER (
                   PARTITION BY cardano_address 
                   ORDER BY updated_at DESC, created_at DESC
               ) as rn
        FROM profiles 
        WHERE cardano_address IS NOT NULL
    ) t 
    WHERE rn > 1
);

-- Step 3: Verify no duplicates remain
SELECT cardano_address, COUNT(*) as count
FROM profiles 
WHERE cardano_address IS NOT NULL 
GROUP BY cardano_address 
HAVING COUNT(*) > 1;

-- Step 4: Add unique constraint on cardano_address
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

-- Step 5: Create index on cardano_address for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_cardano_address ON profiles(cardano_address);

-- Step 6: Verify constraint was added
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'profiles' 
AND constraint_name = 'profiles_cardano_address_unique';

-- Step 7: Show final profile count by cardano_address
SELECT 
    cardano_address,
    username,
    cardano_wallet,
    created_at,
    updated_at
FROM profiles 
WHERE cardano_address IS NOT NULL 
ORDER BY cardano_address, updated_at DESC; 