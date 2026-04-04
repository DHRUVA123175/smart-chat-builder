import { Button } from "@/components/ui/button";
import { Check, CreditCard } from "lucide-react";

const plans = [
  { name: "Starter", price: "$29", current: true, features: ["1 chatbot", "500 conversations/mo", "Basic analytics"] },
  { name: "Pro", price: "$79", current: false, features: ["5 chatbots", "5,000 conversations/mo", "Advanced analytics", "Priority support"] },
  { name: "Agency", price: "$199", current: false, features: ["Unlimited chatbots", "Unlimited conversations", "White-label", "Dedicated support"] },
];

const BillingPage = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Billing</h1>

      <div className="rounded-xl border bg-card p-6 shadow-sm mb-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-semibold">Current Plan</h3>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">Starter</span>
          <span className="text-muted-foreground">— $29/mo</span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">125 of 500 conversations used this month</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.name} className={`rounded-xl border p-6 ${plan.current ? "border-primary bg-primary/5" : "bg-card"}`}>
            <h3 className="font-semibold mb-1">{plan.name}</h3>
            <div className="text-2xl font-bold mb-4">{plan.price}<span className="text-sm text-muted-foreground font-normal">/mo</span></div>
            <ul className="space-y-2 mb-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="h-3.5 w-3.5 text-primary" /> {f}
                </li>
              ))}
            </ul>
            <Button variant={plan.current ? "outline" : "hero"} size="sm" className="w-full" disabled={plan.current}>
              {plan.current ? "Current Plan" : "Upgrade"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BillingPage;
