-- SQL script to create CV files storage bucket
-- Run this in the Supabase SQL Editor

-- Create the cv-files bucket (if it doesn't exist)
INSERT INTO storage.buckets (id, name, public)
VALUES ('cv-files', 'cv-files', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on the storage.objects table (should already be enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to upload their own CV files
CREATE POLICY "Users can upload their own CV files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'cv-files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy to allow users to view their own CV files
CREATE POLICY "Users can view their own CV files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'cv-files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy to allow users to update their own CV files
CREATE POLICY "Users can update their own CV files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'cv-files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy to allow users to delete their own CV files
CREATE POLICY "Users can delete their own CV files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'cv-files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Verify the bucket was created
SELECT * FROM storage.buckets WHERE id = 'cv-files'; 