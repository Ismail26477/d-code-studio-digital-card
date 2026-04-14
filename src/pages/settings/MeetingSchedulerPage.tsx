import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Calendar, Clock, Video, ExternalLink, Plus, ChevronLeft, ChevronRight, CalendarDays, Users, Search, Filter, Mail, Phone, User, Pencil, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { SectionGuide } from "@/components/SectionGuide";

const meetingGuideSteps = [
  { title: "Meeting Scheduler", description: "Schedule and manage meetings with your contacts. Set up time slots and let people book time with you.", icon: Calendar },
  { title: "Calendar View", description: "Switch between list and calendar view to see your meetings at a glance. Click any date to see scheduled meetings.", icon: CalendarDays },
  { title: "Export to Calendar", description: "Export your meetings to Google Calendar, Outlook, or download as .ics files to stay in sync.", icon: ExternalLink },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface ContactOption {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export default function MeetingSchedulerPage() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [showSchedule, setShowSchedule] = useState(false);
  const [search, setSearch] = useState("");
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", date: "", time: "10:00", name: "", email: "", note: "" });
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [contactSearch, setContactSearch] = useState("");
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<any | null>(null);

  useEffect(() => {
    if (!user) return;
    // Fetch meetings and contacts in parallel
    Promise.all([
      supabase.from("meetings").select("*").eq("owner_user_id", user.id).order("meeting_date", { ascending: false }),
      supabase.from("leads").select("id, first_name, last_name, email, phone").eq("owner_user_id", user.id).order("created_at", { ascending: false }),
    ]).then(([meetingsRes, leadsRes]) => {
      if (meetingsRes.data) setMeetings(meetingsRes.data);
      if (leadsRes.data) {
        setContacts(leadsRes.data.map((l: any) => ({
          id: l.id,
          name: `${l.first_name} ${l.last_name || ""}`.trim(),
          email: l.email,
          phone: l.phone,
        })));
      }
      setLoading(false);
    });
  }, [user]);

  const isPast = (date: string) => new Date(date) < new Date(new Date().toDateString());
  const upcoming = meetings.filter(m => !isPast(m.meeting_date));
  const past = meetings.filter(m => isPast(m.meeting_date));

  const filteredUpcoming = upcoming.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    (m.booked_by_name || "").toLowerCase().includes(search.toLowerCase())
  );
  const filteredPast = past.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    (m.booked_by_name || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(contactSearch.toLowerCase())
  );

  // Calendar data
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const days: { date: number; meetings: any[] }[] = [];
    for (let i = 0; i < firstDay; i++) days.push({ date: 0, meetings: [] });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      days.push({ date: d, meetings: meetings.filter(m => m.meeting_date === dateStr) });
    }
    return days;
  }, [calMonth, calYear, meetings]);

  const meetingsOnDate = selectedDate ? meetings.filter(m => m.meeting_date === selectedDate) : [];

  const selectContact = (contact: ContactOption) => {
    setForm(prev => ({ ...prev, name: contact.name, email: contact.email }));
    setShowContactPicker(false);
    setContactSearch("");
  };

  const openEditDialog = (meeting: any) => {
    setEditingMeeting(meeting);
    setForm({
      title: meeting.title,
      date: meeting.meeting_date,
      time: meeting.meeting_time,
      name: meeting.booked_by_name || "",
      email: meeting.booked_by_email || "",
      note: meeting.note || "",
    });
    setShowSchedule(true);
  };

  const cancelMeeting = async (meetingId: string) => {
    if (!confirm("Are you sure you want to cancel this meeting?")) return;
    const { error } = await supabase.from("meetings").delete().eq("id", meetingId);
    if (!error) {
      setMeetings(meetings.filter(m => m.id !== meetingId));
      toast.success("Meeting cancelled");
    } else {
      toast.error("Failed to cancel meeting");
    }
  };

  const scheduleMeeting = async () => {
    if (!form.title || !form.date || !form.time || !user) {
      toast.error("Title, date, and time are required");
      return;
    }

    if (editingMeeting) {
      const { data, error } = await supabase.from("meetings").update({
        title: form.title,
        meeting_date: form.date,
        meeting_time: form.time,
        booked_by_name: form.name || null,
        booked_by_email: form.email || null,
        note: form.note || null,
      }).eq("id", editingMeeting.id).select().single();

      if (data && !error) {
        setMeetings(meetings.map(m => m.id === editingMeeting.id ? data : m));
        setForm({ title: "", date: "", time: "10:00", name: "", email: "", note: "" });
        setEditingMeeting(null);
        setShowSchedule(false);
        toast.success("Meeting updated!");
      } else {
        toast.error("Failed to update meeting");
      }
      return;
    }

    const { data: cards } = await supabase.from("cards").select("id").eq("owner_user_id", user.id).limit(1);
    const cardId = cards?.[0]?.id || "manual";

    const { data, error } = await supabase.from("meetings").insert({
      title: form.title,
      meeting_date: form.date,
      meeting_time: form.time,
      booked_by_name: form.name || null,
      booked_by_email: form.email || null,
      note: form.note || null,
      card_id: cardId,
      owner_user_id: user.id,
      owner_email: user.email,
    }).select().single();

    if (data && !error) {
      setMeetings([data, ...meetings]);
      setForm({ title: "", date: "", time: "10:00", name: "", email: "", note: "" });
      setShowSchedule(false);
      toast.success("Meeting scheduled!");
    } else {
      toast.error("Failed to schedule meeting");
    }
  };

  const generateGoogleCalendarUrl = (meeting: any) => {
    const start = `${meeting.meeting_date.replace(/-/g, "")}T${meeting.meeting_time.replace(":", "")}00`;
    const params = new URLSearchParams({
      action: "TEMPLATE", text: meeting.title,
      dates: `${start}/${start}`,
      details: meeting.note || `Meeting with ${meeting.booked_by_name || "Guest"}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const generateOutlookUrl = (meeting: any) => {
    const params = new URLSearchParams({
      subject: meeting.title,
      startdt: `${meeting.meeting_date}T${meeting.meeting_time}:00`,
      body: meeting.note || `Meeting with ${meeting.booked_by_name || "Guest"}`,
      path: "/calendar/action/compose", rru: "addevent",
    });
    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
  };

  const downloadICS = (meeting: any) => {
    const date = meeting.meeting_date.replace(/-/g, "");
    const time = meeting.meeting_time.replace(":", "") + "00";
    const content = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT",
      `DTSTART:${date}T${time}`, `SUMMARY:${meeting.title}`,
      `DESCRIPTION:${meeting.note || ""}`, "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([content], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${meeting.title.replace(/\s+/g, "-")}.ics`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Calendar file downloaded!");
  };

  return (
    <div className="page-container animate-fade-in">
      <SectionGuide
        sectionKey="meetings"
        steps={meetingGuideSteps}
        onAction={() => setShowSchedule(true)}
        actionLabel="Schedule Meeting"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display">Meeting Scheduler</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage meetings and sync with your calendar</p>
        </div>
        <Button onClick={() => setShowSchedule(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Schedule Meeting
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-card rounded-xl border p-4 text-center hover:shadow-md transition-shadow">
          <CalendarDays className="h-5 w-5 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{meetings.length}</p>
          <p className="text-xs text-muted-foreground">Total</p>
        </div>
        <div className="bg-card rounded-xl border p-4 text-center hover:shadow-md transition-shadow">
          <Clock className="h-5 w-5 mx-auto mb-2 text-success" />
          <p className="text-2xl font-bold">{upcoming.length}</p>
          <p className="text-xs text-muted-foreground">Upcoming</p>
        </div>
        <div className="bg-card rounded-xl border p-4 text-center hover:shadow-md transition-shadow">
          <Users className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
          <p className="text-2xl font-bold">{past.length}</p>
          <p className="text-xs text-muted-foreground">Completed</p>
        </div>
      </div>

      {/* View Toggle & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex gap-2">
          <button onClick={() => setViewMode("list")} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${viewMode === "list" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
            List View
          </button>
          <button onClick={() => setViewMode("calendar")} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${viewMode === "calendar" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
            Calendar View
          </button>
        </div>
        {viewMode === "list" && (
          <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-1.5">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search meetings..." className="bg-transparent text-sm outline-none w-40" />
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-center py-20 text-muted-foreground">Loading meetings...</p>
      ) : viewMode === "calendar" ? (
        /* Calendar View */
        <div className="bg-card rounded-xl border p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); } else setCalMonth(calMonth - 1); }} className="p-2 hover:bg-secondary rounded-lg">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-base font-semibold">{MONTHS[calMonth]} {calYear}</h2>
            <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); } else setCalMonth(calMonth + 1); }} className="p-2 hover:bg-secondary rounded-lg">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              if (day.date === 0) return <div key={i} />;
              const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day.date).padStart(2, "0")}`;
              const isToday = dateStr === new Date().toISOString().split("T")[0];
              const isSelected = dateStr === selectedDate;
              const hasMeetings = day.meetings.length > 0;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(dateStr === selectedDate ? null : dateStr)}
                  className={`relative p-2 sm:p-3 rounded-lg text-sm transition text-center ${isSelected ? "bg-primary text-primary-foreground" : isToday ? "bg-primary/10 text-primary font-bold" : "hover:bg-secondary"}`}
                >
                  {day.date}
                  {hasMeetings && (
                    <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full ${isSelected ? "bg-primary-foreground" : "bg-primary"}`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected date meetings */}
          {selectedDate && (
            <div className="mt-4 pt-4 border-t">
              <h3 className="text-sm font-semibold mb-3">
                {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              </h3>
              {meetingsOnDate.length === 0 ? (
                <p className="text-sm text-muted-foreground">No meetings on this day</p>
              ) : (
                <div className="space-y-2">
                  {meetingsOnDate.map(m => (
                    <MeetingCard key={m.id} meeting={m} onGoogleCal={generateGoogleCalendarUrl} onOutlook={generateOutlookUrl} onICS={downloadICS} onEdit={openEditDialog} onCancel={cancelMeeting} compact />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : meetings.length === 0 ? (
        /* Empty State */
        <div className="text-center py-16 bg-card rounded-2xl border">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Calendar className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-lg font-semibold mb-2">No Meetings Yet</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Schedule a meeting manually or share your card — meetings booked by visitors will appear here automatically.
          </p>
          <Button onClick={() => setShowSchedule(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Schedule Your First Meeting
          </Button>
        </div>
      ) : (
        /* List View */
        <div className="space-y-6">
          {filteredUpcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold mb-3 flex items-center gap-2 text-primary">
                <Clock className="h-4 w-4" /> Upcoming ({filteredUpcoming.length})
              </h2>
              <div className="space-y-3">
                 {filteredUpcoming.map(m => (
                   <MeetingCard key={m.id} meeting={m} onGoogleCal={generateGoogleCalendarUrl} onOutlook={generateOutlookUrl} onICS={downloadICS} onEdit={openEditDialog} onCancel={cancelMeeting} />
                 ))}
              </div>
            </div>
          )}
          {filteredPast.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold mb-3 text-muted-foreground">Past ({filteredPast.length})</h2>
              <div className="space-y-3 opacity-70">
                {filteredPast.map(m => (
                   <MeetingCard key={m.id} meeting={m} onGoogleCal={generateGoogleCalendarUrl} onOutlook={generateOutlookUrl} onICS={downloadICS} onEdit={openEditDialog} onCancel={cancelMeeting} />
                 ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Schedule Meeting Dialog */}
      <Dialog open={showSchedule} onOpenChange={(open) => { setShowSchedule(open); if (!open) { setShowContactPicker(false); setContactSearch(""); setEditingMeeting(null); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingMeeting ? "Edit Meeting" : "Schedule Meeting"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Meeting title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              <Input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
            </div>

            {/* Contact Picker */}
            {contacts.length > 0 && (
              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full gap-2 text-xs mb-2"
                  onClick={() => setShowContactPicker(!showContactPicker)}
                >
                  <Users className="h-3.5 w-3.5" />
                  {showContactPicker ? "Hide contacts" : "Select from existing contacts"}
                </Button>
                {showContactPicker && (
                  <div className="border rounded-lg p-2 space-y-2 max-h-40 overflow-y-auto bg-secondary/30">
                    <div className="flex items-center gap-2 bg-background rounded px-2 py-1">
                      <Search className="h-3.5 w-3.5 text-muted-foreground" />
                      <input
                        value={contactSearch}
                        onChange={e => setContactSearch(e.target.value)}
                        placeholder="Search contacts..."
                        className="bg-transparent text-xs outline-none flex-1"
                      />
                    </div>
                    {filteredContacts.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-2">No contacts found</p>
                    ) : (
                      filteredContacts.slice(0, 10).map(c => (
                        <button
                          key={c.id}
                          onClick={() => selectContact(c)}
                          className="w-full text-left p-2 rounded-lg hover:bg-secondary transition flex items-center gap-2"
                        >
                          <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <User className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium truncate">{c.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{c.email}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            <Input placeholder="Guest name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="Guest email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <Input placeholder="Note (optional)" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
            <Button onClick={scheduleMeeting} className="w-full">{editingMeeting ? "Update Meeting" : "Schedule Meeting"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MeetingCard({ meeting, onGoogleCal, onOutlook, onICS, onEdit, onCancel, compact }: { meeting: any; onGoogleCal: (m: any) => string; onOutlook: (m: any) => string; onICS: (m: any) => void; onEdit: (m: any) => void; onCancel: (id: string) => void; compact?: boolean }) {
  return (
    <div className={`bg-card rounded-xl border ${compact ? "p-3" : "p-3 sm:p-4"} hover:shadow-md transition-shadow`}>
      <div className="flex flex-col gap-2.5">
        <div className="flex items-start gap-3">
          <div className={`${compact ? "h-8 w-8" : "h-9 w-9 sm:h-10 sm:w-10"} rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0`}>
            <Video className={compact ? "h-4 w-4" : "h-4 w-4 sm:h-5 sm:w-5"} />
          </div>
          <div className="min-w-0 flex-1">
            <p className={`font-semibold ${compact ? "text-xs" : "text-sm"} truncate`}>{meeting.title}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(meeting.meeting_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} at {meeting.meeting_time}
            </p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button onClick={() => onEdit(meeting)} className="p-1.5 rounded-lg hover:bg-secondary transition" title="Edit">
              <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            <button onClick={() => onCancel(meeting.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition" title="Cancel">
              <Trash2 className="h-3.5 w-3.5 text-destructive" />
            </button>
          </div>
        </div>

        {(meeting.booked_by_name || meeting.booked_by_email) && (
          <div className="bg-secondary/50 rounded-lg p-2.5 space-y-1">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Client Details</p>
            {meeting.booked_by_name && (
              <p className="text-xs flex items-center gap-1.5">
                <User className="h-3 w-3 text-muted-foreground" />
                {meeting.booked_by_name}
              </p>
            )}
            {meeting.booked_by_email && (
              <a href={`mailto:${meeting.booked_by_email}`} className="text-xs flex items-center gap-1.5 text-primary hover:underline">
                <Mail className="h-3 w-3" />
                {meeting.booked_by_email}
              </a>
            )}
          </div>
        )}

        {meeting.note && !compact && (
          <p className="text-xs text-muted-foreground italic truncate">"{meeting.note}"</p>
        )}

        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" className="gap-1 text-[11px] h-7 px-2" onClick={() => window.open(onGoogleCal(meeting), "_blank")}>
            <ExternalLink className="h-3 w-3" /> Google
          </Button>
          <Button size="sm" variant="outline" className="gap-1 text-[11px] h-7 px-2" onClick={() => window.open(onOutlook(meeting), "_blank")}>
            <ExternalLink className="h-3 w-3" /> Outlook
          </Button>
          <Button size="sm" variant="outline" className="gap-1 text-[11px] h-7 px-2" onClick={() => onICS(meeting)}>
            <Calendar className="h-3 w-3" /> .ICS
          </Button>
        </div>
      </div>
    </div>
  );
}
