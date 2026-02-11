-- 1. Add image_url to appreciations table
ALTER TABLE appreciations 
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 2. Create return_messages table
CREATE TABLE IF NOT EXISTS return_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 10),
  category TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE return_messages ENABLE ROW LEVEL SECURITY;

-- 3. Policy for return_messages
-- Allow public insert (since we use link-based access)
DROP POLICY IF EXISTS "Allow public insert" ON return_messages;
CREATE POLICY "Allow public insert"
ON return_messages FOR INSERT
WITH CHECK (true);

-- Allow public read access (for the dashboard)
DROP POLICY IF EXISTS "Allow public read" ON return_messages;
CREATE POLICY "Allow public read"
ON return_messages FOR SELECT
USING (true);

-- 4. Create Storage Bucket for Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('love-images', 'love-images', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Storage Policies
DROP POLICY IF EXISTS "Public Select" ON storage.objects;
CREATE POLICY "Public Select"
ON storage.objects FOR SELECT
USING ( bucket_id = 'love-images' );

DROP POLICY IF EXISTS "Public Insert" ON storage.objects;
CREATE POLICY "Public Insert"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'love-images' );

DROP POLICY IF EXISTS "Public Update" ON storage.objects;
CREATE POLICY "Public Update"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'love-images' );
