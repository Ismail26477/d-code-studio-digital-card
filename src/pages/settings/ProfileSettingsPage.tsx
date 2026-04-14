import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { User, Camera, Lock, Mail, CreditCard, Users, Eye, CalendarDays, AlertTriangle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { SectionGuide } from "@/components/SectionGuide";

const profileGuideSteps = [
  { title: "Your Profile", description: "Update your display name and profile photo. This info appears across your dashboard and cards.", icon: User },
  { title: "Change Password", description: "Keep your account secure by updating your password regularly.", icon: Lock },
];

export default function ProfileSettingsPage() {
  const { user, signOut } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ cards: 0, leads: 0, views: 0, meetings: 0 });

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setEmail(user.email || "");

    // Fetch profile + stats in parallel
    Promise.all([
      supabase.from("profiles").select("display_name").eq("user_id", user.id).single(),
      supabase.from("cards").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
      supabase.from("leads").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
      supabase.from("meetings").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
    ]).then(([profileRes, cardsRes, leadsRes, meetingsRes]) => {
      if (profileRes.data) setDisplayName(profileRes.data.display_name || "");
      setStats({
        cards: cardsRes.count || 0,
        leads: leadsRes.count || 0,
        views: 0,
        meetings: meetingsRes.count || 0,
      });
      setLoading(false);
    });

    // Fetch view count
    supabase.from("cards").select("id").eq("owner_user_id", user.id).then(({ data: cards }) => {
      if (cards && cards.length > 0) {
        supabase.from("card_events").select("id", { count: "exact", head: true })
          .eq("event_type", "view")
          .in("card_id", cards.map(c => c.id))
          .then(({ count }) => {
            setStats(s => ({ ...s, views: count || 0 }));
          });
      }
    });
  }, [user]);

  const uploadAvatar = async (file: File) => {
    if (!user) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("profile-photos").upload(path, file, { upsert: true });
      if (error) { toast.error("Upload failed"); return; }
      const { data: urlData } = supabase.storage.from("profile-photos").getPublicUrl(path);
      setAvatarUrl(urlData.publicUrl);
      toast.success("Photo uploaded!");
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("user_id", user.id);
    if (error) { toast.error("Failed to save"); return; }
    toast.success("Profile updated!");
  };

  const changePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) { toast.error(error.message); return; }
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password changed!");
  };

  if (loading) {
    return <div className="page-container animate-fade-in"><p className="text-muted-foreground">Loading...</p></div>;
  }

  const initials = displayName
    ? displayName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : email?.[0]?.toUpperCase() || "?";

  const accountStats = [
    { label: "Cards", value: stats.cards, icon: CreditCard },
    { label: "Leads", value: stats.leads, icon: Users },
    { label: "Views", value: stats.views, icon: Eye },
    { label: "Meetings", value: stats.meetings, icon: CalendarDays },
  ];

  return (
    <div className="page-container animate-fade-in">
      <SectionGuide sectionKey="profile" steps={profileGuideSteps} />
      <h1 className="text-2xl font-bold font-display mb-6">Profile Settings</h1>

      <div className="max-w-2xl space-y-6">
        {/* Account Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {accountStats.map(s => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-card rounded-xl border p-4 text-center">
                <Icon className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            );
          })}
        </div>

        {/* Avatar & Name */}
        <div className="bg-card rounded-xl border p-5 space-y-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <h2 className="section-title">Personal Info</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-20 w-20 rounded-full object-cover border-2 border-primary" />
              ) : (
                <div className="h-20 w-20 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold border-2 border-primary/30">
                  {initials}
                </div>
              )}
              <label className="absolute inset-0 flex items-center justify-center bg-foreground/40 rounded-full opacity-0 group-hover:opacity-100 transition cursor-pointer">
                <Camera className="h-5 w-5 text-primary-foreground" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])}
                  disabled={uploading}
                />
              </label>
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">Profile Photo</p>
              <p className="text-xs text-muted-foreground">Click the avatar to upload a new photo</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Display Name</label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{email}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 rounded-lg p-3">
            <CalendarDays className="h-4 w-4 shrink-0" />
            Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "N/A"}
          </div>

          <Button onClick={saveProfile}>Save Profile</Button>
        </div>

        {/* Change Password */}
        <div className="bg-card rounded-xl border p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <h2 className="section-title">Change Password</h2>
          </div>

          <div className="space-y-3 max-w-sm">
            <div>
              <label className="text-sm font-medium mb-1 block">New Password</label>
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 6 characters" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Confirm Password</label>
              <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" />
            </div>
          </div>

          <Button onClick={changePassword} disabled={changingPassword}>
            {changingPassword ? "Changing..." : "Change Password"}
          </Button>
        </div>

        {/* Danger Zone */}
        <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <h2 className="text-sm font-semibold text-destructive">Danger Zone</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Once you delete your account, there is no going back. Please be certain.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => { signOut(); toast.success("Signed out"); }}>
              Sign Out
            </Button>
            <Button variant="destructive" size="sm" onClick={() => toast.error("Contact support to delete your account")}>
              Delete Account
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
