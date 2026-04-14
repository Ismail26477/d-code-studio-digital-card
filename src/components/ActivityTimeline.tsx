import { useState, useEffect } from "react";
import { Activity, Eye, UserPlus, CalendarDays, Bell, Share2, CreditCard, MousePointerClick } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface ActivityItem {
  id: string;
  icon: React.ElementType;
  title: string;
  description: string;
  time: string;
  color: string;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

export function ActivityTimeline() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchActivity = async () => {
      const items: ActivityItem[] = [];

      // Fetch recent card events
      const { data: userCards } = await supabase.from("cards").select("id, name").eq("owner_user_id", user.id);
      if (userCards && userCards.length > 0) {
        const cardMap = Object.fromEntries(userCards.map(c => [c.id, c.name]));
        const { data: events } = await supabase
          .from("card_events")
          .select("*")
          .in("card_id", userCards.map(c => c.id))
          .order("created_at", { ascending: false })
          .limit(5);

        events?.forEach(e => {
          items.push({
            id: `event-${e.id}`,
            icon: e.event_type === "view" ? Eye : MousePointerClick,
            title: e.event_type === "view" ? "Card Viewed" : "Link Clicked",
            description: `Someone ${e.event_type === "view" ? "viewed" : "interacted with"} "${cardMap[e.card_id] || "your card"}"`,
            time: timeAgo(e.created_at),
            color: e.event_type === "view" ? "text-primary" : "text-success",
          });
        });
      }

      // Fetch recent leads
      const { data: leads } = await supabase
        .from("leads")
        .select("*")
        .eq("owner_user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(3);

      leads?.forEach(l => {
        items.push({
          id: `lead-${l.id}`,
          icon: UserPlus,
          title: "New Lead Captured",
          description: `${l.first_name} ${l.last_name || ""} shared their contact info`,
          time: timeAgo(l.created_at),
          color: "text-warning",
        });
      });

      // Fetch recent meetings
      const { data: meetings } = await supabase
        .from("meetings")
        .select("*")
        .eq("owner_user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(3);

      meetings?.forEach(m => {
        items.push({
          id: `meeting-${m.id}`,
          icon: CalendarDays,
          title: "Meeting Booked",
          description: `${m.booked_by_name || "Someone"} booked "${m.title}"`,
          time: timeAgo(m.created_at),
          color: "text-destructive",
        });
      });

      // Sort by recency (we can't perfectly sort across tables, but the timeAgo ordering is close enough)
      items.sort((a, b) => {
        const order = ["just now", "m ago", "h ago", "d ago", "w ago"];
        const getWeight = (t: string) => {
          if (t === "just now") return 0;
          const num = parseInt(t) || 0;
          if (t.includes("m ago")) return num;
          if (t.includes("h ago")) return num * 60;
          if (t.includes("d ago")) return num * 1440;
          return num * 10080;
        };
        return getWeight(a.time) - getWeight(b.time);
      });

      setActivities(items.slice(0, 8));
      setLoading(false);
    };

    fetchActivity();
  }, [user]);

  if (loading) {
    return (
      <div className="bg-card rounded-xl border p-5">
        <h2 className="section-title flex items-center gap-2 mb-4">
          <Activity className="h-5 w-5 text-primary" /> Recent Activity
        </h2>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-start gap-3 animate-pulse">
              <div className="h-8 w-8 rounded-full bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 bg-secondary rounded" />
                <div className="h-2 w-40 bg-secondary rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border p-5">
      <h2 className="section-title flex items-center gap-2 mb-4">
        <Activity className="h-5 w-5 text-primary" /> Recent Activity
      </h2>
      {activities.length === 0 ? (
        <div className="text-center py-6 text-muted-foreground">
          <Activity className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No activity yet. Share your card to get started!</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-4 bottom-4 w-px bg-border" />

          <div className="space-y-4">
            {activities.map(a => {
              const Icon = a.icon;
              return (
                <div key={a.id} className="flex items-start gap-3 relative">
                  <div className={`h-8 w-8 rounded-full bg-secondary flex items-center justify-center shrink-0 z-10 ${a.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{a.description}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0 pt-1">{a.time}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
