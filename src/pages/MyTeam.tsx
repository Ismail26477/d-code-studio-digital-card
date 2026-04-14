import { useState, useMemo } from "react";
import { UserPlus, MoreVertical, Trash2, Shield, Search, Mail, Link2, Copy, Users, UserCheck, Clock, ChevronDown, Check, X, ArrowUpDown } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";
import { SectionGuide } from "@/components/SectionGuide";

const teamGuideSteps = [
  { title: "Manage Your Team", description: "Add team members, assign roles, and manage permissions. Everyone gets their own digital business card.", icon: Users },
  { title: "Invite via Email or Link", description: "Send invitations by email or generate a shareable invite link for quick onboarding.", icon: Mail },
  { title: "Role-Based Access", description: "Assign Admin, Team Member, or Viewer roles to control what each person can see and do.", icon: Shield },
  { title: "Track Activity", description: "See who's active, when they last logged in, and monitor team engagement at a glance.", icon: Clock },
];

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "active" | "pending" | "expired";
  joined: string;
  lastActive?: string;
}

const roleDescriptions: Record<string, string> = {
  Admin: "Full access to all settings and data",
  "Team Member": "Can create & manage own cards",
  Viewer: "Read-only access to shared data",
};

export default function MyTeam() {
  const isMobile = useIsMobile();
  const [members, setMembers] = useState<Member[]>([
    { id: "1", name: "You (Admin)", email: "admin@dcodestudio.com", role: "Admin", department: "Management", status: "active", joined: "2025-01-15", lastActive: "Just now" },
    { id: "2", name: "Priya Patel", email: "priya@dcodestudio.com", role: "Team Member", department: "Sales", status: "active", joined: "2025-03-20", lastActive: "2 hours ago" },
    { id: "3", name: "Amit Kumar", email: "amit@dcodestudio.com", role: "Team Member", department: "Marketing", status: "active", joined: "2025-06-10", lastActive: "1 day ago" },
    { id: "4", name: "Sneha Reddy", email: "sneha@dcodestudio.com", role: "Viewer", department: "Design", status: "pending", joined: "2026-01-05" },
  ]);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteMethod, setInviteMethod] = useState<"email" | "link">("email");
  const [form, setForm] = useState({ name: "", email: "", role: "Team Member", department: "" });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"name" | "joined" | "role">("name");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    let list = members.filter(m => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === "All" || m.role === roleFilter;
      const matchStatus = statusFilter === "All" || m.status === statusFilter;
      return matchSearch && matchRole && matchStatus;
    });
    list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "joined") return new Date(b.joined).getTime() - new Date(a.joined).getTime();
      return a.role.localeCompare(b.role);
    });
    return list;
  }, [members, search, roleFilter, statusFilter, sortBy]);

  const stats = {
    total: members.length,
    active: members.filter(m => m.status === "active").length,
    pending: members.filter(m => m.status === "pending").length,
  };

  const invite = () => {
    if (!form.email) { toast.error("Email required"); return; }
    setMembers([...members, {
      id: Date.now().toString(),
      name: form.name || form.email,
      email: form.email,
      role: form.role,
      department: form.department,
      status: "pending",
      joined: new Date().toISOString().split("T")[0],
    }]);
    setForm({ name: "", email: "", role: "Team Member", department: "" });
    setShowInvite(false);
    toast.success("Invitation sent!");
  };

  const copyInviteLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/invite?team=dcodestudio`);
    toast.success("Invite link copied!");
  };

  const remove = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
    setSelectedIds(selectedIds.filter(s => s !== id));
    toast.success("Member removed");
  };

  const changeRole = (id: string, role: string) => {
    setMembers(members.map(m => m.id === id ? { ...m, role } : m));
    toast.success("Role updated");
  };

  const resendInvite = (id: string) => {
    toast.success("Invite resent!");
  };

  const bulkRemove = () => {
    const removable = selectedIds.filter(id => id !== "1");
    setMembers(members.filter(m => !removable.includes(m.id)));
    setSelectedIds([]);
    toast.success(`${removable.length} members removed`);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) setSelectedIds([]);
    else setSelectedIds(filtered.map(m => m.id));
  };

  return (
    <div className="page-container animate-fade-in">
      <SectionGuide
        sectionKey="myteam"
        steps={teamGuideSteps}
        onAction={() => setShowInvite(true)}
        actionLabel="Invite Team Member"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display">My Team</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your team members and permissions</p>
        </div>
        <Button onClick={() => setShowInvite(true)} className="gap-2">
          <UserPlus className="h-4 w-4" /> Invite Member
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-card rounded-xl border p-4 text-center">
          <Users className="h-5 w-5 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{stats.total}</p>
          <p className="text-xs text-muted-foreground">Total Members</p>
        </div>
        <div className="bg-card rounded-xl border p-4 text-center">
          <UserCheck className="h-5 w-5 mx-auto mb-2 text-success" />
          <p className="text-2xl font-bold">{stats.active}</p>
          <p className="text-xs text-muted-foreground">Active</p>
        </div>
        <div className="bg-card rounded-xl border p-4 text-center">
          <Clock className="h-5 w-5 mx-auto mb-2 text-warning" />
          <p className="text-2xl font-bold">{stats.pending}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-28 h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Roles</SelectItem>
              <SelectItem value="Admin">Admin</SelectItem>
              <SelectItem value="Team Member">Member</SelectItem>
              <SelectItem value="Viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1 h-9"><ArrowUpDown className="h-3.5 w-3.5" /> Sort</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setSortBy("name")}>Name {sortBy === "name" && <Check className="h-3 w-3 ml-auto" />}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("joined")}>Join Date {sortBy === "joined" && <Check className="h-3 w-3 ml-auto" />}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("role")}>Role {sortBy === "role" && <Check className="h-3 w-3 ml-auto" />}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
          <span className="text-sm font-medium">{selectedIds.length} selected</span>
          <Button size="sm" variant="destructive" onClick={bulkRemove} className="gap-1 h-7 text-xs">
            <Trash2 className="h-3 w-3" /> Remove
          </Button>
          <Button size="sm" variant="outline" onClick={() => setSelectedIds([])} className="h-7 text-xs">
            <X className="h-3 w-3" /> Clear
          </Button>
        </div>
      )}

      {/* Members List / Table */}
      {isMobile ? (
        /* Card Layout for Mobile */
        <div className="space-y-3">
          {filtered.map(m => (
            <div key={m.id} className="bg-card rounded-xl border p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleSelect(m.id)} className={`h-5 w-5 rounded border flex items-center justify-center text-xs transition ${selectedIds.includes(m.id) ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30"}`}>
                    {selectedIds.includes(m.id) && <Check className="h-3 w-3" />}
                  </button>
                  <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                    {m.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  </div>
                </div>
                {m.id !== "1" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-1 hover:bg-secondary rounded"><MoreVertical className="h-4 w-4" /></button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => changeRole(m.id, "Admin")}><Shield className="h-4 w-4 mr-2" /> Make Admin</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => changeRole(m.id, "Team Member")}>Make Member</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => changeRole(m.id, "Viewer")}>Make Viewer</DropdownMenuItem>
                      {m.status === "pending" && <DropdownMenuItem onClick={() => resendInvite(m.id)}><Mail className="h-4 w-4 mr-2" /> Resend Invite</DropdownMenuItem>}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => remove(m.id)} className="text-destructive"><Trash2 className="h-4 w-4 mr-2" /> Remove</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${m.role === "Admin" ? "bg-primary/10 text-primary" : m.role === "Team Member" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                  {m.role}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${m.status === "active" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                  {m.status}
                </span>
                {m.department && <span className="text-xs text-muted-foreground">{m.department}</span>}
                {m.lastActive && <span className="text-[10px] text-muted-foreground ml-auto">{m.lastActive}</span>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table Layout for Desktop */
        <div className="bg-card rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-secondary/50">
                  <th className="text-left p-3 w-8">
                    <button onClick={toggleSelectAll} className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] transition ${selectedIds.length === filtered.length && filtered.length > 0 ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30"}`}>
                      {selectedIds.length === filtered.length && filtered.length > 0 && <Check className="h-3 w-3" />}
                    </button>
                  </th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground">User</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Role</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Department</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Status</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Last Active</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Joined</th>
                  <th className="text-right p-3 text-xs font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(m => (
                  <tr key={m.id} className="border-b last:border-0 hover:bg-secondary/30 transition">
                    <td className="p-3">
                      <button onClick={() => toggleSelect(m.id)} className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] transition ${selectedIds.includes(m.id) ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30"}`}>
                        {selectedIds.includes(m.id) && <Check className="h-3 w-3" />}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                          {m.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${m.role === "Admin" ? "bg-primary/10 text-primary" : m.role === "Team Member" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                        {m.role}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">{m.department || "—"}</td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${m.status === "active" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{m.lastActive || "—"}</td>
                    <td className="p-3 text-xs text-muted-foreground">{m.joined}</td>
                    <td className="p-3 text-right">
                      {m.id !== "1" && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1.5 hover:bg-secondary rounded"><MoreVertical className="h-4 w-4" /></button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => changeRole(m.id, "Admin")}><Shield className="h-4 w-4 mr-2" /> Make Admin</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => changeRole(m.id, "Team Member")}>Make Member</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => changeRole(m.id, "Viewer")}>Make Viewer</DropdownMenuItem>
                            {m.status === "pending" && (
                              <DropdownMenuItem onClick={() => resendInvite(m.id)}><Mail className="h-4 w-4 mr-2" /> Resend Invite</DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => remove(m.id)} className="text-destructive"><Trash2 className="h-4 w-4 mr-2" /> Remove</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-10 w-10 mx-auto mb-2 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No members found</p>
            </div>
          )}
        </div>
      )}

      {/* Invite Dialog */}
      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent>
          <DialogHeader><DialogTitle>Invite Team Member</DialogTitle></DialogHeader>

          {/* Invite method tabs */}
          <div className="flex gap-2 mb-4">
            <button onClick={() => setInviteMethod("email")} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition ${inviteMethod === "email" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              <Mail className="h-4 w-4" /> Email Invite
            </button>
            <button onClick={() => setInviteMethod("link")} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition ${inviteMethod === "link" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              <Link2 className="h-4 w-4" /> Invite Link
            </button>
          </div>

          {inviteMethod === "email" ? (
            <div className="space-y-3">
              <Input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Email *" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              <Input placeholder="Department" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} />
              <Select value={form.role} onValueChange={v => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(roleDescriptions).map(([role, desc]) => (
                    <SelectItem key={role} value={role}>
                      <div>
                        <span>{role}</span>
                        <span className="text-xs text-muted-foreground ml-2">— {desc}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={invite} className="w-full">Send Invitation</Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Share this link to invite members to your team.</p>
              <div className="flex gap-2">
                <Input readOnly value={`${window.location.origin}/invite?team=dcodestudio`} className="text-xs" />
                <Button onClick={copyInviteLink} variant="outline" className="gap-1 shrink-0">
                  <Copy className="h-4 w-4" /> Copy
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">New members will join as "Team Member" by default.</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
