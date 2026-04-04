import { Bot } from "lucide-react";

const FooterSection = () => {
  return (
    <footer className="border-t py-12 bg-secondary/20">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">SupportMind AI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 SupportMind AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
