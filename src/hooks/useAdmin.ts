import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const useIsAdmin = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user!.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });
};

export const useAdminStats = () => {
  const { data: isAdmin } = useIsAdmin();
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [
        { count: totalUsers },
        { count: totalChatbots },
        { count: totalConversations },
        { count: liveChatbots },
      ] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("chatbots").select("*", { count: "exact", head: true }),
        supabase.from("conversations").select("*", { count: "exact", head: true }),
        supabase.from("chatbots").select("*", { count: "exact", head: true }).eq("is_live", true),
      ]);
      return {
        totalUsers: totalUsers || 0,
        totalChatbots: totalChatbots || 0,
        totalConversations: totalConversations || 0,
        liveChatbots: liveChatbots || 0,
      };
    },
    enabled: !!isAdmin,
    refetchInterval: 30000,
  });
};

export const useAdminUsers = () => {
  const { data: isAdmin } = useIsAdmin();
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!isAdmin,
  });
};

export const useAdminChatbots = () => {
  const { data: isAdmin } = useIsAdmin();
  return useQuery({
    queryKey: ["admin-chatbots"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chatbots")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!isAdmin,
  });
};
