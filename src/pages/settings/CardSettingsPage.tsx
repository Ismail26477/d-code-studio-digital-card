import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Palette, Layout, Eye, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { cardTemplates, CardTemplatePicker, CardPreviewRenderer, type CardTemplate } from "@/components/card-templates";

const fontOptions = ["Inter", "Plus Jakarta Sans", "Poppins", "Roboto", "Georgia"];

export default function CardSettingsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cardId, setCardId] = useState<string | null>(null);

  const [brandColor, setBrandColor] = useState("#3B82F6");
  const [accentColor, setAccentColor] = useState("#8B5CF6");
  const [templateId, setTemplateId] = useState("gradient");
  const [font, setFont] = useState("Plus Jakarta Sans");
  const [showLogo, setShowLogo] = useState(true);
  const [showQR, setShowQR] = useState(true);
  const [showSocial, setShowSocial] = useState(true);
  const [roundedCorners, setRoundedCorners] = useState(true);

  // Card info for preview
  const [cardName, setCardName] = useState("Your Name");
  const [cardCompany, setCardCompany] = useState("");
  const [cardDesignation, setCardDesignation] = useState("");
  const [cardPhone, setCardPhone] = useState("");
  const [cardEmail, setCardEmail] = useState("");
  const [cardLinkedin, setCardLinkedin] = useState("");
  const [cardTwitter, setCardTwitter] = useState("");
  const [cardProfileImage, setCardProfileImage] = useState("");

  const getTemplate = (id: string) => cardTemplates.find((t) => t.id === id) || cardTemplates[0];

  useEffect(() => {
    if (!user) return;
    const fetchPrimaryCard = async () => {
      setLoading(true);
      // Get user's primary card, or first card
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .eq("owner_user_id", user.id)
        .order("is_primary", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Error fetching card:", error);
        toast.error("Failed to load card settings");
      }

      if (data) {
        setCardId(data.id);
        setBrandColor(data.primary_color || "#3B82F6");
        setAccentColor(data.accent_color || "#8B5CF6");
        setTemplateId(data.template_id || "gradient");
        setFont(data.font || "Plus Jakarta Sans");
        setCardName(data.name || "Your Name");
        setCardCompany(data.company || "");
        setCardDesignation(data.designation || "");
        setCardPhone(data.phone || "");
        setCardEmail(data.email || "");
        setCardLinkedin(data.linkedin || "");
        setCardTwitter(data.twitter || "");
        setCardProfileImage(data.profile_image_url || "");
      }
      setLoading(false);
    };
    fetchPrimaryCard();
  }, [user]);

  const save = async () => {
    if (!cardId) {
      toast.error("No card found. Create a card first from My Cards.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("cards").update({
      primary_color: brandColor,
      accent_color: accentColor,
      template_id: templateId,
      font: font,
    }).eq("id", cardId);

    if (error) {
      toast.error("Failed to save card settings");
      console.error(error);
    } else {
      toast.success("Card settings saved!");
    }
    setSaving(false);
  };

  const selectedTemplate = getTemplate(templateId);

  const previewCard = {
    name: cardName,
    company: cardCompany,
    designation: cardDesignation,
    phone: cardPhone,
    email: cardEmail,
    linkedin: cardLinkedin,
    twitter: cardTwitter,
    instagram: "",
    facebook: "",
    youtube: "",
    website: "",
    address: "",
    tagline: "",
  };

  if (loading) {
    return (
      <div className="page-container animate-fade-in">
        <div className="flex items-center justify-center py-20 text-muted-foreground gap-2">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading card settings...
        </div>
      </div>
    );
  }

  if (!cardId) {
    return (
      <div className="page-container animate-fade-in">
        <h1 className="text-2xl font-bold font-display mb-6">Card Settings</h1>
        <div className="text-center py-20 text-muted-foreground">
          <p>No card found. Please create a card first from the <strong>My Cards</strong> page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      <h1 className="text-2xl font-bold font-display mb-6">Card Settings</h1>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Settings */}
        <div className="lg:col-span-3 space-y-6">
          {/* Branding */}
          <div className="bg-card rounded-xl border p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              <h2 className="section-title">Colors</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Primary Color</label>
                <div className="flex gap-2">
                  <input type="color" value={brandColor} onChange={e => setBrandColor(e.target.value)} className="h-10 w-10 rounded cursor-pointer border" />
                  <Input value={brandColor} onChange={e => setBrandColor(e.target.value)} className="flex-1" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Accent Color</label>
                <div className="flex gap-2">
                  <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="h-10 w-10 rounded cursor-pointer border" />
                  <Input value={accentColor} onChange={e => setAccentColor(e.target.value)} className="flex-1" />
                </div>
              </div>
            </div>
          </div>

          {/* Template & Font */}
          <div className="bg-card rounded-xl border p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Layout className="h-5 w-5 text-primary" />
              <h2 className="section-title">Template & Font</h2>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Choose Template</label>
              <CardTemplatePicker
                selected={templateId}
                onSelect={(t: CardTemplate) => {
                  setTemplateId(t.id);
                  setBrandColor(t.defaultPrimary);
                  setAccentColor(t.defaultAccent);
                  setFont(t.font);
                }}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Font</label>
              <Select value={font} onValueChange={setFont}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {fontOptions.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Display Options */}
          <div className="bg-card rounded-xl border p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              <h2 className="section-title">Display Options</h2>
            </div>
            <div className="space-y-3">
              {[
                { label: "Show Company Logo", val: showLogo, set: setShowLogo },
                { label: "Show QR Code", val: showQR, set: setShowQR },
                { label: "Show Social Links", val: showSocial, set: setShowSocial },
                { label: "Rounded Corners", val: roundedCorners, set: setRoundedCorners },
              ].map(opt => (
                <div key={opt.label} className="flex justify-between items-center">
                  <span className="text-sm">{opt.label}</span>
                  <Switch checked={opt.val} onCheckedChange={opt.set} />
                </div>
              ))}
            </div>
          </div>

          <Button onClick={save} disabled={saving} className="w-full sm:w-auto gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Card Settings
          </Button>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          <div className="sticky top-24">
            <h3 className="section-title mb-3">Live Preview</h3>
            <div className="rounded-xl overflow-hidden shadow-lg">
              <CardPreviewRenderer
                template={selectedTemplate}
                card={previewCard}
                colors={{ primary: brandColor, accent: accentColor }}
                font={font}
                profileImageUrl={cardProfileImage}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Template: {selectedTemplate.name} · Font: {font}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
