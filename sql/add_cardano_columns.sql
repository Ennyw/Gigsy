-- SQL script to add Cardano wallet columns to profiles table
-- Run this in the Supabase SQL Editor if the columns are missing

-- Create exec_sql function if it doesn't exist
CREATE OR REPLACE FUNCTION exec_sql(sql text)
RETURNS void AS $$
BEGIN
  EXECUTE sql;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create add_column_if_not_exists function
CREATE OR REPLACE FUNCTION add_column_if_not_exists(
  table_name text,
  column_name text,
  column_type text
) RETURNS void AS $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.columns 
    WHERE table_name = $1 
    AND column_name = $2
  ) THEN
    EXECUTE format('ALTER TABLE %I ADD COLUMN %I %s', 
                  $1, $2, $3);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create get_column_info function
CREATE OR REPLACE FUNCTION get_column_info(
  _table_name text,
  _column_name text
) RETURNS TABLE (
  column_name text,
  data_type text
) AS $$
BEGIN
  RETURN QUERY
  SELECT c.column_name, c.data_type
  FROM information_schema.columns c
  WHERE c.table_name = _table_name
  AND c.column_name = _column_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add cardano_wallet column if it doesn't exist
SELECT add_column_if_not_exists('profiles', 'cardano_wallet', 'text');

-- Add cardano_address column if it doesn't exist
SELECT add_column_if_not_exists('profiles', 'cardano_address', 'text');

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name IN ('cardano_wallet', 'cardano_address'); 