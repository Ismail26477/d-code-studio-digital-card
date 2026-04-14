import { useState, useEffect } from "react";
import { X, Lightbulb, ChevronRight, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GuideStep {
  title: string;
  description: string;
  icon?: React.ElementType;
}

interface SectionGuideProps {
  sectionKey: string;
  steps: GuideStep[];
  onAction?: () => void;
  actionLabel?: string;
}

export function SectionGuide({ sectionKey, steps, onAction, actionLabel }: SectionGuideProps) {
  const [visible, setVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const storageKey = `guide_dismissed_${sectionKey}`;

  useEffect(() => {
    const dismissed = localStorage.getItem(storageKey);
    if (!dismissed) {
      const timer = setTimeout(() => setVisible(true), 400);
      return () => clearTimeout(timer);
    }
  }, [storageKey]);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(storageKey, "true");
  };

  if (!visible || steps.length === 0) return null;

  const step = steps[currentStep];
  const Icon = step.icon || Lightbulb;
  const isLast = currentStep === steps.length - 1;
  const isFirst = currentStep === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={dismiss} />

      {/* Popup */}
      <div className="relative bg-card border rounded-2xl shadow-2xl w-[90vw] max-w-sm mx-auto overflow-hidden animate-scale-in">
        {/* Progress bar */}
        <div className="flex gap-1 p-3 pb-0">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i <= currentStep ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Close button */}
        <button
          onClick={dismiss}
          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-secondary transition text-muted-foreground hover:text-foreground z-10"
          aria-label="Close guide"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Content */}
        <div className="p-6 pt-4 text-center">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Icon className="h-7 w-7 text-primary" />
          </div>

          <span className="text-[10px] font-semibold uppercase tracking-widest text-primary mb-2 block">
            Tip {currentStep + 1} of {steps.length}
          </span>

          <h2 className="text-lg font-bold font-display mb-2">{step.title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between p-4 pt-0">
          <button
            onClick={dismiss}
            className="text-xs text-muted-foreground hover:text-foreground transition"
          >
            Skip
          </button>

          <div className="flex gap-2">
            {!isFirst && (
              <Button variant="outline" size="sm" onClick={() => setCurrentStep(currentStep - 1)} className="h-8 text-xs gap-1">
                <ChevronLeft className="h-3.5 w-3.5" /> Back
              </Button>
            )}

            {!isLast ? (
              <Button size="sm" onClick={() => setCurrentStep(currentStep + 1)} className="h-8 text-xs gap-1">
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  if (onAction) onAction();
                  dismiss();
                }}
                className="h-8 text-xs"
              >
                {actionLabel || "Got it!"}
              </Button>
            )}
          </div>
        </div>

        {/* Step counter dots */}
        <div className="flex justify-center gap-1.5 pb-4">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentStep(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentStep ? "w-5 bg-primary" : "w-2 bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
