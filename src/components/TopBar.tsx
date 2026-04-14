import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, Diamond, ChevronDown, LogOut, Settings, User, Menu, Newspaper, Command } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { WhatsNewDialog } from "@/components/WhatsNewDialog";

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  type: string;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("display_name")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data?.display_name) setDisplayName(data.display_name);
        else setDisplayName(user.email?.split("@")[0] ?? "");
      });
  }, [user]);

  useEffect(() => {
    if (!user) return;

    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data) setNotifications(data);
      });

    const channel = supabase
      .channel("user-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setNotifications((prev) => [payload.new as Notification, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const unread = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    if (!user) return;
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const openCommandPalette = () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-card border-b flex items-center justify-between px-4 lg:px-6 h-14">
        <div className="flex items-center gap-3">
          <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-secondary">
            <Menu className="h-5 w-5" />
          </button>
          {/* Search bar that triggers command palette */}
          <button
            onClick={openCommandPalette}
            className="hidden sm:flex items-center gap-2 bg-secondary rounded-lg px-3 py-2 w-72 text-left hover:bg-secondary/80 transition"
          >
            <Search className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground flex-1">Search pages, settings...</span>
            <kbd className="text-[10px] font-mono text-muted-foreground bg-background px-1.5 py-0.5 rounded border">⌘K</kbd>
          </button>
        </div>

        <span className="absolute left-1/2 -translate-x-1/2 text-base font-bold font-display text-primary tracking-wide select-none hidden md:block">
          D-CODE STUDIO
        </span>

        <div className="flex items-center gap-1">
          <ThemeToggle />

          {/* What's New */}
          <button
            onClick={() => setShowWhatsNew(true)}
            className="p-2 rounded-lg hover:bg-secondary transition hidden sm:flex"
            title="What's New"
          >
            <Newspaper className="h-5 w-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => navigate("/billing")}
            className="hidden sm:flex items-center gap-1.5 border border-primary text-primary rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-primary/5 transition"
          >
            <Diamond className="h-4 w-4" />
            UPGRADE
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setShowNotif(!showNotif); setShowProfile(false); }}
              className="relative p-2 rounded-lg hover:bg-secondary transition"
            >
              <Bell className="h-5 w-5 text-muted-foreground" />
              {unread > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center font-bold">
                  {unread}
                </span>
              )}
            </button>
            {showNotif && (
              <div className="absolute right-0 top-12 w-72 sm:w-80 bg-card border rounded-xl shadow-lg z-50 animate-fade-in max-h-96 overflow-auto">
                <div className="p-3 border-b flex justify-between items-center sticky top-0 bg-card rounded-t-xl">
                  <span className="font-semibold text-sm">Notifications</span>
                  {unread > 0 && (
                    <button onClick={markAllRead} className="text-xs text-primary hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">No notifications yet</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`px-3 py-2.5 border-b last:border-0 text-sm ${!n.read ? "bg-primary/5" : ""}`}>
                      <p className="font-medium text-foreground">{n.title}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{timeAgo(n.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => { setShowProfile(!showProfile); setShowNotif(false); }}
              className="flex items-center gap-1 p-1 rounded-lg hover:bg-secondary transition"
            >
              <div className="h-8 w-8 rounded-full bg-success/20 text-success flex items-center justify-center text-sm font-bold">
                {displayName
                  ? displayName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
                  : "?"}
              </div>
              <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
            </button>
            {showProfile && (
              <div className="absolute right-0 top-12 w-48 bg-card border rounded-xl shadow-lg z-50 animate-fade-in">
                <button onClick={() => { navigate("/settings/profile"); setShowProfile(false); }} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-secondary rounded-t-xl">
                  <User className="h-4 w-4" /> Profile
                </button>
                <button onClick={() => { navigate("/settings"); setShowProfile(false); }} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-secondary">
                  <Settings className="h-4 w-4" /> Settings
                </button>
                <button onClick={() => { navigate("/billing"); setShowProfile(false); }} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-secondary">
                  <Diamond className="h-4 w-4" /> Billing
                </button>
                <div className="border-t" />
                <button onClick={() => { signOut(); setShowProfile(false); navigate("/auth"); }} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-destructive hover:bg-secondary rounded-b-xl">
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <WhatsNewDialog open={showWhatsNew} onClose={() => setShowWhatsNew(false)} />
    </>
  );
}
