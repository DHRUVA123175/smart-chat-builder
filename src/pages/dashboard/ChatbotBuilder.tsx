import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, Plus, Trash2, FileText, Globe, Upload, GripVertical, ArrowDown, AlertTriangle, MessageSquare, Bot as BotIcon, Code, Eye, Power, PowerOff } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useChatbot, useUpdateChatbot, useKnowledgeChunks, useAddKnowledge, useDeleteKnowledge } from "@/hooks/useChatbots";
import TestChatPanel from "@/components/chatbot/TestChatPanel";
import { toast } from "sonner";

interface FlowNode {
  id: string;
  type: "trigger" | "response" | "fallback" | "condition";
  label: string;
  content: string;
  x: number;
  y: number;
}

interface FlowEdge {
  id: string;
  from: string;
  to: string;
}

const ChatbotBuilder = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: chatbot, isLoading } = useChatbot(id);
  const updateChatbot = useUpdateChatbot();
  const { data: chunks = [] } = useKnowledgeChunks(id);
  const addKnowledge = useAddKnowledge();
  const deleteKnowledge = useDeleteKnowledge();

  const [name, setName] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [tone, setTone] = useState("friendly");
  const [brandColor, setBrandColor] = useState("#6366f1");
  const [isLive, setIsLive] = useState(false);
  const [nodes, setNodes] = useState<FlowNode[]>([]);
  const [edges, setEdges] = useState<FlowEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [knowledgeText, setKnowledgeText] = useState("");
  const [knowledgeUrl, setKnowledgeUrl] = useState("");
  const [crawling, setCrawling] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize from chatbot data
  if (chatbot && !initialized) {
    setName(chatbot.name);
    setSystemPrompt(chatbot.system_prompt || "");
    setTone(chatbot.tone || "friendly");
    setBrandColor(chatbot.brand_color || "#6366f1");
    setIsLive(chatbot.is_live || false);
    const fd = chatbot.flow_data as any;
    if (fd?.nodes?.length) {
      setNodes(fd.nodes);
      setEdges(fd.edges || []);
    } else {
      // Default flow
      setNodes([
        { id: "1", type: "trigger", label: "User Message", content: "When user sends a message", x: 50, y: 50 },
        { id: "2", type: "response", label: "AI Response", content: "Generate AI response using knowledge base", x: 50, y: 170 },
        { id: "3", type: "condition", label: "Confidence Check", content: "If confidence < 0.7", x: 50, y: 290 },
        { id: "4", type: "response", label: "Send Response", content: "Send response to user", x: 250, y: 290 },
        { id: "5", type: "fallback", label: "Escalate", content: "Escalate to human agent or send email", x: 50, y: 410 },
      ]);
      setEdges([
        { id: "e1", from: "1", to: "2" },
        { id: "e2", from: "2", to: "3" },
        { id: "e3", from: "3", to: "4" },
        { id: "e4", from: "3", to: "5" },
      ]);
    }
    setInitialized(true);
  }

  const handleSave = () => {
    if (!id) return;
    updateChatbot.mutate({
      id,
      name,
      system_prompt: systemPrompt,
      tone,
      brand_color: brandColor,
      is_live: isLive,
      flow_data: { nodes, edges },
    });
  };

  const addNode = (type: FlowNode["type"]) => {
    const newNode: FlowNode = {
      id: Date.now().toString(),
      type,
      label: type === "trigger" ? "User Says" : type === "response" ? "Bot Replies" : type === "fallback" ? "Fallback" : "Condition",
      content: "",
      x: 50,
      y: (nodes.length) * 120 + 50,
    };
    setNodes([...nodes, newNode]);
  };

  const removeNode = (nodeId: string) => {
    setNodes(nodes.filter((n) => n.id !== nodeId));
    setEdges(edges.filter((e) => e.from !== nodeId && e.to !== nodeId));
    if (selectedNode === nodeId) setSelectedNode(null);
  };

  const handleAddText = () => {
    if (!knowledgeText.trim() || !id) return;
    addKnowledge.mutate({ chatbot_id: id, content: knowledgeText, source_type: "text", source_name: "Manual entry" });
    setKnowledgeText("");
  };

  const handleCrawlUrl = () => {
    if (!knowledgeUrl.trim() || !id) return;
    setCrawling(true);
    // Mock crawling
    setTimeout(() => {
      addKnowledge.mutate({
        chatbot_id: id,
        content: `Content crawled from ${knowledgeUrl}:\n\nThis is simulated crawled content from the website. In production, this would contain the actual text extracted from the URL.`,
        source_type: "url",
        source_name: knowledgeUrl,
      });
      setCrawling(false);
      setKnowledgeUrl("");
      toast.success("Website crawled successfully!");
    }, 2000);
  };

  const knowledgeContext = chunks.map((c) => c.content).join("\n\n");

  const embedCode = `<!-- SupportMind AI Widget -->
<script>
  (function(){
    var s=document.createElement('script');
    s.src='https://cdn.supportmind.ai/widget.js';
    s.setAttribute('data-chatbot-id','${id}');
    s.setAttribute('data-color','${brandColor}');
    s.async=true;
    document.body.appendChild(s);
  })();
</script>`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const nodeColors: Record<string, string> = {
    trigger: "border-blue-400 bg-blue-50",
    response: "border-primary bg-primary/5",
    fallback: "border-orange-400 bg-orange-50",
    condition: "border-yellow-400 bg-yellow-50",
  };

  const nodeIcons: Record<string, any> = {
    trigger: MessageSquare,
    response: BotIcon,
    fallback: AlertTriangle,
    condition: ArrowDown,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/dashboard/chatbots"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-lg font-bold border-none p-0 h-auto focus-visible:ring-0 bg-transparent"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isLive ? "destructive" : "outline"}
            size="sm"
            onClick={() => {
              setIsLive(!isLive);
              if (id) updateChatbot.mutate({ id, is_live: !isLive });
            }}
          >
            {isLive ? <PowerOff className="h-4 w-4 mr-1" /> : <Power className="h-4 w-4 mr-1" />}
            {isLive ? "Go Offline" : "Go Live"}
          </Button>
          <Button variant="hero" size="sm" onClick={handleSave} disabled={updateChatbot.isPending}>
            <Save className="h-4 w-4 mr-1" /> Save
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Builder */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="flow">
            <TabsList className="bg-card border">
              <TabsTrigger value="flow">Flow Editor</TabsTrigger>
              <TabsTrigger value="prompt">System Prompt</TabsTrigger>
              <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
              <TabsTrigger value="deploy">Deploy</TabsTrigger>
            </TabsList>

            <TabsContent value="flow" className="mt-4">
              <div className="rounded-xl border bg-card p-4 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-sm">Conversation Flow</h3>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => addNode("trigger")}>
                      <MessageSquare className="h-3 w-3 mr-1" /> Trigger
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => addNode("response")}>
                      <BotIcon className="h-3 w-3 mr-1" /> Response
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => addNode("condition")}>
                      <ArrowDown className="h-3 w-3 mr-1" /> Condition
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => addNode("fallback")}>
                      <AlertTriangle className="h-3 w-3 mr-1" /> Fallback
                    </Button>
                  </div>
                </div>

                {/* Flow canvas */}
                <div className="relative min-h-[400px] bg-secondary/30 rounded-lg p-4 space-y-2">
                  {nodes.map((node, i) => {
                    const Icon = nodeIcons[node.type] || MessageSquare;
                    const hasEdgeDown = edges.some((e) => e.from === node.id);
                    return (
                      <div key={node.id}>
                        <div
                          className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${nodeColors[node.type]} ${selectedNode === node.id ? "ring-2 ring-primary" : ""}`}
                          onClick={() => setSelectedNode(node.id)}
                        >
                          <GripVertical className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <Input
                              value={node.label}
                              onChange={(e) => setNodes(nodes.map((n) => n.id === node.id ? { ...n, label: e.target.value } : n))}
                              className="text-sm font-medium border-none p-0 h-auto bg-transparent focus-visible:ring-0"
                            />
                            <Input
                              value={node.content}
                              onChange={(e) => setNodes(nodes.map((n) => n.id === node.id ? { ...n, content: e.target.value } : n))}
                              placeholder="Describe this step..."
                              className="text-xs text-muted-foreground border-none p-0 h-auto bg-transparent focus-visible:ring-0 mt-1"
                            />
                          </div>
                          <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0" onClick={(e) => { e.stopPropagation(); removeNode(node.id); }}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        {hasEdgeDown && i < nodes.length - 1 && (
                          <div className="flex justify-center py-1">
                            <ArrowDown className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {nodes.length === 0 && (
                    <div className="text-center text-muted-foreground text-sm py-16">
                      Add nodes to build your conversation flow
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="prompt" className="mt-4">
              <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
                <div>
                  <Label className="text-sm font-semibold">System Prompt</Label>
                  <p className="text-xs text-muted-foreground mb-2">Define your bot's personality, rules, and what it can/can't say.</p>
                  <Textarea
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    rows={8}
                    placeholder="You are a helpful customer support assistant for [Company]. You should..."
                    className="text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm">Tone</Label>
                    <Select value={tone} onValueChange={setTone}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="friendly">Friendly</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="concise">Concise</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">Brand Color</Label>
                    <div className="flex gap-2">
                      {["#6366f1", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"].map((c) => (
                        <button key={c} className={`h-8 w-8 rounded-full border-2 transition-colors ${brandColor === c ? "border-foreground" : "border-transparent hover:border-foreground/30"}`} style={{ backgroundColor: c }} onClick={() => setBrandColor(c)} />
                      ))}
                    </div>
                  </div>
                </div>
                <Button variant="hero" size="sm" onClick={handleSave} disabled={updateChatbot.isPending}>
                  <Save className="h-4 w-4 mr-1" /> Save Changes
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="knowledge" className="mt-4 space-y-4">
              <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
                <h3 className="font-semibold">Add Knowledge</h3>

                {/* Text input */}
                <div className="space-y-2">
                  <Label className="text-sm flex items-center gap-2"><FileText className="h-4 w-4" /> Paste Text</Label>
                  <Textarea value={knowledgeText} onChange={(e) => setKnowledgeText(e.target.value)} rows={4} placeholder="Paste FAQ content, docs, or any text..." className="text-sm" />
                  <Button size="sm" onClick={handleAddText} disabled={!knowledgeText.trim()}>
                    <Plus className="h-4 w-4 mr-1" /> Add Text
                  </Button>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <Label className="text-sm flex items-center gap-2"><Globe className="h-4 w-4" /> Crawl Website URL</Label>
                  <div className="flex gap-2">
                    <Input value={knowledgeUrl} onChange={(e) => setKnowledgeUrl(e.target.value)} placeholder="https://example.com/docs" className="text-sm" />
                    <Button size="sm" onClick={handleCrawlUrl} disabled={!knowledgeUrl.trim() || crawling}>
                      {crawling ? "Crawling..." : "Crawl"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Existing chunks */}
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <h3 className="font-semibold mb-3">Knowledge Base ({chunks.length} items)</h3>
                {chunks.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No knowledge added yet. Add text or crawl a URL above.</p>
                ) : (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {chunks.map((chunk) => (
                      <div key={chunk.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50 text-sm">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {chunk.source_type === "url" ? <Globe className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                            <span className="text-xs font-medium text-muted-foreground">{chunk.source_name}</span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">{chunk.content}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0" onClick={() => deleteKnowledge.mutate(chunk.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="deploy" className="mt-4 space-y-4">
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Code className="h-5 w-5 text-muted-foreground" />
                  <h3 className="font-semibold">Embed Code</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Copy this code and paste it before the closing <code className="bg-secondary px-1 rounded">&lt;/body&gt;</code> tag on your website.
                </p>
                <div className="relative">
                  <pre className="bg-sidebar text-sidebar-foreground p-4 rounded-lg text-xs overflow-x-auto">{embedCode}</pre>
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      navigator.clipboard.writeText(embedCode);
                      toast.success("Embed code copied!");
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>

              {/* Preview */}
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Eye className="h-5 w-5 text-muted-foreground" />
                  <h3 className="font-semibold">Widget Preview</h3>
                </div>
                <div className="relative bg-secondary/30 rounded-lg p-8 min-h-[200px]">
                  <div className="text-center text-sm text-muted-foreground mb-4">Your website content here...</div>
                  {/* Floating widget button */}
                  <div className="absolute bottom-4 right-4">
                    <div className="h-14 w-14 rounded-full shadow-lg flex items-center justify-center cursor-pointer animate-pulse-glow" style={{ backgroundColor: brandColor }}>
                      <MessageSquare className="h-6 w-6 text-primary-foreground" />
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Test Chat */}
        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <h3 className="font-semibold text-sm mb-3">Live Test</h3>
            <TestChatPanel
              systemPrompt={systemPrompt}
              knowledgeContext={knowledgeContext}
              botName={name}
              brandColor={brandColor}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotBuilder;
