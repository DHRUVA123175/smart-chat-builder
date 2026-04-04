import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface Chatbot {
  id: string;
  user_id: string;
  name: string;
  system_prompt: string | null;
  tone: string | null;
  brand_color: string | null;
  avatar_url: string | null;
  is_live: boolean | null;
  flow_data: any;
  created_at: string;
  updated_at: string;
}

export const useChatbots = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["chatbots"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chatbots")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Chatbot[];
    },
    enabled: !!user,
  });
};

export const useChatbot = (id: string | undefined) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["chatbot", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chatbots")
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data as Chatbot;
    },
    enabled: !!user && !!id,
  });
};

export const useCreateChatbot = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (data: { name: string; tone?: string; brand_color?: string }) => {
      const { data: chatbot, error } = await supabase
        .from("chatbots")
        .insert({ ...data, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return chatbot as Chatbot;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatbots"] });
      toast.success("Chatbot created!");
    },
    onError: (e) => toast.error(e.message),
  });
};

export const useUpdateChatbot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Chatbot> & { id: string }) => {
      const { error } = await supabase
        .from("chatbots")
        .update(data)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["chatbots"] });
      queryClient.invalidateQueries({ queryKey: ["chatbot", vars.id] });
      toast.success("Chatbot updated!");
    },
    onError: (e) => toast.error(e.message),
  });
};

export const useDeleteChatbot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("chatbots").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatbots"] });
      toast.success("Chatbot deleted!");
    },
    onError: (e) => toast.error(e.message),
  });
};

export const useKnowledgeChunks = (chatbotId: string | undefined) => {
  return useQuery({
    queryKey: ["knowledge", chatbotId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("knowledge_chunks")
        .select("*")
        .eq("chatbot_id", chatbotId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!chatbotId,
  });
};

export const useAddKnowledge = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { chatbot_id: string; content: string; source_type: string; source_name: string }) => {
      const { error } = await supabase.from("knowledge_chunks").insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge"] });
      toast.success("Knowledge added!");
    },
    onError: (e) => toast.error(e.message),
  });
};

export const useDeleteKnowledge = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("knowledge_chunks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge"] });
      toast.success("Knowledge removed!");
    },
    onError: (e) => toast.error(e.message),
  });
};

export const useConversations = (chatbotId?: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["conversations", chatbotId],
    queryFn: async () => {
      let query = supabase.from("conversations").select("*").order("created_at", { ascending: false });
      if (chatbotId) query = query.eq("chatbot_id", chatbotId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
};

export const useAnalytics = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const { data: chatbots } = await supabase.from("chatbots").select("id");
      const chatbotIds = chatbots?.map((c) => c.id) || [];
      if (chatbotIds.length === 0) return { total: 0, escalated: 0, conversations: [], daily: [] };

      const { data: conversations } = await supabase
        .from("conversations")
        .select("*")
        .in("chatbot_id", chatbotIds)
        .order("created_at", { ascending: false });

      const convs = conversations || [];
      const escalated = convs.filter((c) => c.escalated).length;

      // Group by day for last 30 days
      const daily: { date: string; count: number }[] = [];
      const now = new Date();
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0];
        const count = convs.filter((c) => c.created_at.startsWith(dateStr)).length;
        daily.push({ date: dateStr, count });
      }

      return { total: convs.length, escalated, conversations: convs, daily };
    },
    enabled: !!user,
  });
};
