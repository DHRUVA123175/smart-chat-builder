
-- Timestamp trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name TEXT,
  business_name TEXT,
  industry TEXT,
  use_case TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Chatbots
CREATE TABLE public.chatbots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL DEFAULT 'My Chatbot',
  system_prompt TEXT DEFAULT 'You are a helpful customer support assistant. Be friendly and concise.',
  tone TEXT DEFAULT 'friendly' CHECK (tone IN ('friendly', 'professional', 'concise')),
  brand_color TEXT DEFAULT '#6366f1',
  avatar_url TEXT,
  is_live BOOLEAN DEFAULT false,
  flow_data JSONB DEFAULT '{"nodes":[],"edges":[]}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.chatbots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own chatbots" ON public.chatbots FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create chatbots" ON public.chatbots FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own chatbots" ON public.chatbots FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own chatbots" ON public.chatbots FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_chatbots_updated_at
  BEFORE UPDATE ON public.chatbots
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Knowledge Chunks
CREATE TABLE public.knowledge_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID REFERENCES public.chatbots(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  source_type TEXT DEFAULT 'text' CHECK (source_type IN ('text', 'pdf', 'url')),
  source_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.knowledge_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own chatbot chunks" ON public.knowledge_chunks
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.chatbots WHERE chatbots.id = chatbot_id AND chatbots.user_id = auth.uid()));
CREATE POLICY "Users can insert chunks for own chatbots" ON public.knowledge_chunks
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.chatbots WHERE chatbots.id = chatbot_id AND chatbots.user_id = auth.uid()));
CREATE POLICY "Users can delete own chatbot chunks" ON public.knowledge_chunks
  FOR DELETE USING (EXISTS (SELECT 1 FROM public.chatbots WHERE chatbots.id = chatbot_id AND chatbots.user_id = auth.uid()));

-- Conversations
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID REFERENCES public.chatbots(id) ON DELETE CASCADE NOT NULL,
  session_id TEXT NOT NULL,
  visitor_name TEXT DEFAULT 'Visitor',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'escalated')),
  escalated BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own chatbot conversations" ON public.conversations
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.chatbots WHERE chatbots.id = chatbot_id AND chatbots.user_id = auth.uid()));
CREATE POLICY "Anyone can insert conversations" ON public.conversations
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update conversations" ON public.conversations
  FOR UPDATE USING (true);

CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Messages
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  confidence_score REAL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own chatbot messages" ON public.messages
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.conversations c
    JOIN public.chatbots b ON b.id = c.chatbot_id
    WHERE c.id = conversation_id AND b.user_id = auth.uid()
  ));
CREATE POLICY "Anyone can insert messages" ON public.messages
  FOR INSERT WITH CHECK (true);

-- Storage bucket for knowledge base files
INSERT INTO storage.buckets (id, name, public) VALUES ('knowledge-files', 'knowledge-files', false);
CREATE POLICY "Users can upload knowledge files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'knowledge-files' AND auth.uid() IS NOT NULL);
CREATE POLICY "Users can view own knowledge files" ON storage.objects
  FOR SELECT USING (bucket_id = 'knowledge-files' AND auth.uid() IS NOT NULL);
