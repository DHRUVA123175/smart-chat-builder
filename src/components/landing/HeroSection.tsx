import { Button } from "@/components/ui/button";
import { Bot, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-32">
      {/* Background decoration */}
      <div className="absolute inset-0 gradient-surface" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
      
      <div className="container relative z-10 mx-auto px-4">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary mb-8 animate-fade-in-up">
            <Sparkles className="h-4 w-4" />
            AI-Powered Customer Support
          </div>

          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            Build Smart Support
            <span className="block text-gradient">Chatbots in Minutes</span>
          </h1>

          <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl mb-10 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            Deploy AI-powered customer support agents trained on your knowledge base. 
            No coding required. Reduce response time by 80% and delight your customers 24/7.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <Button variant="hero" size="lg" className="text-base px-8 py-6" asChild>
              <Link to="/signup">
                Get Started Free
                <ArrowRight className="ml-1 h-5 w-5" />
              </Link>
            </Button>
            <Button variant="hero-outline" size="lg" className="text-base px-8 py-6" asChild>
              <Link to="/login">View Demo</Link>
            </Button>
          </div>

          {/* Floating chat preview */}
          <div className="mt-16 w-full max-w-2xl animate-fade-in-up animate-float" style={{ animationDelay: "0.4s" }}>
            <div className="rounded-2xl border bg-card shadow-lg overflow-hidden">
              <div className="gradient-primary px-4 py-3 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-primary-foreground font-medium text-sm">SupportMind Assistant</span>
                <div className="ml-auto flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
                  <div className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
                  <div className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex gap-3">
                  <div className="h-7 w-7 rounded-full gradient-primary flex-shrink-0 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm max-w-xs">
                    Hi! 👋 I'm your AI assistant. How can I help you today?
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <div className="gradient-primary rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-primary-foreground max-w-xs">
                    How do I reset my password?
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="h-7 w-7 rounded-full gradient-primary flex-shrink-0 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm max-w-xs">
                    Sure! Go to Settings → Security → Reset Password. Need more help?
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
