import { Button } from "@/components/ui/button";
import { Bot, Sparkles, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const stats = [
  { value: "80%", label: "faster first replies" },
  { value: "24/7", label: "always-on coverage" },
  { value: "5 min", label: "to go live" },
];

const logos = ["Northwind", "Lumen Labs", "Corepay", "Studio Ohm", "Fernway", "Kite & Co"];

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28">
      <div className="absolute inset-0 gradient-surface" />
      <div className="absolute inset-0 gradient-aurora animate-aurora" />
      <div className="absolute inset-0 grid-pattern" />

      <div className="container relative z-10 mx-auto px-4">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary mb-8 animate-fade-in-up">
            <Sparkles className="h-4 w-4" />
            AI support agents, trained on your own content
          </div>

          <h1
            className="text-5xl lg:text-7xl font-bold tracking-tight mb-6 animate-fade-in-up"
            style={{ animationDelay: "0.08s" }}
          >
            Support that answers
            <span className="block text-gradient">before you wake up</span>
          </h1>

          <p
            className="text-lg lg:text-xl text-muted-foreground max-w-2xl mb-10 animate-fade-in-up"
            style={{ animationDelay: "0.16s" }}
          >
            Upload your docs, pick a tone, and drop one line of code on your site. SupportMind
            handles the repetitive questions and hands the tricky ones to your team.
          </p>

          <div
            className="flex flex-col sm:flex-row gap-4 animate-fade-in-up"
            style={{ animationDelay: "0.24s" }}
          >
            <Button variant="hero" size="lg" className="text-base px-8 py-6" asChild>
              <Link to="/signup">
                Start building free
                <ArrowRight className="ml-1 h-5 w-5" />
              </Link>
            </Button>
            <Button variant="hero-outline" size="lg" className="text-base px-8 py-6" asChild>
              <Link to="/login">See a live demo</Link>
            </Button>
          </div>

          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> No card required</span>
            <span className="inline-flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-primary" /> Live in under five minutes</span>
          </div>

          {/* Chat preview */}
          <div
            className="mt-16 w-full max-w-2xl animate-fade-in-up"
            style={{ animationDelay: "0.36s" }}
          >
            <div className="rounded-3xl border bg-card shadow-elevated overflow-hidden border-gradient">
              <div className="gradient-primary px-4 py-3 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <span className="block text-primary-foreground font-medium text-sm leading-tight">SupportMind Assistant</span>
                  <span className="block text-primary-foreground/70 text-[11px]">Online · replies instantly</span>
                </div>
                <div className="ml-auto flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
                  <div className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
                  <div className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
                </div>
              </div>
              <div className="p-5 space-y-3 text-left">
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
                    Sure! Go to Settings → Security → Reset Password. Want me to send the link?
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="h-7 w-7 rounded-full gradient-primary flex-shrink-0 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-typing-dot" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-typing-dot" style={{ animationDelay: "0.15s" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-typing-dot" style={{ animationDelay: "0.3s" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div
            className="mt-14 grid grid-cols-3 gap-4 w-full max-w-2xl animate-fade-in-up"
            style={{ animationDelay: "0.44s" }}
          >
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border bg-card/60 glass px-4 py-5">
                <div className="text-2xl lg:text-3xl font-bold text-gradient font-display">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Logo marquee */}
      <div className="relative z-10 mt-16 overflow-hidden">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground mb-6">
          Built for teams that answer a lot of questions
        </p>
        <div className="flex w-max animate-marquee gap-14 opacity-60">
          {[...logos, ...logos].map((name, i) => (
            <span key={`${name}-${i}`} className="font-display text-lg font-semibold whitespace-nowrap">
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
