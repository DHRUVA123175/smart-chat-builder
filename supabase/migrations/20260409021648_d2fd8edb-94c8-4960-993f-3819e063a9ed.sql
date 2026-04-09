DROP POLICY IF EXISTS "Users can read own knowledge files" ON storage.objects;
DROP POLICY IF EXISTS "Users can read own scoped knowledge files" ON storage.objects;

-- Ensure only the correctly scoped policy exists
CREATE POLICY "Users read own knowledge files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'knowledge-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);