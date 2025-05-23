-- Migration to add video fields to hackathons table
ALTER TABLE IF EXISTS public.hackathons 
ADD COLUMN IF NOT EXISTS video_url TEXT,
ADD COLUMN IF NOT EXISTS livestream_url TEXT,
ADD COLUMN IF NOT EXISTS has_video BOOLEAN DEFAULT false;
 
-- Update the hackathons function to include new fields
COMMENT ON COLUMN public.hackathons.video_url IS 'URL to a recorded video for the hackathon';
COMMENT ON COLUMN public.hackathons.livestream_url IS 'URL to a livestream for the hackathon';
COMMENT ON COLUMN public.hackathons.has_video IS 'Flag indicating if the hackathon has video content'; 