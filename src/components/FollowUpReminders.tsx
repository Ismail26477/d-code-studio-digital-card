import { useState, useEffect } from "react";
import { Bell, Plus, Trash2, Clock, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Reminder {
  id: string;
  lead_id: string;
  lead_name?: string;
  remind_at: string;
  note: string | null;
  status: string;
  created_at: string;
}

export default function FollowUpReminders() {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [leads, setLeads] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ lead_id: "", days: "3", note: "" });

  const fetchReminders = async () => {
    if (!user) return;
    setLoading(true);

    const { data: remData } = await supabase
      .from("follow_up_reminders")
      .select("*")
      .eq("user_id", user.id)
      .order("remind_at", { ascending: true });

    if (remData) {
      // Get lead names
      const leadIds = [...new Set(remData.map((r: any) => r.lead_id))];
      const { data: leadsData } = leadIds.length > 0
        ? await supabase.from("leads").select("id, first_name, last_name").in("id", leadIds)
        : { data: [] };

      const nameMap: Record<string, string> = {};
      (leadsData || []).forEach((l: any) => {
        nameMap[l.id] = `${l.first_name} ${l.last_name || ""}`.trim();
      });

      setReminders(remData.map((r: any) => ({ ...r, lead_name: nameMap[r.lead_id] || "Unknown" })));
    }
    setLoading(false);
  };

  const fetchLeads = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("leads")
      .select("id, first_name, last_name")
      .eq("owner_user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setLeads(data.map((l: any) => ({ id: l.id, name: `${l.first_name} ${l.last_name || ""}`.trim() })));
    }
  };

  useEffect(() => {
    fetchReminders();
    fetchLeads();
  }, [user]);

  const addReminder = async () => {
    if (!form.lead_id || !user) {
      toast.error("Please select a contact");
      return;
    }

    const remindAt = new Date();
    remindAt.setDate(remindAt.getDate() + parseInt(form.days));

    const { error } = await supabase.from("follow_up_reminders").insert({
      user_id: user.id,
      lead_id: form.lead_id,
      remind_at: remindAt.toISOString(),
      note: form.note || null,
      status: "pending",
    });

    if (error) {
      toast.error("Failed to create reminder");
      console.error(error);
      return;
    }

    toast.success(`Reminder set for ${form.days} days from now`);
    setForm({ lead_id: "", days: "3", note: "" });
    setShowAdd(false);
    fetchReminders();
  };

  const markDone = async (id: string) => {
    await supabase.from("follow_up_reminders").update({ status: "done" }).eq("id", id);
    setReminders(reminders.map((r) => (r.id === id ? { ...r, status: "done" } : r)));
    toast.success("Marked as done");
  };

  const deleteReminder = async (id: string) => {
    await supabase.from("follow_up_reminders").delete().eq("id", id);
    setReminders(reminders.filter((r) => r.id !== id));
    toast.success("Reminder deleted");
  };

  const pending = reminders.filter((r) => r.status === "pending");
  const done = reminders.filter((r) => r.status === "done");
  const overdue = pending.filter((r) => new Date(r.remind_at) < new Date());
  const upcoming = pending.filter((r) => new Date(r.remind_at) >= new Date());

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold font-display flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" /> Follow-up Reminders
        </h2>
        <Dialog open={showAdd} onOpenChange={setShowAdd}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> New Reminder</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Follow-up Reminder</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <label className="text-sm font-medium mb-1 block">Contact</label>
                <Select value={form.lead_id} onValueChange={(v) => setForm({ ...form, lead_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select a contact" /></SelectTrigger>
                  <SelectContent>
                    {leads.map((l) => (
                      <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                    ))}
                    {leads.length === 0 && <SelectItem value="_" disabled>No contacts yet</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Remind after</label>
                <Select value={form.days} onValueChange={(v) => setForm({ ...form, days: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 day</SelectItem>
                    <SelectItem value="2">2 days</SelectItem>
                    <SelectItem value="3">3 days</SelectItem>
                    <SelectItem value="5">5 days</SelectItem>
                    <SelectItem value="7">1 week</SelectItem>
                    <SelectItem value="14">2 weeks</SelectItem>
                    <SelectItem value="30">1 month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Note (optional)</label>
                <Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. Discuss partnership proposal" rows={2} />
              </div>
              <Button className="w-full" onClick={addReminder}>Set Reminder</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : reminders.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          <Bell className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No follow-up reminders yet</p>
          <p className="text-xs">Set reminders to never miss following up with leads</p>
        </div>
      ) : (
        <div className="space-y-4">
          {overdue.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-destructive uppercase tracking-wider mb-2">⚠️ Overdue</p>
              {overdue.map((r) => (
                <ReminderItem key={r.id} reminder={r} onDone={markDone} onDelete={deleteReminder} isOverdue />
              ))}
            </div>
          )}
          {upcoming.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Upcoming</p>
              {upcoming.map((r) => (
                <ReminderItem key={r.id} reminder={r} onDone={markDone} onDelete={deleteReminder} />
              ))}
            </div>
          )}
          {done.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Completed</p>
              {done.slice(0, 5).map((r) => (
                <ReminderItem key={r.id} reminder={r} onDone={markDone} onDelete={deleteReminder} isDone />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ReminderItem({
  reminder,
  onDone,
  onDelete,
  isOverdue,
  isDone,
}: {
  reminder: Reminder;
  onDone: (id: string) => void;
  onDelete: (id: string) => void;
  isOverdue?: boolean;
  isDone?: boolean;
}) {
  const dueDate = new Date(reminder.remind_at);
  const now = new Date();
  const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  let dueLabel = "";
  if (isDone) dueLabel = "Completed";
  else if (diffDays < 0) dueLabel = `${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? "s" : ""} overdue`;
  else if (diffDays === 0) dueLabel = "Due today";
  else dueLabel = `In ${diffDays} day${diffDays > 1 ? "s" : ""}`;

  return (
    <div className={`flex items-center justify-between p-3 rounded-xl border mb-2 ${isOverdue ? "border-destructive/30 bg-destructive/5" : isDone ? "opacity-60" : "bg-card"}`}>
      <div className="flex items-center gap-3 min-w-0">
        <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${isDone ? "bg-green-100 text-green-600" : isOverdue ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
          {isDone ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{reminder.lead_name}</p>
          <p className="text-xs text-muted-foreground">{dueLabel} • {dueDate.toLocaleDateString()}</p>
          {reminder.note && <p className="text-xs text-muted-foreground truncate mt-0.5">📝 {reminder.note}</p>}
        </div>
      </div>
      <div className="flex gap-1 shrink-0">
        {!isDone && (
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDone(reminder.id)}>
            <Check className="h-4 w-4" />
          </Button>
        )}
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => onDelete(reminder.id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
