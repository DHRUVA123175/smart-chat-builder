import { useState, useEffect } from "react";
import { useConversations, useChatbots } from "@/hooks/useChatbots";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Bot, User, Clock, AlertTriangle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";

const ConversationsPage = () => {
  const queryClient = useQueryClient();
  const { data: conversations = [], isLoading } = useConversations();
  const { data: chatbots = [] } = useChatbots();
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const { data: messages = [] } = useQuery({
    queryKey: ["conv-messages", selectedConvId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", selectedConvId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!selectedConvId,
  });

  // Real-time: listen for new messages and conversations
  useEffect(() => {
    const channel = supabase
      .channel("conversations-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations" }, () => {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        const newMsg = payload.new as any;
        if (newMsg.conversation_id === selectedConvId) {
          queryClient.invalidateQueries({ queryKey: ["conv-messages", selectedConvId] });
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedConvId, queryClient]);

  const chatbotMap = Object.fromEntries(chatbots.map((b) => [b.id, b]));

  const filteredConvs = conversations.filter((c) => {
    if (!search) return true;
    const bot = chatbotMap[c.chatbot_id];
    return (
      bot?.name.toLowerCase().includes(search.toLowerCase()) ||
      c.visitor_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.session_id.toLowerCase().includes(search.toLowerCase())
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Conversations</h1>

      <div className="grid lg:grid-cols-3 gap-4 h-[calc(100vh-200px)]">
        {/* List */}
        <div className="rounded-xl border bg-card shadow-sm flex flex-col">
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search conversations..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 text-sm" />
            </div>
          </div>
          <ScrollArea className="flex-1">
            {filteredConvs.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-12">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                No conversations yet
              </div>
            ) : (
              <div className="divide-y">
                {filteredConvs.map((conv) => {
                  const bot = chatbotMap[conv.chatbot_id];
                  return (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConvId(conv.id)}
                      className={`w-full text-left p-3 hover:bg-secondary/50 transition-colors ${selectedConvId === conv.id ? "bg-secondary" : ""}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="h-6 w-6 rounded-md flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bot?.brand_color || "#6366f1" }}>
                          <Bot className="h-3 w-3 text-primary-foreground" />
                        </div>
                        <span className="text-sm font-medium truncate flex-1">{bot?.name || "Unknown"}</span>
                        {conv.escalated && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0">Escalated</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="h-3 w-3" />
                        <span className="truncate">{conv.visitor_name || "Visitor"}</span>
                        <span className="ml-auto flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(conv.created_at), "MMM d, HH:mm")}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Thread */}
        <div className="lg:col-span-2 rounded-xl border bg-card shadow-sm flex flex-col">
          {!selectedConvId ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>Select a conversation to view messages</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b flex items-center gap-3">
                {(() => {
                  const conv = conversations.find((c) => c.id === selectedConvId);
                  const bot = conv ? chatbotMap[conv.chatbot_id] : null;
                  return (
                    <>
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: bot?.brand_color || "#6366f1" }}>
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">{bot?.name || "Chatbot"}</h3>
                        <p className="text-xs text-muted-foreground">
                          {conv?.visitor_name || "Visitor"} • {conv ? format(new Date(conv.created_at), "MMM d, yyyy HH:mm") : ""}
                        </p>
                      </div>
                      {conv?.escalated && (
                        <Badge variant="destructive" className="ml-auto">
                          <AlertTriangle className="h-3 w-3 mr-1" /> Escalated
                        </Badge>
                      )}
                    </>
                  );
                })()}
              </div>
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : ""}`}>
                      {msg.role === "assistant" && (
                        <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                      )}
                      <div className={`rounded-2xl px-4 py-2.5 text-sm max-w-[75%] ${msg.role === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-secondary rounded-tl-sm"}`}>
                        {msg.role === "assistant" ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none [&>p]:mb-1 [&>p:last-child]:mb-0">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        ) : (
                          msg.content
                        )}
                        {msg.role === "assistant" && msg.confidence_score !== null && (
                          <div className={`text-[10px] mt-1 opacity-60 ${msg.confidence_score < 0.7 ? "text-destructive" : ""}`}>
                            Confidence: {(msg.confidence_score * 100).toFixed(0)}%
                          </div>
                        )}
                      </div>
                      {msg.role === "user" && (
                        <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                          <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-8">No messages in this conversation</p>
                  )}
                </div>
              </ScrollArea>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConversationsPage;
