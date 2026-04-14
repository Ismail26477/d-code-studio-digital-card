import { useState } from "react";
import { CheckCircle2, XCircle, Crown, Zap, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { SectionGuide } from "@/components/SectionGuide";

const plans = [
  {
    name: "Enterprise Lite Plan",
    desc: "Customize, brand, and analyze your cards",
    price: "INR 423 /-",
    billing: "Billed Annually",
    features: [
      { text: "Create Upto 1 card", included: true },
      { text: "500 Card Shares", included: true },
      { text: "100 Paper Card Scans", included: true },
      { text: "Customizable subdomain", included: true },
      { text: "Enterprise Grade Security", included: true },
      { text: "Custom Email Signatures", included: true },
      { text: "Standard Analytics", included: true },
      { text: "Create your own card template", included: true },
      { text: "CRM Integrations", included: false },
      { text: "Outlook Integration", included: false },
      { text: "Access to all leads & connections", included: false },
      { text: "Advanced Analytics", included: false },
    ],
  },
  {
    name: "Enterprise Standard Plan",
    desc: "Do more with better integrations",
    price: "INR 2500 /-",
    billing: "Billed Annually",
    popular: true,
    features: [
      { text: "Create Upto 3 cards", included: true },
      { text: "1000 Card Shares", included: true },
      { text: "500 Paper Card Scans", included: true },
      { text: "CRM Integrations", included: true },
      { text: "Outlook Integration", included: true },
      { text: "Customizable subdomain", included: true },
      { text: "Access to all leads & connections", included: true },
      { text: "Enterprise Grade Security", included: true },
      { text: "Custom Email Signatures", included: true },
      { text: "Standard Analytics", included: true },
      { text: "Create your own card template", included: true },
      { text: "Advanced Analytics", included: false },
    ],
  },
  {
    name: "Enterprise Premium Plan",
    desc: "Advanced security, integration, and auth",
    price: "INR 6000 /-",
    billing: "Billed Annually",
    features: [
      { text: "Create Upto 3 cards", included: true },
      { text: "5000 Card Shares", included: true },
      { text: "1000 Paper Card Scans", included: true },
      { text: "CRM Integrations", included: true },
      { text: "Outlook Integration", included: true },
      { text: "Customizable subdomain", included: true },
      { text: "Access to all leads & connections", included: true },
      { text: "Enterprise Grade Security", included: true },
      { text: "Custom Email Signatures", included: true },
      { text: "Standard Analytics", included: true },
      { text: "Advanced Analytics", included: true },
      { text: "Email & Online Support", included: true },
    ],
  },
  {
    name: "Large Enterprises",
    desc: "For more than 50 users, contact us",
    price: "Contact Us",
    billing: "",
    features: [
      { text: "Create Upto 3 cards", included: true },
      { text: "5000 Card Shares", included: true },
      { text: "1000 Paper Card Scans", included: true },
      { text: "CRM Integrations", included: true },
      { text: "Outlook Integration", included: true },
      { text: "Customizable subdomain", included: true },
      { text: "Access to all leads & connections", included: true },
      { text: "Enterprise Grade Security", included: true },
      { text: "Custom Email Signatures", included: true },
      { text: "Standard Analytics", included: true },
      { text: "Advanced Analytics", included: true },
      { text: "Create your own card template", included: true },
    ],
  },
];

const billingFaqs = [
  { q: "Can I switch plans at any time?", a: "Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately." },
  { q: "Is there a free trial?", a: "You can continue using the Free Plan indefinitely. Upgrade when you need more features." },
  { q: "What payment methods do you accept?", a: "We accept all major credit/debit cards, UPI, and net banking via our secure payment gateway." },
  { q: "Can I get a refund?", a: "We offer a 14-day money-back guarantee on all paid plans, no questions asked." },
  { q: "Do prices include taxes?", a: "No, local taxes (GST) are applied separately at checkout based on your location." },
];

const billingGuideSteps = [
  { title: "Choose Your Plan", description: "Compare features across plans and pick the one that fits your needs. Start with Free and upgrade anytime.", icon: Crown },
  { title: "Flexible Billing", description: "All paid plans are billed annually. You can switch plans or cancel at any time.", icon: Zap },
];

export default function Billing() {
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="page-container animate-fade-in">
      <SectionGuide sectionKey="billing" steps={billingGuideSteps} />

      {/* Current Plan Banner */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Crown className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold">Current Plan: <span className="text-primary">Free Plan</span></p>
            <p className="text-xs text-muted-foreground">1 card · Basic analytics · Limited shares</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="text-center">
            <p className="text-lg font-bold text-foreground">1/1</p>
            <p>Cards Used</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-foreground">42/500</p>
            <p>Shares Used</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-foreground">12/100</p>
            <p>Scans Used</p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-semibold text-warning uppercase">Pricing for Everyone</p>
        <h1 className="text-2xl font-bold font-display mt-1">Choose your Plan</h1>
        <p className="text-sm text-muted-foreground">*Local Taxes are extra wherever applicable</p>
      </div>

      {/* Billing toggle */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setBillingCycle("annual")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${billingCycle === "annual" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
        >
          Annual <span className="text-[10px] ml-1 opacity-70">Save 20%</span>
        </button>
        <button
          onClick={() => setBillingCycle("monthly")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${billingCycle === "monthly" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
        >
          Monthly
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {plans.map(plan => (
          <div key={plan.name} className={`bg-card rounded-xl border p-5 flex flex-col relative ${plan.popular ? "ring-2 ring-primary" : ""}`}>
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
              </div>
            )}
            <h3 className="font-bold font-display">{plan.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">{plan.desc}</p>
            <div className="mt-4 mb-1">
              <span className="text-2xl font-bold font-display">{plan.price}</span>
            </div>
            {plan.billing && <p className="text-xs text-warning font-semibold mb-4">({plan.billing})</p>}
            <hr className="mb-4" />
            <ul className="space-y-2 flex-1">
              {plan.features.map(f => (
                <li key={f.text} className="flex items-start gap-2 text-sm">
                  {f.included ? (
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  )}
                  {f.text}
                </li>
              ))}
            </ul>
            <Button
              className="mt-5 w-full"
              variant={plan.name === "Large Enterprises" ? "destructive" : "default"}
              onClick={() => toast.success(`${plan.name === "Large Enterprises" ? "Sales team will contact you" : "Upgrade request sent!"}`)}
            >
              {plan.name === "Large Enterprises" ? "Contact Sales" : "Upgrade"}
            </Button>
          </div>
        ))}
      </div>

      <div className="text-center mt-6 mb-8">
        <button className="text-sm text-primary font-medium hover:underline">→ Continue with Free Plan</button>
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto">
        <h2 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" /> Billing FAQ
        </h2>
        <div className="space-y-2">
          {billingFaqs.map((f, i) => (
            <div key={i} className="bg-card rounded-xl border overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <span className="text-sm font-medium">{f.q}</span>
                {openFaq === i ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
              </button>
              {openFaq === i && (
                <div className="px-4 pb-4">
                  <p className="text-sm text-muted-foreground">{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
