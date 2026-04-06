import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bot, ArrowRight, ArrowLeft } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Signup = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { signUp, user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [useCase, setUseCase] = useState("");
  const [botName, setBotName] = useState("");
  const [tone, setTone] = useState("friendly");
  const [brandColor, setBrandColor] = useState("#6366f1");

  if (user) return <Navigate to="/dashboard" replace />;

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    // Wait for session to be ready, then save profile + create first chatbot
    const waitForSession = async () => {
      for (let i = 0; i < 20; i++) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) return session;
        await new Promise((r) => setTimeout(r, 300));
      }
      return null;
    };

    const session = await waitForSession();
    if (session) {
      // Update profile with business info
      await supabase.from("profiles").update({
        business_name: businessName || null,
        industry: industry || null,
        use_case: useCase || null,
        display_name: fullName,
      }).eq("user_id", session.user.id);

      // Create first chatbot if name provided
      if (botName.trim()) {
        await supabase.from("chatbots").insert({
          user_id: session.user.id,
          name: botName.trim(),
          tone,
          brand_color: brandColor,
        });
      }

      toast.success("Account created! Welcome to SupportMind AI.");
      navigate("/dashboard");
    } else {
      toast.success("Account created! Please check your email to confirm.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center p-12">
        <div className="max-w-md text-primary-foreground">
          <div className="h-12 w-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center mb-8">
            <Bot className="h-7 w-7 text-primary-foreground" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Get started with SupportMind AI</h2>
          <p className="text-primary-foreground/80">
            Set up your AI-powered support agent in just a few steps. No credit card required.
          </p>
          <div className="flex gap-2 mt-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-2 rounded-full transition-all ${s === step ? "w-8 bg-primary-foreground" : "w-2 bg-primary-foreground/30"}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">SupportMind AI</span>
          </div>

          {step === 1 && (
            <div>
              <h1 className="text-2xl font-bold mb-2">Create your account</h1>
              <p className="text-muted-foreground mb-8">Step 1 of 3 — Account details</p>
              <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input placeholder="Jane Smith" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                </div>
                <Button variant="hero" className="w-full" type="submit">
                  Continue <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="text-2xl font-bold mb-2">About your business</h1>
              <p className="text-muted-foreground mb-8">Step 2 of 3 — Business info</p>
              <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} className="space-y-4">
                <div className="space-y-2">
                  <Label>Business Name</Label>
                  <Input placeholder="Acme Inc." value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Industry</Label>
                  <Select value={industry} onValueChange={setIndustry}>
                    <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="saas">SaaS / Software</SelectItem>
                      <SelectItem value="ecommerce">E-commerce</SelectItem>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Primary Use Case</Label>
                  <Select value={useCase} onValueChange={setUseCase}>
                    <SelectTrigger><SelectValue placeholder="Select use case" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="support">Customer Support</SelectItem>
                      <SelectItem value="sales">Sales Assistant</SelectItem>
                      <SelectItem value="faq">FAQ Bot</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" type="button" onClick={() => setStep(1)}>
                    <ArrowLeft className="mr-1 h-4 w-4" /> Back
                  </Button>
                  <Button variant="hero" className="flex-1" type="submit">
                    Continue <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="text-2xl font-bold mb-2">Customize your bot</h1>
              <p className="text-muted-foreground mb-8">Step 3 of 3 — Chatbot settings</p>
              <form onSubmit={handleFinish} className="space-y-4">
                <div className="space-y-2">
                  <Label>Chatbot Name</Label>
                  <Input placeholder="Support Assistant" value={botName} onChange={(e) => setBotName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Tone</Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="friendly">Friendly</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="concise">Concise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Brand Color</Label>
                  <div className="flex gap-3">
                    {["#6366f1", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"].map((c) => (
                      <button key={c} className={`h-8 w-8 rounded-full border-2 transition-colors ${brandColor === c ? "border-foreground" : "border-transparent hover:border-foreground/30"}`} style={{ backgroundColor: c }} type="button" onClick={() => setBrandColor(c)} />
                    ))}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" type="button" onClick={() => setStep(2)}>
                    <ArrowLeft className="mr-1 h-4 w-4" /> Back
                  </Button>
                  <Button variant="hero" className="flex-1" type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Launch Dashboard"} <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </form>
            </div>
          )}

          <p className="text-sm text-muted-foreground text-center mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
