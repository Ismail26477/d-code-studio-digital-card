import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Search, Grid3X3, List, Filter, Star, StarOff, Mail, Phone, Trash2, Tag, MessageSquare, X, Download, Upload, Building2, MapPin, Globe, Share2, Users, UserPlus, ArrowUpDown, Check } from "lucide-react";
import FollowUpReminders from "@/components/FollowUpReminders";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import PullToRefreshIndicator from "@/components/PullToRefreshIndicator";
import { SectionGuide } from "@/components/SectionGuide";

const contactsGuideSteps = [
  { title: "Your Contact Hub", description: "All leads from your digital business cards appear here. Manage, tag, and follow up with your network.", icon: Users },
  { title: "Add Notes & Tags", description: "Click on any contact to add notes, tags, and follow-up reminders. Stay organized and never miss a connection.", icon: Tag },
  { title: "Search & Filter", description: "Use the search bar and filters to quickly find contacts by name, company, tags, or status.", icon: Search },
  { title: "Share Your Card", description: "No contacts yet? Share your card via QR code or link to start collecting leads automatically.", icon: Share2 },
];

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  designation: string;
  source: string;
  favourite: boolean;
  tags: string[];
  notes: { id: string; note: string; created_at: string }[];
  message?: string;
  created_at?: string;
  address?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
}

const tabs = ["All", "Company", "Favourite", "Card Leads"];

function ContactDetailDialog({
  contact, onClose, onDelete, onToggleFav, onUpdate,
}: {
  contact: Contact; onClose: () => void; onDelete: (id: string) => void; onToggleFav: (id: string) => void; onUpdate: (c: Contact) => void;
}) {
  const { user } = useAuth();
  const [newNote, setNewNote] = useState("");
  const [newTag, setNewTag] = useState("");
  const [notes, setNotes] = useState(contact.notes || []);
  const [tags, setTags] = useState(contact.tags || []);

  const addNote = async () => {
    if (!newNote.trim() || !user) return;
    const { data, error } = await supabase
      .from("lead_notes")
      .insert({ lead_id: contact.id, note: newNote.trim(), user_id: user.id })
      .select()
      .single();
    if (data && !error) {
      const updated = [...notes, { id: data.id, note: data.note, created_at: data.created_at }];
      setNotes(updated);
      onUpdate({ ...contact, notes: updated });
      setNewNote("");
      toast.success("Note added");
    }
  };

  const deleteNote = async (noteId: string) => {
    await supabase.from("lead_notes").delete().eq("id", noteId);
    const updated = notes.filter((n) => n.id !== noteId);
    setNotes(updated);
    onUpdate({ ...contact, notes: updated });
  };

  const addTag = async () => {
    if (!newTag.trim() || !user) return;
    const { data, error } = await supabase
      .from("lead_tags")
      .insert({ lead_id: contact.id, tag: newTag.trim(), user_id: user.id })
      .select()
      .single();
    if (data && !error) {
      const updated = [...tags, data.tag];
      setTags(updated);
      onUpdate({ ...contact, tags: updated });
      setNewTag("");
      toast.success("Tag added");
    } else if (error?.code === "23505") {
      toast.error("Tag already exists");
    }
  };

  const removeTag = async (tag: string) => {
    if (!user) return;
    await supabase.from("lead_tags").delete().eq("lead_id", contact.id).eq("tag", tag).eq("user_id", user.id);
    const updated = tags.filter((t) => t !== tag);
    setTags(updated);
    onUpdate({ ...contact, tags: updated });
  };

  const addressParts = [contact.address, contact.address2, contact.city, contact.state, contact.postal_code, contact.country].filter(Boolean);
  const fullAddress = addressParts.join(", ");

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{contact.name}</span>
            <button onClick={() => onToggleFav(contact.id)} className="p-1">
              {contact.favourite ? <Star className="h-5 w-5 text-warning fill-warning" /> : <StarOff className="h-5 w-5 text-muted-foreground" />}
            </button>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {contact.designation}{contact.company ? ` at ${contact.company}` : ""}
          </p>

          {/* Quick Actions */}
          <div className="flex gap-2 flex-wrap">
            <a href={`mailto:${contact.email}`} className="flex-1 min-w-[100px]">
              <Button variant="outline" size="sm" className="w-full gap-1"><Mail className="h-3.5 w-3.5" /> Email</Button>
            </a>
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="flex-1 min-w-[100px]">
                <Button variant="outline" size="sm" className="w-full gap-1"><Phone className="h-3.5 w-3.5" /> Call</Button>
              </a>
            )}
            <Button variant="outline" size="sm" className="flex-1 min-w-[100px] gap-1" onClick={() => {
              const nameParts = contact.name.split(" ");
              const firstName = nameParts[0] || "";
              const lastName = nameParts.slice(1).join(" ") || "";
              const vcf = [
                "BEGIN:VCARD", "VERSION:3.0",
                `N:${lastName};${firstName};;;`,
                `FN:${contact.name}`,
                contact.company ? `ORG:${contact.company}` : "",
                contact.designation ? `TITLE:${contact.designation}` : "",
                contact.phone ? `TEL;TYPE=CELL:${contact.phone}` : "",
                contact.email ? `EMAIL:${contact.email}` : "",
                fullAddress ? `ADR;TYPE=WORK:;;${contact.address || ""};${contact.city || ""};${contact.state || ""};${contact.postal_code || ""};${contact.country || ""}` : "",
                "END:VCARD",
              ].filter(Boolean).join("\r\n");
              const blob = new Blob([vcf], { type: "text/vcard" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url; a.download = `${contact.name.replace(/\s+/g, "-")}.vcf`; a.click();
              URL.revokeObjectURL(url);
              toast.success("Contact saved to phone!");
            }}>
              <Download className="h-3.5 w-3.5" /> Save to Phone
            </Button>
          </div>

          <div className="space-y-2 text-sm">
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> {contact.email}</p>
            {contact.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> {contact.phone}</p>}
            {contact.company && <p className="flex items-center gap-2"><Building2 className="h-4 w-4 text-muted-foreground" /> {contact.company}</p>}
            {fullAddress && <p className="flex items-start gap-2"><MapPin className="h-4 w-4 text-muted-foreground mt-0.5" /> {fullAddress}</p>}
            {contact.message && <p className="text-muted-foreground italic">"{contact.message}"</p>}
            {contact.created_at && (
              <p className="text-xs text-muted-foreground">
                Received {new Date(contact.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </div>

          {/* Tags */}
          <div>
            <p className="text-sm font-semibold mb-2 flex items-center gap-1"><Tag className="h-4 w-4" /> Tags</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((t) => (
                <span key={t} className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs flex items-center gap-1">
                  {t}
                  <button onClick={() => removeTag(t)} className="hover:text-destructive"><X className="h-3 w-3" /></button>
                </span>
              ))}
              {tags.length === 0 && <span className="text-xs text-muted-foreground">No tags yet</span>}
            </div>
            <div className="flex gap-2">
              <Input placeholder="Add tag..." value={newTag} onChange={(e) => setNewTag(e.target.value)} className="h-8 text-xs" onKeyDown={(e) => e.key === "Enter" && addTag()} />
              <Button size="sm" variant="outline" onClick={addTag} className="h-8 text-xs">Add</Button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <p className="text-sm font-semibold mb-2 flex items-center gap-1"><MessageSquare className="h-4 w-4" /> Notes</p>
            <div className="space-y-2 mb-2 max-h-40 overflow-y-auto">
              {notes.map((n) => (
                <div key={n.id} className="bg-secondary rounded-lg p-2 text-xs flex justify-between items-start gap-2">
                  <div>
                    <p>{n.note}</p>
                    <p className="text-muted-foreground mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => deleteNote(n.id)} className="text-muted-foreground hover:text-destructive shrink-0"><Trash2 className="h-3 w-3" /></button>
                </div>
              ))}
              {notes.length === 0 && <p className="text-xs text-muted-foreground">No notes yet</p>}
            </div>
            <Textarea placeholder="Add a note..." value={newNote} onChange={(e) => setNewNote(e.target.value)} className="text-xs min-h-[60px]" />
            <Button size="sm" variant="outline" onClick={addNote} className="mt-2 h-8 text-xs">Add Note</Button>
          </div>

          <Button variant="destructive" size="sm" onClick={() => onDelete(contact.id)} className="gap-1">
            <Trash2 className="h-3 w-3" /> Delete Contact
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Contacts() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [view, setView] = useState<"grid" | "list">("list");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", designation: "", tags: "" });
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"name" | "date" | "company">("date");
  const [tagFilter, setTagFilter] = useState("All");

  const fetchLeads = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("owner_user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      const leadIds = data.map((l: any) => l.id);
      const [notesRes, tagsRes] = await Promise.all([
        leadIds.length > 0 ? supabase.from("lead_notes").select("*").in("lead_id", leadIds).eq("user_id", user.id) : { data: [] },
        leadIds.length > 0 ? supabase.from("lead_tags").select("*").in("lead_id", leadIds).eq("user_id", user.id) : { data: [] },
      ]);

      const notesMap: Record<string, any[]> = {};
      ((notesRes as any).data || []).forEach((n: any) => {
        if (!notesMap[n.lead_id]) notesMap[n.lead_id] = [];
        notesMap[n.lead_id].push(n);
      });
      const tagsMap: Record<string, string[]> = {};
      ((tagsRes as any).data || []).forEach((t: any) => {
        if (!tagsMap[t.lead_id]) tagsMap[t.lead_id] = [];
        tagsMap[t.lead_id].push(t.tag);
      });

      const dbContacts: Contact[] = data.map((lead: any) => ({
        id: lead.id,
        name: `${lead.first_name} ${lead.last_name || ""}`.trim(),
        email: lead.email, phone: lead.phone, company: lead.company || "",
        designation: lead.designation || "", source: "Card Lead", favourite: false,
        tags: tagsMap[lead.id] || [], notes: notesMap[lead.id] || [],
        message: lead.message, created_at: lead.created_at,
        address: lead.address || undefined, address2: lead.address2 || undefined,
        city: lead.city || undefined, state: lead.state || undefined,
        country: lead.country || undefined, postal_code: lead.postal_code || undefined,
      }));
      setContacts(dbContacts);
    }
    if (error) console.error("Error fetching leads:", error);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  const { containerRef, pullDistance, isRefreshing, threshold } = usePullToRefresh(fetchLeads);

  // All unique tags for filter
  const allTags = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach(c => c.tags.forEach(t => set.add(t)));
    return Array.from(set);
  }, [contacts]);

  const filtered = useMemo(() => {
    let list = contacts.filter((c) => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.company.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
      if (activeTab === "Favourite") return matchSearch && c.favourite;
      if (activeTab === "Card Leads") return matchSearch && c.source === "Card Lead";
      if (activeTab === "Company") return matchSearch && c.company;
      return matchSearch;
    });
    if (tagFilter !== "All") {
      list = list.filter(c => c.tags.includes(tagFilter));
    }
    list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "company") return (a.company || "").localeCompare(b.company || "");
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    });
    return list;
  }, [contacts, search, activeTab, sortBy, tagFilter]);

  const stats = {
    total: contacts.length,
    favourites: contacts.filter(c => c.favourite).length,
    withNotes: contacts.filter(c => c.notes.length > 0).length,
  };

  const addContact = () => {
    if (!form.name || !form.email) { toast.error("Name and email are required"); return; }
    const newContact: Contact = {
      id: Date.now().toString(), name: form.name, email: form.email, phone: form.phone,
      company: form.company, designation: form.designation, source: "Manual",
      favourite: false, tags: form.tags ? form.tags.split(",").map((t) => t.trim()) : [], notes: [],
    };
    setContacts([newContact, ...contacts]);
    setForm({ name: "", email: "", phone: "", company: "", designation: "", tags: "" });
    setShowAdd(false);
    toast.success("Contact added!");
  };

  const toggleFav = (id: string) => {
    setContacts(contacts.map((c) => (c.id === id ? { ...c, favourite: !c.favourite } : c)));
    if (selectedContact?.id === id) setSelectedContact((prev) => prev ? { ...prev, favourite: !prev.favourite } : null);
  };

  const deleteContact = (id: string) => {
    setContacts(contacts.filter((c) => c.id !== id));
    setSelectedContact(null);
    toast.success("Contact deleted");
  };

  const updateContact = (updated: Contact) => {
    setContacts(contacts.map((c) => (c.id === updated.id ? updated : c)));
    setSelectedContact(updated);
  };

  const exportCSV = () => {
    if (contacts.length === 0) { toast.error("No contacts to export"); return; }
    const headers = ["Name", "Email", "Phone", "Company", "Designation", "Source", "Tags"];
    const rows = contacts.map(c => [c.name, c.email, c.phone, c.company, c.designation, c.source, c.tags.join(";")]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${(v || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `contacts-${new Date().toISOString().split("T")[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${contacts.length} contacts!`);
  };

  const importCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").filter(l => l.trim());
      if (lines.length < 2) { toast.error("CSV file is empty"); return; }
      let imported = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(v => v.replace(/^"|"$/g, "").replace(/""/g, '"')) || [];
        if (!cols[0] || !cols[1]) continue;
        const newContact: Contact = {
          id: `import-${Date.now()}-${i}`, name: cols[0] || "", email: cols[1] || "", phone: cols[2] || "",
          company: cols[3] || "", designation: cols[4] || "", source: "CSV Import",
          favourite: false, tags: cols[6] ? cols[6].split(";").filter(Boolean) : [], notes: [],
        };
        setContacts(prev => [newContact, ...prev]);
        imported++;
      }
      toast.success(`Imported ${imported} contacts!`);
    };
    reader.readAsText(file);
  };

  return (
    <div ref={containerRef} className="page-container animate-fade-in">
      <PullToRefreshIndicator pullDistance={pullDistance} isRefreshing={isRefreshing} threshold={threshold} />

      <SectionGuide
        sectionKey="contacts"
        steps={contactsGuideSteps}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display">My Contacts</h1>
          <p className="text-sm text-muted-foreground mt-1">{stats.total} contacts • {stats.favourites} favourites</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1"><Download className="h-4 w-4" /> Export</Button>
          <label>
            <Button variant="outline" size="sm" className="gap-1 cursor-pointer" asChild><span><Upload className="h-4 w-4" /> Import</span></Button>
            <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && importCSV(e.target.files[0])} />
          </label>
          <Button onClick={() => setShowAdd(true)} className="gap-1" size="sm"><Plus className="h-4 w-4" /> Add Contact</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-card rounded-xl border p-3 sm:p-4 text-center">
          <Users className="h-5 w-5 mx-auto mb-1.5 text-primary" />
          <p className="text-xl font-bold">{stats.total}</p>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Total Contacts</p>
        </div>
        <div className="bg-card rounded-xl border p-3 sm:p-4 text-center">
          <Star className="h-5 w-5 mx-auto mb-1.5 text-warning" />
          <p className="text-xl font-bold">{stats.favourites}</p>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Favourites</p>
        </div>
        <div className="bg-card rounded-xl border p-3 sm:p-4 text-center">
          <MessageSquare className="h-5 w-5 mx-auto mb-1.5 text-success" />
          <p className="text-xl font-bold">{stats.withNotes}</p>
          <p className="text-[10px] sm:text-xs text-muted-foreground">With Notes</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-full text-sm font-medium transition ${activeTab === tab ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <button onClick={() => setView("grid")} className={`p-2 rounded ${view === "grid" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}><Grid3X3 className="h-4 w-4" /></button>
          <button onClick={() => setView("list")} className={`p-2 rounded ${view === "list" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}><List className="h-4 w-4" /></button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1 h-8"><ArrowUpDown className="h-3.5 w-3.5" /> Sort</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setSortBy("date")}>Recent {sortBy === "date" && <Check className="h-3 w-3 ml-auto" />}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("name")}>Name {sortBy === "name" && <Check className="h-3 w-3 ml-auto" />}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("company")}>Company {sortBy === "company" && <Check className="h-3 w-3 ml-auto" />}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {allTags.length > 0 && (
            <Select value={tagFilter} onValueChange={setTagFilter}>
              <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Tags</SelectItem>
                {allTags.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-1.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search contacts..." className="bg-transparent text-sm outline-none w-40" />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Loading contacts...</div>
      ) : filtered.length === 0 && contacts.length === 0 ? (
        /* Empty State */
        <div className="text-center py-16 bg-card rounded-2xl border">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-lg font-semibold mb-2">Start Building Your Network</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Your contacts and leads will appear here. Add contacts manually, import from CSV, or share your card to collect leads automatically.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={() => setShowAdd(true)} className="gap-2">
              <UserPlus className="h-4 w-4" /> Add Contact
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => window.location.href = "/my-card"}>
              <Share2 className="h-4 w-4" /> Share Card
            </Button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Search className="h-10 w-10 mx-auto mb-2 text-muted-foreground/30" />
          <p className="text-muted-foreground">No contacts match your search</p>
        </div>
      ) : view === "list" ? (
        <div className="bg-card rounded-xl border divide-y divide-border">
          {filtered.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-4 py-3 hover:bg-secondary/50 cursor-pointer transition" onClick={() => setSelectedContact(c)}>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                  {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {c.company}{c.designation ? ` • ${c.designation}` : ""}
                  </p>
                  {c.tags.length > 0 && (
                    <div className="flex gap-1 mt-0.5">
                      {c.tags.slice(0, 3).map((t) => (
                        <span key={t} className="bg-primary/10 text-primary px-1.5 py-0 rounded text-[10px]">{t}</span>
                      ))}
                      {c.tags.length > 3 && <span className="text-[10px] text-muted-foreground">+{c.tags.length - 3}</span>}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {c.notes.length > 0 && <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded-full hidden sm:inline">{c.notes.length} notes</span>}
                {c.source === "Card Lead" && <span className="text-[10px] text-primary/70 font-medium bg-primary/10 px-2 py-0.5 rounded-full hidden sm:inline">Lead</span>}
                <button onClick={(e) => { e.stopPropagation(); toggleFav(c.id); }} className="p-1">
                  {c.favourite ? <Star className="h-4 w-4 text-warning fill-warning" /> : <StarOff className="h-4 w-4 text-muted-foreground" />}
                </button>
                <a href={`mailto:${c.email}`} onClick={(e) => e.stopPropagation()} className="p-1 hidden sm:block"><Mail className="h-4 w-4 text-muted-foreground" /></a>
                <a href={`tel:${c.phone}`} onClick={(e) => e.stopPropagation()} className="p-1 hidden sm:block"><Phone className="h-4 w-4 text-muted-foreground" /></a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map((c) => (
            <div key={c.id} onClick={() => setSelectedContact(c)} className="bg-card rounded-xl border p-4 hover:shadow-md cursor-pointer transition group">
              <div className="flex justify-between mb-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleFav(c.id); }}>
                  {c.favourite ? <Star className="h-4 w-4 text-warning fill-warning" /> : <StarOff className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />}
                </button>
              </div>
              <p className="font-semibold text-sm truncate">{c.name}</p>
              <p className="text-xs text-muted-foreground truncate">{c.company || c.email}</p>
              {c.tags.length > 0 && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {c.tags.slice(0, 2).map((t) => (
                    <span key={t} className="bg-primary/10 text-primary px-1.5 py-0 rounded text-[10px]">{t}</span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2 mt-2 pt-2 border-t">
                {c.notes.length > 0 && <span className="text-[10px] text-muted-foreground">{c.notes.length} notes</span>}
                {c.source === "Card Lead" && <span className="text-[10px] text-primary/70 font-medium">● Lead</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Follow-up Reminders */}
      <div className="mt-8 bg-card rounded-xl border p-5 sm:p-6">
        <FollowUpReminders />
      </div>

      {/* Add Contact Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Contact</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <Input placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            <Input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            <Button onClick={addContact} className="w-full">Add Contact</Button>
          </div>
        </DialogContent>
      </Dialog>

      {selectedContact && (
        <ContactDetailDialog
          contact={selectedContact} onClose={() => setSelectedContact(null)}
          onDelete={deleteContact} onToggleFav={toggleFav} onUpdate={updateContact}
        />
      )}
    </div>
  );
}
