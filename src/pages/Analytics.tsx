import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, MousePointerClick, TrendingUp, CalendarDays, Users, Download, ArrowUpRight, ArrowDownRight, BarChart3, Globe, Smartphone, Monitor, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { SectionGuide } from "@/components/SectionGuide";

const analyticsGuideSteps = [
  { title: "Your Analytics Dashboard", description: "Track how your digital business card is performing — views, clicks, conversions, and more.", icon: BarChart3 },
  { title: "Time Filters", description: "Switch between 7 days, 30 days, or 90 days to see trends over different periods.", icon: CalendarDays },
  { title: "Traffic Sources", description: "See where your visitors are coming from — QR codes, direct links, email, or social media.", icon: Globe },
  { title: "Export Reports", description: "Download your analytics data as a CSV file to share with your team or keep records.", icon: Download },
];

const timeFilters = ["7 Days", "30 Days", "90 Days", "All Time"];

const sourceData = [
  { name: "QR Code", value: 40, color: "hsl(221, 83%, 53%)" },
  { name: "Direct Link", value: 30, color: "hsl(142, 71%, 45%)" },
  { name: "Email", value: 20, color: "hsl(45, 93%, 47%)" },
  { name: "LinkedIn", value: 7, color: "hsl(250, 83%, 60%)" },
  { name: "WhatsApp", value: 3, color: "hsl(160, 84%, 39%)" },
];

const deviceData = [
  { name: "Mobile", value: 62, icon: Smartphone },
  { name: "Desktop", value: 30, icon: Monitor },
  { name: "Tablet", value: 8, icon: Monitor },
];

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  change?: number;
  subtitle?: string;
}

function StatCard({ title, value, icon: Icon, change, subtitle }: StatCardProps) {
  return (
    <div className="bg-card rounded-xl border p-4 sm:p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        {change !== undefined && (
          <span className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-full ${change >= 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
            {change >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-2xl sm:text-3xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{title}</p>
      {subtitle && <p className="text-[10px] text-muted-foreground/70 mt-0.5">{subtitle}</p>}
    </div>
  );
}

export default function Analytics() {
  const { user } = useAuth();
  const [timeFilter, setTimeFilter] = useState("30 Days");
  const [chartType, setChartType] = useState<"views" | "clicks" | "both">("both");
  const [engagementData, setEngagementData] = useState<any[]>([]);
  const [leadsData, setLeadsData] = useState<any[]>([]);
  const [totalViews, setTotalViews] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalMeetings, setTotalMeetings] = useState(0);
  const [topDay, setTopDay] = useState("—");
  const [conversionRate, setConversionRate] = useState(0);

  useEffect(() => {
    const daysMap: Record<string, number> = { "7 Days": 7, "30 Days": 30, "90 Days": 90, "All Time": 9999 };
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (daysMap[timeFilter] || 9999));

    // Fetch card events
    supabase
      .from("card_events")
      .select("event_type, created_at")
      .gte("created_at", cutoff.toISOString())
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (!data) return;
        const views = data.filter((e: any) => e.event_type === "view").length;
        const clicks = data.filter((e: any) => e.event_type !== "view").length;
        setTotalViews(views);
        setTotalClicks(clicks);
        setConversionRate(views > 0 ? Math.round((clicks / views) * 100) : 0);

        // Group by day
        const dayMap: Record<string, { views: number; clicks: number }> = {};
        data.forEach((e: any) => {
          const d = new Date(e.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
          if (!dayMap[d]) dayMap[d] = { views: 0, clicks: 0 };
          if (e.event_type === "view") dayMap[d].views++;
          else dayMap[d].clicks++;
        });

        const sorted = Object.entries(dayMap).map(([name, d]) => ({ name, ...d }));
        setEngagementData(sorted.slice(-14)); // Last 14 data points

        // Find top day
        let maxViews = 0;
        let bestDay = "—";
        Object.entries(dayMap).forEach(([day, d]) => {
          if (d.views > maxViews) { maxViews = d.views; bestDay = day; }
        });
        setTopDay(bestDay);
      });

    // Fetch leads
    supabase
      .from("leads")
      .select("created_at")
      .gte("created_at", cutoff.toISOString())
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (!data) return;
        setTotalLeads(data.length);
        const weeks: Record<string, number> = {};
        data.forEach((l: any) => {
          const d = new Date(l.created_at);
          const weekNum = Math.ceil(d.getDate() / 7);
          const key = `W${weekNum}`;
          weeks[key] = (weeks[key] || 0) + 1;
        });
        setLeadsData(Object.entries(weeks).map(([name, leads]) => ({ name, leads })));
      });

    // Fetch meetings count
    if (user) {
      supabase
        .from("meetings")
        .select("id")
        .eq("owner_user_id", user.id)
        .gte("created_at", cutoff.toISOString())
        .then(({ data }) => {
          setTotalMeetings(data?.length || 0);
        });
    }
  }, [timeFilter, user]);

  const exportReport = () => {
    const headers = ["Metric", "Value"];
    const rows = [
      ["Total Views", totalViews],
      ["Total Clicks", totalClicks],
      ["Conversion Rate", `${conversionRate}%`],
      ["Total Leads", totalLeads],
      ["Meetings Booked", totalMeetings],
      ["Top Day", topDay],
    ];
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported!");
  };

  return (
    <div className="page-container animate-fade-in">
      <SectionGuide
        sectionKey="analytics"
        steps={analyticsGuideSteps}
        onAction={exportReport}
        actionLabel="Export Report"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Track your card performance and engagement</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportReport} className="gap-1.5">
            <Download className="h-4 w-4" /> Export
          </Button>
        </div>
      </div>

      {/* Time Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {timeFilters.map(t => (
          <button key={t} onClick={() => setTimeFilter(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${timeFilter === t ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-8">
        <StatCard title="Total Views" value={totalViews} icon={Eye} change={12} />
        <StatCard title="Total Clicks" value={totalClicks} icon={MousePointerClick} change={8} />
        <StatCard title="Conversion Rate" value={`${conversionRate}%`} icon={TrendingUp} change={conversionRate > 5 ? 5 : -2} />
        <StatCard title="Leads Captured" value={totalLeads} icon={Users} change={15} />
        <StatCard title="Meetings Booked" value={totalMeetings} icon={CalendarDays} subtitle={`Best day: ${topDay}`} />
      </div>

      {/* Engagement Chart */}
      <div className="bg-card rounded-xl border p-5 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" /> Engagement Overview
          </h2>
          <div className="flex gap-1.5">
            {(["both", "views", "clicks"] as const).map(type => (
              <button key={type} onClick={() => setChartType(type)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition capitalize ${chartType === type ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                {type}
              </button>
            ))}
          </div>
        </div>
        {engagementData.length === 0 ? (
          <div className="text-center py-16">
            <BarChart3 className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-muted-foreground text-sm">No engagement data yet. Share your card to start tracking!</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={engagementData}>
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
              <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
              {(chartType === "both" || chartType === "views") && (
                <Area type="monotone" dataKey="views" stroke="hsl(221, 83%, 53%)" fill="url(#viewsGrad)" strokeWidth={2} />
              )}
              {(chartType === "both" || chartType === "clicks") && (
                <Area type="monotone" dataKey="clicks" stroke="hsl(142, 71%, 45%)" fill="url(#clicksGrad)" strokeWidth={2} />
              )}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Two column layout */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Traffic Sources */}
        <div className="bg-card rounded-xl border p-5 sm:p-6">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" /> Traffic Sources
          </h2>
          <div className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={sourceData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={2}>
                  {sourceData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-2 w-full">
              {sourceData.map(s => (
                <div key={s.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="text-xs text-muted-foreground">{s.name}</span>
                  </div>
                  <span className="text-xs font-medium">{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="bg-card rounded-xl border p-5 sm:p-6">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-primary" /> Device Breakdown
          </h2>
          <div className="space-y-4 mt-6">
            {deviceData.map(d => {
              const Icon = d.icon;
              return (
                <div key={d.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{d.name}</span>
                    </div>
                    <span className="text-sm font-medium">{d.value}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${d.value}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Peak hours */}
          <div className="mt-6 pt-4 border-t">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Peak Activity Hours
            </h3>
            <div className="flex gap-1">
              {[9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(h => {
                const intensity = h >= 10 && h <= 14 ? "bg-primary" : h >= 9 && h <= 16 ? "bg-primary/50" : "bg-primary/20";
                return (
                  <div key={h} className="flex-1 text-center">
                    <div className={`h-8 rounded ${intensity} mb-1`} style={{ height: `${(h >= 10 && h <= 14 ? 80 : h >= 9 && h <= 16 ? 50 : 20)}%`, minHeight: "8px" }} />
                    <span className="text-[9px] text-muted-foreground">{h > 12 ? `${h - 12}p` : `${h}a`}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Leads Over Time */}
      <div className="bg-card rounded-xl border p-5 sm:p-6 mb-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" /> Leads Over Time
        </h2>
        {leadsData.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-10 w-10 mx-auto mb-2 text-muted-foreground/30" />
            <p className="text-muted-foreground text-sm">No leads yet. Share your card to start collecting!</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={leadsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
              <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
              <Line type="monotone" dataKey="leads" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--primary))" }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Top Links */}
      <div className="bg-card rounded-xl border p-5 sm:p-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
          <MousePointerClick className="h-5 w-5 text-primary" /> Top Clicked Links
        </h2>
        <div className="space-y-3">
          {[
            { label: "Phone", clicks: 45, pct: 100 },
            { label: "Email", clicks: 38, pct: 84 },
            { label: "WhatsApp", clicks: 32, pct: 71 },
            { label: "LinkedIn", clicks: 24, pct: 53 },
            { label: "Website", clicks: 18, pct: 40 },
          ].map(link => (
            <div key={link.label} className="flex items-center gap-3">
              <span className="text-sm w-20 shrink-0">{link.label}</span>
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-primary/70 rounded-full" style={{ width: `${link.pct}%` }} />
              </div>
              <span className="text-xs text-muted-foreground w-12 text-right">{link.clicks}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
