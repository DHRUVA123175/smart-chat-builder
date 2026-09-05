import { Bot, Brain, BarChart3, Code2, Zap, Shield } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Answers grounded in your content",
    description:
      "Paste docs, drop in a URL, or upload files. Your assistant answers from what you actually published — not guesses.",
    span: "lg:col-span-2",
  },
  {
    icon: Bot,
    title: "Visual flow builder",
    description: "Design conversation paths, fallbacks, and hand-off rules without writing code.",
    span: "",
  },
  {
    icon: Code2,
    title: "One-line embed",
    description: "Copy a single script tag. Works on any website builder.",
    span: "",
  },
  {
    icon: BarChart3,
    title: "See what people really ask",
    description:
      "Track conversation volume, resolution rate, and the questions your assistant could not answer, so you know exactly what to add next.",
    span: "lg:col-span-2",
  },
  {
    icon: Shield,
    title: "Smart escalation",
    description: "Low-confidence answers get routed to a human instead of inventing a reply.",
    span: "",
  },
  {
    icon: Zap,
    title: "Five-minute setup",
    description: "Name it, style it, publish it. No engineering ticket required.",
    span: "",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-24 relative" id="features">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">Platform</span>
          <h2 className="text-3xl lg:text-5xl font-bold mt-3 mb-4">
            Everything you need to build
            <span className="text-gradient"> intelligent support</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            From knowledge base to live assistant — all in one place.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`group relative rounded-2xl border bg-card p-7 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated hover:border-primary/30 ${feature.span}`}
            >
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center mb-5 group-hover:shadow-glow transition-shadow">
                  <feature.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
