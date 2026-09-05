import { FileText, Palette, Rocket } from "lucide-react";

const steps = [
  {
    icon: FileText,
    title: "Feed it your knowledge",
    description: "Paste help articles, product FAQs, policies, or a link to your site. That becomes the source of truth.",
  },
  {
    icon: Palette,
    title: "Shape the personality",
    description: "Pick a name, colour and tone of voice so replies sound like your brand, not a generic robot.",
  },
  {
    icon: Rocket,
    title: "Publish and watch",
    description: "Copy the embed snippet onto your site, then follow every conversation from your inbox in real time.",
  },
];

const HowItWorksSection = () => {
  return (
    <section className="py-24 bg-secondary/40 border-y" id="how-it-works">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">How it works</span>
          <h2 className="text-3xl lg:text-5xl font-bold mt-3 mb-4">
            Three steps from docs to
            <span className="text-gradient"> live assistant</span>
          </h2>
        </div>

        <div className="relative grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="hidden md:block absolute top-16 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          {steps.map((step, i) => (
            <div key={step.title} className="relative rounded-2xl border bg-card p-7 text-center shadow-sm">
              <div className="mx-auto h-14 w-14 rounded-2xl gradient-primary flex items-center justify-center mb-5 shadow-glow">
                <step.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-xs font-semibold tracking-widest text-muted-foreground">
                STEP {i + 1}
              </span>
              <h3 className="text-lg font-semibold mt-2 mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
