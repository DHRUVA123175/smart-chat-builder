-- ============================================================
-- 1. FIX CONVERSATIONS: Remove permissive policies, add scoped ones
-- ============================================================

-- Drop overly permissive policies
DROP POLICY IF EXISTS "Anyone can insert conversations" ON public.conversations;
DROP POLICY IF EXISTS "Anyone can update conversations" ON public.conversations;

-- Only service role (edge functions) can insert conversations
CREATE POLICY "Service role can insert conversations"
ON public.conversations FOR INSERT
TO service_role
WITH CHECK (true);

-- Only service role can update conversations  
CREATE POLICY "Service role can update conversations"
ON public.conversations FOR UPDATE
TO service_role
USING (true);

-- Owners can also update their own chatbot conversations
CREATE POLICY "Owners can update own chatbot conversations"
ON public.conversations FOR UPDATE
TO authenticated
USING (EXISTS (
  SELECT 1 FROM chatbots
  WHERE chatbots.id = conversations.chatbot_id
  AND chatbots.user_id = auth.uid()
));

-- ============================================================
-- 2. FIX MESSAGES: Remove permissive insert, scope to service role
-- ============================================================

DROP POLICY IF EXISTS "Anyone can insert messages" ON public.messages;

CREATE POLICY "Service role can insert messages"
ON public.messages FOR INSERT
TO service_role
WITH CHECK (true);

-- ============================================================
-- 3. FIX STORAGE: Scope knowledge-files to user folders
-- ============================================================

-- Drop existing overly permissive storage policies
DROP POLICY IF EXISTS "Authenticated users can read knowledge files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload knowledge files" ON storage.objects;
DROP POLICY IF EXISTS "Users can read own knowledge files" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload knowledge files" ON storage.objects;

-- Scoped SELECT: users can only read files in their own folder
CREATE POLICY "Users can read own knowledge files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'knowledge-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Scoped INSERT: users can only upload to their own folder
CREATE POLICY "Users can upload own knowledge files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'knowledge-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Scoped UPDATE
CREATE POLICY "Users can update own knowledge files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'knowledge-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Scoped DELETE
CREATE POLICY "Users can delete own knowledge files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'knowledge-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- ============================================================
-- 4. RATE LIMITING: prevent message spam from widget
-- ============================================================

CREATE OR REPLACE FUNCTION public.check_message_rate_limit(p_conversation_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    SELECT COUNT(*) FROM public.messages
    WHERE conversation_id = p_conversation_id
    AND created_at > now() - interval '1 minute'
  ) < 20
$$;

-- ============================================================
-- 5. ADD CONVERSATION RATE LIMIT: max 10 new conversations per session per hour
-- ============================================================

CREATE OR REPLACE FUNCTION public.check_conversation_rate_limit(p_session_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    SELECT COUNT(*) FROM public.conversations
    WHERE session_id = p_session_id
    AND created_at > now() - interval '1 hour'
  ) < 10
$$;