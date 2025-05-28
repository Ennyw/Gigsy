-- SQL script to add CV columns to profiles table
-- Run this in the Supabase SQL Editor

-- Add CV file URL column
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cv_file_url TEXT;

-- Add CV file name column  
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cv_file_name TEXT;

-- Add CV content column (JSONB for structured CV data)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cv_content JSONB;

-- Create index on cv_content for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_cv_content ON profiles USING GIN (cv_content);

-- Verify columns were added
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name IN ('cv_file_url', 'cv_file_name', 'cv_content')
ORDER BY column_name; 