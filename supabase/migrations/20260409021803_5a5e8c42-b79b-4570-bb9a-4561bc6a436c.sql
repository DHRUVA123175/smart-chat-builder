-- Remove old broad storage policy (the one checking only auth.uid() IS NOT NULL)
DO $$
BEGIN
  -- Try to drop by exact name from the old migration
  DROP POLICY IF EXISTS "Users can view own knowledge files" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can read knowledge files" ON storage.objects;
END $$;

-- Block all updates on user_roles (no one should be able to update roles, only insert/delete by admin)
CREATE POLICY "No updates on user_roles"
ON public.user_roles
AS RESTRICTIVE
FOR UPDATE
TO public
USING (false);