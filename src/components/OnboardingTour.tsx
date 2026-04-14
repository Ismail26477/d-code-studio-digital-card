import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, ChevronRight, ChevronLeft, CreditCard, Share2, Users, BarChart3, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  {
    title: "Welcome to D-Code Studio! 👋",
    description: "Let's walk you through the key features of your digital business card platform.",
    icon: Sparkles,
    path: "/dashboard",
  },
  {
    title: "Create Your Card",
    description: "Design a stunning digital business card with templates, colors, and your professional details.",
    icon: CreditCard,
    path: "/my-card",
  },
  {
    title: "Share Instantly",
    description: "Share your card via QR code, direct link, or download as a vCard file for instant contact saving.",
    icon: Share2,
    path: "/my-card",
  },
  {
    title: "Manage Contacts",
    description: "All leads from your card appear here. Add notes, tags, and organize your network effectively.",
    icon: Users,
    path: "/contacts",
  },
  {
    title: "Track Performance",
    description: "See how your card is performing — views, clicks, and lead submissions over time.",
    icon: BarChart3,
    path: "/analytics",
  },
];

export default function OnboardingTour() {
  const [step, setStep] = useState(0);
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const seen = localStorage.getItem("onboarding_complete");
    if (!seen) setShow(true);
  }, []);

  const close = () => {
    setShow(false);
    localStorage.setItem("onboarding_complete", "true");
  };

  const next = () => {
    if (step < steps.length - 1) {
      const nextStep = step + 1;
      setStep(nextStep);
      navigate(steps[nextStep].path);
    } else {
      close();
      navigate("/dashboard");
    }
  };

  const prev = () => {
    if (step > 0) {
      const prevStep = step - 1;
      setStep(prevStep);
      navigate(steps[prevStep].path);
    }
  };

  if (!show) return null;

  const current = steps[step];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-card border rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Progress */}
        <div className="flex gap-1 p-4 pb-0">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Icon className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold font-display mb-2">{current.title}</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">{current.description}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between p-4 pt-0">
          <button onClick={close} className="text-sm text-muted-foreground hover:text-foreground transition">
            Skip tour
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <Button variant="outline" size="sm" onClick={prev}>
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </Button>
            )}
            <Button size="sm" onClick={next}>
              {step === steps.length - 1 ? "Get Started" : "Next"}
              {step < steps.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
            </Button>
          </div>
        </div>

        {/* Step counter */}
        <div className="text-center pb-4">
          <span className="text-xs text-muted-foreground">{step + 1} of {steps.length}</span>
        </div>
      </div>
    </div>
  );
}
