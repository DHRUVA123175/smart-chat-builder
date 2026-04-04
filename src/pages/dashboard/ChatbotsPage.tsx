import { Button } from "@/components/ui/button";
import { Bot, Plus } from "lucide-react";

const ChatbotsPage = () => {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Chatbots</h1>
        <Button variant="hero" size="sm">
          <Plus className="h-4 w-4 mr-1" /> New Chatbot
        </Button>
      </div>

      {/* Empty state */}
      <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
        <div className="h-16 w-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
          <Bot className="h-8 w-8 text-primary-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No chatbots yet</h3>
        <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
          Create your first AI-powered chatbot to start automating customer support on your website.
        </p>
        <Button variant="hero">
          <Plus className="h-4 w-4 mr-1" /> Create Your First Chatbot
        </Button>
      </div>
    </div>
  );
};

export default ChatbotsPage;
