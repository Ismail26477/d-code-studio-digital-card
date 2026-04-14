import { useState, useEffect, useCallback } from "react";
import { CreditCard, Sparkles, Share2, QrCode, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const slides = [
  {
    icon: CreditCard,
    title: "Create Your Digital Card",
    description: "Design a stunning digital business card that makes a lasting first impression.",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    icon: Sparkles,
    title: "Customize Your Style",
    description: "Choose from 12+ templates, pick your colors, fonts, and make it truly yours.",
    gradient: "from-purple-500 to-pink-600",
  },
  {
    icon: Share2,
    title: "Share Instantly",
    description: "Share via link, QR code, or NFC tap. Your contacts save directly to their phone.",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: QrCode,
    title: "Track & Grow",
    description: "See who views your card, manage leads, and never miss a follow-up.",
    gradient: "from-orange-500 to-red-600",
  },
];

interface FirstTimeCardSliderProps {
  onCreateClick: () => void;
}

export function FirstTimeCardSlider({ onCreateClick }: FirstTimeCardSliderProps) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [animating, setAnimating] = useState(false);

  const goTo = useCallback((index: number, dir: "left" | "right") => {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setCurrent(index);
      setAnimating(false);
    }, 300);
  }, [animating]);

  const next = useCallback(() => {
    goTo((current + 1) % slides.length, "right");
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length, "left");
  }, [current, goTo]);

  // Auto-advance
  useEffect(() => {
    const timer = setInterval(next, 4000);
    return () => clearInterval(timer);
  }, [next]);

  const slide = slides[current];
  const Icon = slide.icon;

  return (
    <div className="max-w-lg mx-auto py-10">
      <div className="relative overflow-hidden rounded-2xl border bg-card shadow-xl">
        {/* Slide content */}
        <div
          className={`p-8 sm:p-12 text-center transition-all duration-300 ease-out ${
            animating
              ? direction === "right"
                ? "opacity-0 translate-x-8"
                : "opacity-0 -translate-x-8"
              : "opacity-100 translate-x-0"
          }`}
        >
          <div className={`mx-auto mb-6 h-20 w-20 rounded-2xl bg-gradient-to-br ${slide.gradient} flex items-center justify-center shadow-lg`}>
            <Icon className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display mb-3 text-foreground">
            {slide.title}
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            {slide.description}
          </p>
        </div>

        {/* Navigation arrows */}
        <button
          onClick={prev}
          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 border shadow-sm hover:bg-background transition-colors"
        >
          <ChevronLeft className="h-4 w-4 text-foreground" />
        </button>
        <button
          onClick={next}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 border shadow-sm hover:bg-background transition-colors"
        >
          <ChevronRight className="h-4 w-4 text-foreground" />
        </button>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-5">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i, i > current ? "right" : "left")}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === current ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30"
            }`}
          />
        ))}
      </div>

      {/* CTA */}
      <div className="text-center mt-6">
        <Button onClick={onCreateClick} size="lg" className="gap-2 text-base px-8">
          Create Your First Card <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
