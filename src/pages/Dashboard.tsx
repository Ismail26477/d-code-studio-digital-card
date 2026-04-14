import { useNavigate } from "react-router-dom";
import {
  Users, CreditCard, Share2, QrCode, Palette, UserPlus, Sparkles, BarChart3,
  TrendingUp, Edit, Mail, Phone, Building2, Clock, Eye,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import PullToRefreshIndicator from "@/components/PullToRefreshIndicator";
import { SectionGuide } from "@/components/SectionGuide";
import { ActivityTimeline } from "@/components/ActivityTimeline";

const dashboardGuideSteps = [
  { title: "Welcome to your Dashboard!", description: "This is your command center. Get a quick overview of your card performance, leads, and engagement all in one place.", icon: Sparkles },
  { title: "Profile Strength", description: "Complete your profile to make a strong impression. The progress bar shows how much you've filled in — aim for 100%!", icon: Edit },
  { title: "Quick Actions", description: "Use these shortcuts to create templates, invite users, update your card, or jump to analytics instantly.", icon: TrendingUp },
  { title: "Track Your Leads", description: "Every person who submits their info via your card shows up here. Keep an eye on new connections!", icon: Users },
];

const quickActions = [
  { label: "Create Template", icon: Palette, path: "/my-card", color: "text-destructive" },
  { label: "Invite Users", icon: UserPlus, path: "/my-team", color: "text-primary" },
  { label: "Update Card", icon: Sparkles, path: "/my-card", color: "text-warning" },
  { label: "View Analytics", icon: BarChart3, path: "/analytics", color: "text-success" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [cardsCount, setCardsCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [recentViews, setRecentViews] = useState<any[]>([]);
  const [profile, setProfile] = useState<{ display_name: string | null }>({ display_name: null });
  const [primaryCard, setPrimaryCard] = useState<any>(null);

  const fetchData = useCallback(async () => {
    if (!user) return;

    const [leadsRes, cardsRes, profileRes, cardDataRes] = await Promise.all([
      supabase.from("leads").select("*").eq("owner_user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("cards").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
      supabase.from("profiles").select("*").eq("user_id", user.id).single(),
      supabase.from("cards").select("*").eq("owner_user_id", user.id).order("is_primary", { ascending: false }).limit(1).single(),
    ]);

    if (leadsRes.data) setLeads(leadsRes.data);
    if (cardsRes.count !== null) setCardsCount(cardsRes.count);
    if (profileRes.data) setProfile(profileRes.data);
    if (cardDataRes.data) setPrimaryCard(cardDataRes.data);

    const { data: userCards } = await supabase.from("cards").select("id").eq("owner_user_id", user.id);
    if (userCards && userCards.length > 0) {
      const { data: events } = await supabase
        .from("card_events").select("*").eq("event_type", "view")
        .in("card_id", userCards.map(c => c.id))
        .order("created_at", { ascending: false });
      if (events) { setViewCount(events.length); setRecentViews(events.slice(0, 10)); }
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const { containerRef, pullDistance, isRefreshing, threshold } = usePullToRefresh(fetchData);

  const displayName = profile.display_name || user?.email?.split("@")[0] || "User";
  const initials = displayName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  const stats = [
    { label: "Total Contacts", value: String(leads.length), sub: "From card leads", icon: Users },
    { label: "Cards Created", value: String(cardsCount), sub: `${cardsCount} active`, icon: CreditCard },
    { label: "Card Views", value: String(viewCount), sub: "Total views", icon: Eye },
    { label: "QR Scans", value: String(viewCount), sub: "This month", icon: QrCode },
  ];

  return (
    <div ref={containerRef} className="page-container space-y-6 animate-fade-in">
      <PullToRefreshIndicator pullDistance={pullDistance} isRefreshing={isRefreshing} threshold={threshold} />

      <SectionGuide
        sectionKey="dashboard"
        steps={dashboardGuideSteps}
        onAction={() => navigate("/my-card")}
        actionLabel="Create Your Card"
      />

      {/* Profile Strength */}
      <div className="bg-card rounded-xl border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full border-2 border-primary flex items-center justify-center text-sm font-bold text-primary">
            {initials}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Profile Strength</p>
            <div className="flex items-center gap-3 mt-1">
              <Progress value={primaryCard ? 85 : 35} className="w-40 h-2" />
              <span className="text-sm font-semibold text-primary">{primaryCard ? 85 : 35}%</span>
            </div>
          </div>
        </div>
        <button onClick={() => navigate("/settings/profile")} className="text-sm text-primary font-medium hover:underline">
          Complete Profile →
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-card flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold mt-1 font-display">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
            </div>
            <s.icon className="h-5 w-5 text-primary/60" />
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((a) => (
            <button key={a.label} onClick={() => navigate(a.path)} className="quick-action-card">
              <a.icon className={`h-6 w-6 ${a.color}`} />
              <span className="text-sm font-medium">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Card Preview + Engagement */}
      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-card rounded-xl border p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="section-title">My Card</h2>
            <div className="flex gap-2">
              <button onClick={() => navigate("/my-card")} className="p-2 rounded-lg hover:bg-secondary"><Share2 className="h-4 w-4 text-muted-foreground" /></button>
              <button onClick={() => navigate("/my-card")} className="p-2 rounded-lg hover:bg-secondary"><Edit className="h-4 w-4 text-muted-foreground" /></button>
            </div>
          </div>
          <div className="card-gradient rounded-xl p-6 text-primary-foreground min-h-[200px] flex flex-col justify-between">
            <div>
              <p className="text-xs opacity-80 uppercase tracking-wider">{primaryCard?.company || "Your Company"}</p>
              <p className="text-xl font-bold mt-2 font-display">{primaryCard?.name || displayName}</p>
              <p className="text-sm opacity-80">{primaryCard?.designation || "Your Designation"}</p>
            </div>
            <div className="space-y-1 text-sm opacity-80">
              <p>{primaryCard?.phone || "+91 XXXXXXXXXX"}</p>
              <p>{primaryCard?.email || user?.email || "your@email.com"}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-card rounded-xl border p-5">
          <h2 className="section-title mb-4">Engagement Overview</h2>
          <div className="flex gap-4 sm:gap-8 mb-4">
            <div className="text-center min-w-0">
              <p className="text-2xl sm:text-3xl font-bold font-display">{viewCount}</p>
              <p className="text-sm text-muted-foreground">Card Views</p>
            </div>
            <div className="text-center min-w-0">
              <p className="text-2xl sm:text-3xl font-bold font-display">{leads.length}</p>
              <p className="text-sm text-muted-foreground">Leads</p>
            </div>
          </div>
          {viewCount > 0 ? (
            <div className="bg-success/10 text-success rounded-lg p-3 flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4" />
              Your card has been viewed {viewCount} time{viewCount !== 1 ? "s" : ""}!
            </div>
          ) : (
            <div className="bg-muted rounded-lg p-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Eye className="h-4 w-4" />
              Share your card to start tracking views
            </div>
          )}

          {recentViews.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold mb-2">Recent Views</h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {recentViews.slice(0, 5).map((event, i) => (
                  <div key={event.id || i} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Eye className="h-3 w-3 text-primary/60" />
                    <span>Card viewed</span>
                    <span className="ml-auto">{new Date(event.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h3 className="text-sm font-semibold mt-6 mb-3">Contacts By</h3>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3">
            {["Tags", "Location", "Industry", "Favourites"].map((cat) => (
              <button key={cat} onClick={() => navigate("/contacts")} className="bg-secondary rounded-lg p-3 text-center text-sm font-medium hover:bg-secondary/80 transition">
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Received Leads */}
      <div className="bg-card rounded-xl border p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="section-title">Received Leads</h2>
          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">{leads.length} total</span>
        </div>
        {leads.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No leads yet. Share your card to start collecting contacts.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leads.slice(0, 5).map((lead: any, i: number) => (
              <div key={lead.id || i} className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg">
                <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                  {`${lead.first_name?.[0] || ""}${lead.last_name?.[0] || ""}`.toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{lead.first_name} {lead.last_name}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
                    {lead.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{lead.email}</span>}
                    {lead.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{lead.phone}</span>}
                    {lead.company && <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{lead.company}</span>}
                  </div>
                  {lead.message && <p className="text-xs text-muted-foreground mt-1 truncate">"{lead.message}"</p>}
                </div>
                {lead.created_at && (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1 shrink-0">
                    <Clock className="h-3 w-3" />
                    {new Date(lead.created_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))}
            {leads.length > 5 && (
              <button onClick={() => navigate("/contacts")} className="w-full text-center text-sm text-primary font-medium hover:underline py-2">
                View all {leads.length} leads →
              </button>
            )}
          </div>
        )}
      </div>

      {/* Activity Timeline */}
      <ActivityTimeline />
    </div>
  );
}
