-- Migration to replace min_price and max_price with payment_amount
-- This migration safely updates the bounties table structure

-- Add the new payment_amount column
ALTER TABLE public.bounties 
ADD COLUMN IF NOT EXISTS payment_amount DECIMAL;

-- Migrate existing data: use min_price if available, otherwise use max_price
UPDATE public.bounties 
SET payment_amount = COALESCE(min_price, max_price)
WHERE payment_amount IS NULL AND (min_price IS NOT NULL OR max_price IS NOT NULL);

-- Drop the old columns (only if they exist)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'bounties' AND column_name = 'min_price') THEN
        ALTER TABLE public.bounties DROP COLUMN min_price;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'bounties' AND column_name = 'max_price') THEN
        ALTER TABLE public.bounties DROP COLUMN max_price;
    END IF;
END $$; 