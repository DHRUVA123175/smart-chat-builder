import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Bot, Plus, MoreVertical, Trash2, Settings, Power, PowerOff } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";
import { useChatbots, useCreateChatbot, useDeleteChatbot, useUpdateChatbot } from "@/hooks/useChatbots";

const ChatbotsPage = () => {
  const { data: chatbots = [], isLoading } = useChatbots();
  const createChatbot = useCreateChatbot();
  const deleteChatbot = useDeleteChatbot();
  const updateChatbot = useUpdateChatbot();
  const [newName, setNewName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCreate = () => {
    if (!newName.trim()) return;
    createChatbot.mutate({ name: newName }, {
      onSuccess: () => {
        setNewName("");
        setDialogOpen(false);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Chatbots</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="hero" size="sm">
              <Plus className="h-4 w-4 mr-1" /> New Chatbot
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Chatbot</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Chatbot Name</Label>
                <Input placeholder="e.g. Sales Assistant" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              <Button variant="hero" className="w-full" onClick={handleCreate} disabled={createChatbot.isPending}>
                {createChatbot.isPending ? "Creating..." : "Create Chatbot"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {chatbots.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
          <div className="h-16 w-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
            <Bot className="h-8 w-8 text-primary-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No chatbots yet</h3>
          <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
            Create your first AI-powered chatbot to start automating customer support.
          </p>
          <Button variant="hero" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Create Your First Chatbot
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {chatbots.map((bot) => (
            <div key={bot.id} className="rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: bot.brand_color || "#6366f1" }}>
                    <Bot className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{bot.name}</h3>
                    <span className={`text-xs font-medium ${bot.is_live ? "text-green-600" : "text-muted-foreground"}`}>
                      {bot.is_live ? "● Live" : "○ Offline"}
                    </span>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => updateChatbot.mutate({ id: bot.id, is_live: !bot.is_live })}>
                      {bot.is_live ? <PowerOff className="h-4 w-4 mr-2" /> : <Power className="h-4 w-4 mr-2" />}
                      {bot.is_live ? "Go Offline" : "Go Live"}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive" onClick={() => deleteChatbot.mutate(bot.id)}>
                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-xs text-muted-foreground mb-4 capitalize">Tone: {bot.tone} • {bot.brand_color}</p>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link to={`/dashboard/chatbots/${bot.id}`}>
                  <Settings className="h-4 w-4 mr-1" /> Configure
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatbotsPage;
