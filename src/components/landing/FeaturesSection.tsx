import { Bot, Brain, BarChart3, Code2, Zap, Shield } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Responses",
    description: "GPT-4o understands context and delivers accurate, human-like responses trained on your knowledge base.",
  },
  {
    icon: Bot,
    title: "Visual Flow Builder",
    description: "Drag-and-drop conversation flows with custom nodes, fallbacks, and escalation paths.",
  },
  {
    icon: Zap,
    title: "5-Minute Setup",
    description: "Upload your docs, customize the tone, and deploy. Your chatbot is live in minutes, not weeks.",
  },
  {
    icon: Code2,
    title: "One-Line Embed",
    description: "Copy a single script tag and paste it into your website. Works with any platform.",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    description: "Track conversations, resolution rates, and unanswered questions to continuously improve.",
  },
  {
    icon: Shield,
    title: "Smart Escalation",
    description: "Automatically routes complex queries to human agents when AI confidence is low.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-24 bg-secondary/30" id="features">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Everything you need to build
            <span className="text-gradient"> intelligent support</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            From knowledge base to live chatbot — all the tools in one platform.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="group rounded-xl border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:border-primary/20"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 group-hover:shadow-glow transition-shadow">
                <feature.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
