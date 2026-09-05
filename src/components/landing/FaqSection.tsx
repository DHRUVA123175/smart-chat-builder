import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Do I need any coding skills?",
    a: "No. You create the assistant in the dashboard and paste one short snippet into your website. If you can add a tracking code, you can add this.",
  },
  {
    q: "Where do the answers come from?",
    a: "Only from the knowledge you add — pasted text, uploaded documents, or a page you link. If something is missing, the assistant says it is unsure and offers a hand-off instead of inventing an answer.",
  },
  {
    q: "What happens when it cannot answer?",
    a: "The conversation is flagged as escalated and appears in your inbox so a person can step in. You also get a list of unanswered questions to improve your knowledge base.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes. Move between Starter, Pro and Business at any time; your assistants and conversation history stay exactly where they are.",
  },
  {
    q: "Is my data private?",
    a: "Your knowledge base and conversations are tied to your account and protected by row-level access rules, so other customers can never read them.",
  },
];

const FaqSection = () => {
  return (
    <section className="py-24 bg-secondary/40 border-t" id="faq">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">FAQ</span>
            <h2 className="text-3xl lg:text-5xl font-bold mt-3">
              Questions, <span className="text-gradient">answered</span>
            </h2>
          </div>

          <Accordion type="single" collapsible className="rounded-2xl border bg-card px-6">
            {faqs.map((faq) => (
              <AccordionItem key={faq.q} value={faq.q}>
                <AccordionTrigger className="text-left text-base font-medium">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
