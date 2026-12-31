-- The app only talks to Supabase from the server with the service-role key, which
-- bypasses row-level security. Nothing needs the public (anon) key, so remove its access.
-- Run once in the Supabase SQL editor, after deploying the matching app version.
BEGIN;

DO $$
DECLARE
  t TEXT;
  p RECORD;
BEGIN
  FOREACH t IN ARRAY ARRAY['users', 'appreciations', 'return_messages', 'organizations', 'organization_staff']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t
    LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, t);
    END LOOP;
  END LOOP;
END $$;

-- Image links keep working because the bucket is public. This stops anyone
-- listing, uploading or overwriting files without going through the app.
DROP POLICY IF EXISTS "Public Select" ON storage.objects;
DROP POLICY IF EXISTS "Public Insert" ON storage.objects;
DROP POLICY IF EXISTS "Public Update" ON storage.objects;

COMMIT;
