-- Migration script to add smart contract columns to existing bounties table
-- Run this in your Supabase SQL editor

-- Add smart contract columns if they don't exist
DO $$ 
BEGIN
    -- Add contract_tx_hash column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bounties' AND column_name = 'contract_tx_hash') THEN
        ALTER TABLE public.bounties ADD COLUMN contract_tx_hash TEXT;
    END IF;
    
    -- Add contract_amount column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bounties' AND column_name = 'contract_amount') THEN
        ALTER TABLE public.bounties ADD COLUMN contract_amount DECIMAL;
    END IF;
    
    -- Add contract_address column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bounties' AND column_name = 'contract_address') THEN
        ALTER TABLE public.bounties ADD COLUMN contract_address TEXT;
    END IF;
    
    -- Add is_contract_backed column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bounties' AND column_name = 'is_contract_backed') THEN
        ALTER TABLE public.bounties ADD COLUMN is_contract_backed BOOLEAN DEFAULT FALSE;
    END IF;
END $$;

-- Add index for contract-backed bounties if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_bounties_contract_backed ON public.bounties(is_contract_backed);

-- Verify the columns were added
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'bounties' 
AND column_name IN ('contract_tx_hash', 'contract_amount', 'contract_address', 'is_contract_backed')
ORDER BY column_name; 