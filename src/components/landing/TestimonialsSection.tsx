import { Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "We went from answering the same five questions all day to answering almost none of them. Setup genuinely took an afternoon.",
    name: "Priya Menon",
    role: "Founder, Fernway Studio",
  },
  {
    quote:
      "The escalation rules are the reason we trust it. When it is unsure, it says so and passes the chat to us instead of making something up.",
    name: "Daniel Okafor",
    role: "Head of Support, Corepay",
  },
  {
    quote:
      "The unanswered-questions list quietly turned into our documentation roadmap. That alone paid for it.",
    name: "Sara Lindqvist",
    role: "Operations Lead, Lumen Labs",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">Loved by small teams</span>
          <h2 className="text-3xl lg:text-5xl font-bold mt-3">
            Fewer tickets,
            <span className="text-gradient"> happier customers</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="rounded-2xl border bg-card p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
            >
              <Quote className="h-7 w-7 text-primary/40 mb-4" />
              <blockquote className="text-sm leading-relaxed text-foreground/90">{t.quote}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-semibold">
                  {t.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
