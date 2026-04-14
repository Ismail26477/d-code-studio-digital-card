import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, CreditCard, UsersRound, BarChart3, Calendar,
  Link2, UserCog, Receipt, UserCircle, CalendarClock, Settings, Search, FileText,
  Command,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface CommandItem {
  label: string;
  icon: React.ElementType;
  path: string;
  keywords: string[];
  category: string;
}

const commands: CommandItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard", keywords: ["home", "overview"], category: "Pages" },
  { label: "Contacts", icon: Users, path: "/contacts", keywords: ["leads", "crm", "people"], category: "Pages" },
  { label: "My Card", icon: CreditCard, path: "/my-card", keywords: ["card", "business card", "create"], category: "Pages" },
  { label: "My Team", icon: UsersRound, path: "/my-team", keywords: ["team", "members", "invite"], category: "Pages" },
  { label: "Analytics", icon: BarChart3, path: "/analytics", keywords: ["stats", "views", "performance"], category: "Pages" },
  { label: "Meetings", icon: CalendarClock, path: "/settings/meetings", keywords: ["schedule", "book", "meeting"], category: "Pages" },
  { label: "Calendar", icon: Calendar, path: "/settings/calendar", keywords: ["events", "schedule"], category: "Settings" },
  { label: "Integrations", icon: Link2, path: "/settings/integrations", keywords: ["connect", "crm", "zapier"], category: "Settings" },
  { label: "Manage Users", icon: UserCog, path: "/settings/manage-users", keywords: ["roles", "permissions"], category: "Settings" },
  { label: "Billing", icon: Receipt, path: "/billing", keywords: ["plans", "upgrade", "pricing"], category: "Settings" },
  { label: "Profile Settings", icon: UserCircle, path: "/settings/profile", keywords: ["account", "password", "avatar"], category: "Settings" },
  { label: "Settings", icon: Settings, path: "/settings", keywords: ["preferences", "privacy", "notifications"], category: "Settings" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(prev => !prev);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const filtered = useMemo(() => {
    if (!query) return commands;
    const q = query.toLowerCase();
    return commands.filter(
      c => c.label.toLowerCase().includes(q) || c.keywords.some(k => k.includes(q))
    );
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const go = (path: string) => {
    navigate(path);
    setOpen(false);
    setQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      go(filtered[selectedIndex].path);
    }
  };

  // Group by category
  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    filtered.forEach(c => {
      if (!map.has(c.category)) map.set(c.category, []);
      map.get(c.category)!.push(c);
    });
    return map;
  }, [filtered]);

  let flatIndex = -1;

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setQuery(""); }}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden">
        {/* Search */}
        <div className="flex items-center gap-2 px-4 border-b">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, settings..."
            className="flex-1 h-12 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden sm:inline-flex text-[10px] font-mono text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[300px] overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">No results found</div>
          ) : (
            Array.from(grouped.entries()).map(([category, items]) => (
              <div key={category}>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-4 py-1.5">{category}</p>
                {items.map(item => {
                  flatIndex++;
                  const idx = flatIndex;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path}
                      onClick={() => go(item.path)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition ${
                        idx === selectedIndex ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {idx === selectedIndex && (
                        <span className="text-[10px] text-muted-foreground">↵ Enter</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t px-4 py-2 flex items-center gap-4 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><kbd className="bg-secondary px-1 py-0.5 rounded font-mono">↑↓</kbd> Navigate</span>
          <span className="flex items-center gap-1"><kbd className="bg-secondary px-1 py-0.5 rounded font-mono">↵</kbd> Open</span>
          <span className="flex items-center gap-1"><kbd className="bg-secondary px-1 py-0.5 rounded font-mono">Esc</kbd> Close</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
