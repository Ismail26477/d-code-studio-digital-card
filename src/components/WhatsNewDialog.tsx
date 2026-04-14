import { useState } from "react";
import { Newspaper, X, Sparkles, Zap, Palette, Users, BarChart3, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

const changelog = [
  {
    version: "2.5",
    date: "Apr 2026",
    icon: Sparkles,
    title: "Smart Onboarding Guides",
    description: "New popup guides on every page to help you get started quickly.",
  },
  {
    version: "2.4",
    date: "Mar 2026",
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Time filters, traffic sources, device breakdown, and CSV export for your card performance data.",
  },
  {
    version: "2.3",
    date: "Mar 2026",
    icon: Users,
    title: "Enhanced CRM",
    description: "Tags, notes, follow-up reminders, and detailed contact profiles for better lead management.",
  },
  {
    version: "2.2",
    date: "Feb 2026",
    icon: CalendarDays,
    title: "Meeting Scheduler",
    description: "Calendar view, meeting booking, and export to Google Calendar or Outlook.",
  },
  {
    version: "2.1",
    date: "Feb 2026",
    icon: Palette,
    title: "Card Templates",
    description: "Multiple card templates with custom colors, fonts, and live preview.",
  },
  {
    version: "2.0",
    date: "Jan 2026",
    icon: Zap,
    title: "Command Palette",
    description: "Press Ctrl+K to quickly navigate anywhere in the app.",
  },
];

export function WhatsNewDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border rounded-2xl shadow-2xl w-[90vw] max-w-md max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b px-5 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold font-display">What's New</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-secondary transition">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[60vh] p-5">
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
            <div className="space-y-6">
              {changelog.map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="flex gap-3 relative">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 z-10">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold text-primary">v{item.version}</span>
                        <span className="text-[10px] text-muted-foreground">{item.date}</span>
                      </div>
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t px-5 py-3">
          <Button size="sm" className="w-full" onClick={onClose}>Got it!</Button>
        </div>
      </div>
    </div>
  );
}
