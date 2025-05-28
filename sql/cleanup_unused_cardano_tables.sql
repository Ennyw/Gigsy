-- Cleanup script for unused Cardano authentication tables
-- Run this in your Supabase SQL Editor to remove unused tables

-- Drop cardano_users table if it exists (no longer needed)
DROP TABLE IF EXISTS cardano_users CASCADE;

-- Verify the table was dropped
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'cardano_users';

-- Show remaining Cardano-related columns in profiles table (these are still used)
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name IN ('cardano_address', 'cardano_wallet')
ORDER BY column_name; 