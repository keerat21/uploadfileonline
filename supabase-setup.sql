-- Supabase Database Setup
-- Run this SQL in your Supabase SQL Editor to create the files table

CREATE TABLE IF NOT EXISTS files (
    id UUID DEFAULT gen_random_uuid () PRIMARY KEY,
    user_id TEXT,
    filename TEXT NOT NULL,
    stored_filename TEXT NOT NULL,
    url TEXT NOT NULL,
    size BIGINT NOT NULL,
    type TEXT,
    project TEXT,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW()
);

-- Create an index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_files_user_id ON files (user_id);

-- Create an index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_files_created_at ON files (created_at DESC);

-- Enable Row Level Security (RLS) - adjust policies as needed
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- Example policy: Allow anyone to read files (adjust based on your needs)
CREATE POLICY "Allow public read access" ON files FOR
SELECT USING (true);

-- Example policy: Allow authenticated users to insert (adjust based on your needs)
CREATE POLICY "Allow authenticated insert" ON files FOR
INSERT
WITH
    CHECK (true);

-- Storage bucket setup
-- Create a storage bucket named 'files' in Supabase Dashboard > Storage
-- Or use the Supabase CLI/Migration system

-- Storage policies (run these after creating the bucket)
-- Allow public read access to files
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'files');
-- Allow authenticated uploads
-- CREATE POLICY "Authenticated Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'files');