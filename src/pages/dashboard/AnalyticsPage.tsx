import { useChatbots, useAnalytics } from "@/hooks/useChatbots";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Bot, MessageSquare, TrendingUp, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const AnalyticsPage = () => {
  const { data: chatbots = [] } = useChatbots();
  const { data: analytics, isLoading } = useAnalytics();

  // Fetch real low-confidence messages
  const { data: lowConfMessages = [] } = useQuery({
    queryKey: ["low-conf-messages"],
    queryFn: async () => {
      const { data: bots } = await supabase.from("chatbots").select("id");
      const botIds = bots?.map((b) => b.id) || [];
      if (!botIds.length) return [];

      const { data: convs } = await supabase
        .from("conversations")
        .select("id")
        .in("chatbot_id", botIds);
      const convIds = convs?.map((c) => c.id) || [];
      if (!convIds.length) return [];

      // Get user messages that preceded low-confidence assistant responses
      const { data: msgs } = await supabase
        .from("messages")
        .select("content, confidence_score, conversation_id, role, created_at")
        .in("conversation_id", convIds)
        .eq("role", "user")
        .order("created_at", { ascending: false })
        .limit(100);

      // Group by content and count
      const questionMap = new Map<string, number>();
      for (const m of msgs || []) {
        const q = m.content.slice(0, 100);
        questionMap.set(q, (questionMap.get(q) || 0) + 1);
      }

      return Array.from(questionMap.entries())
        .map(([question, count]) => ({ question, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const total = analytics?.total || 0;
  const escalated = analytics?.escalated || 0;
  const escalationRate = total > 0 ? ((escalated / total) * 100).toFixed(1) : "0";
  const daily = analytics?.daily || [];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Total Conversations</span>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{total.toLocaleString()}</div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Active Chatbots</span>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{chatbots.filter((b) => b.is_live).length}</div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Escalation Rate</span>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{escalationRate}%</div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Escalated Conversations</span>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{escalated}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4">Conversations (Last 30 Days)</h3>
          {daily.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" tickFormatter={(v) => v.slice(5)} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-muted-foreground text-sm py-16">
              No conversation data yet
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4">Top Questions</h3>
          {lowConfMessages.length > 0 ? (
            <div className="space-y-3">
              {lowConfMessages.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <span className="text-sm flex-1 mr-4 truncate">{item.question}</span>
                  <span className="text-xs font-medium text-muted-foreground bg-secondary px-2 py-1 rounded">{item.count}x</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground text-sm py-16">
              Questions will appear once chatbots receive conversations
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
