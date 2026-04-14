import { useState, useEffect, useCallback } from "react";
import { Plus, Share2, Edit, Eye, Mail, QrCode, Trash2, Download, Printer, Palette, CreditCard, Sparkles, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionGuide } from "@/components/SectionGuide";
import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { cardTemplates, CardTemplatePicker, CardPreviewRenderer, type CardTemplate } from "@/components/card-templates";
import { FirstTimeCardSlider } from "@/components/FirstTimeCardSlider";
import { CardFormFields, type CardFormValues } from "@/components/CardFormFields";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const fontOptions = ["Inter", "Plus Jakarta Sans", "Poppins", "Roboto", "Georgia"];

interface Card {
  id: string;
  name: string;
  company: string;
  designation: string;
  phone: string;
  email: string;
  primary: boolean;
  templateId: string;
  primaryColor: string;
  accentColor: string;
  font: string;
  type: string;
  website: string;
  address: string;
  linkedin: string;
  twitter: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tagline: string;
  profileImageUrl: string;
}

const defaultTemplate = cardTemplates[0];

const emptyForm: CardFormValues = {
  name: "", company: "", designation: "", phone: "", email: "", type: "Business",
  website: "", address: "", linkedin: "", twitter: "", instagram: "", facebook: "", youtube: "", tagline: "",
};

export default function MyCard() {
  const { user } = useAuth();
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editCard, setEditCard] = useState<Card | null>(null);
  const [shareCard, setShareCard] = useState<Card | null>(null);
  const [qrCard, setQrCard] = useState<Card | null>(null);
  const [previewCard, setPreviewCard] = useState<Card | null>(null);
  const [styleCard, setStyleCard] = useState<Card | null>(null);
  const [form, setForm] = useState<CardFormValues>({ ...emptyForm });
  const [createImageUrl, setCreateImageUrl] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const getTemplate = (id: string) => cardTemplates.find((t) => t.id === id) || defaultTemplate;

  const uploadProfileImage = async (file: File, cardId?: string): Promise<string | null> => {
    if (!user) return null;
    setUploadingImage(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${cardId || "new"}-${Date.now()}.${fileExt}`;
      const { error } = await supabase.storage.from("profile-photos").upload(fileName, file, { upsert: true });
      if (error) { toast.error("Failed to upload image"); console.error(error); return null; }
      const { data: urlData } = supabase.storage.from("profile-photos").getPublicUrl(fileName);
      return urlData.publicUrl;
    } finally {
      setUploadingImage(false);
    }
  };

  const fetchCards = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("cards")
      .select("*")
      .eq("owner_user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      const dbCards: Card[] = data.map((c: any) => ({
        id: c.id,
        name: c.name || "",
        company: c.company || "",
        designation: c.designation || "",
        phone: c.phone || "",
        email: c.email || "",
        primary: c.is_primary || false,
        templateId: c.template_id || defaultTemplate.id,
        primaryColor: c.primary_color || defaultTemplate.defaultPrimary,
        accentColor: c.accent_color || defaultTemplate.defaultAccent,
        font: c.font || defaultTemplate.font,
        type: c.card_type || "Business",
        website: c.website || "",
        address: c.address || "",
        linkedin: c.linkedin || "",
        twitter: c.twitter || "",
        instagram: c.instagram || "",
        facebook: c.facebook || "",
        youtube: c.youtube || "",
        tagline: c.tagline || "",
        profileImageUrl: c.profile_image_url || "",
      }));
      setCards(dbCards);
    }
    if (error) { console.error("Error fetching cards:", error); toast.error("Failed to load cards"); }
    setLoading(false);
  };

  useEffect(() => { fetchCards(); }, [user]);

  const createCard = async () => {
    if (!form.name) { toast.error("Name is required"); return; }
    if (!user) { toast.error("Please log in first"); return; }
    const { error } = await supabase.from("cards").insert({
      name: form.name, company: form.company, designation: form.designation,
      phone: form.phone, email: form.email, card_type: form.type,
      is_primary: cards.length === 0,
      template_id: defaultTemplate.id, primary_color: defaultTemplate.defaultPrimary,
      accent_color: defaultTemplate.defaultAccent, font: defaultTemplate.font,
      owner_user_id: user.id,
      website: form.website || null, address: form.address || null,
      linkedin: form.linkedin || null, twitter: form.twitter || null,
      instagram: form.instagram || null, facebook: form.facebook || null,
      youtube: form.youtube || null, tagline: form.tagline || null,
      profile_image_url: createImageUrl || null,
    });
    if (error) { toast.error("Failed to create card"); console.error(error); return; }
    setForm({ ...emptyForm });
    setCreateImageUrl("");
    setShowCreate(false);
    toast.success("Card created!");
    fetchCards();
  };

  const updateCard = async () => {
    if (!editCard) return;
    const { error } = await supabase.from("cards").update({
      name: editCard.name, company: editCard.company, designation: editCard.designation,
      phone: editCard.phone, email: editCard.email, card_type: editCard.type,
      website: editCard.website || null, address: editCard.address || null,
      linkedin: editCard.linkedin || null, twitter: editCard.twitter || null,
      instagram: editCard.instagram || null, facebook: editCard.facebook || null,
      youtube: editCard.youtube || null, tagline: editCard.tagline || null,
      profile_image_url: editImageUrl || editCard.profileImageUrl || null,
    }).eq("id", editCard.id);
    if (error) { toast.error("Failed to update card"); console.error(error); return; }
    setEditCard(null);
    setEditImageUrl("");
    toast.success("Card updated!");
    fetchCards();
  };

  const saveStyle = async () => {
    if (!styleCard) return;
    const { error } = await supabase.from("cards").update({
      template_id: styleCard.templateId, primary_color: styleCard.primaryColor,
      accent_color: styleCard.accentColor, font: styleCard.font,
    }).eq("id", styleCard.id);
    if (error) { toast.error("Failed to save style"); console.error(error); return; }
    setStyleCard(null);
    toast.success("Card style saved!");
    fetchCards();
  };

  const deleteCard = async (id: string) => {
    const { error } = await supabase.from("cards").delete().eq("id", id);
    if (error) { toast.error("Failed to delete card"); console.error(error); return; }
    toast.success("Card deleted");
    fetchCards();
  };

  if (loading) {
    return (
      <div className="page-container animate-fade-in">
        <div className="text-center py-20 text-muted-foreground">Loading cards...</div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      {cards.length > 0 && (
        <SectionGuide
          sectionKey="mycard"
          steps={[
            { title: "Your Digital Cards", description: "Create, customize, and manage your digital business cards. Each card gets its own unique link and QR code.", icon: CreditCard },
            { title: "Style & Customize", description: "Click 'Style' on any card to change templates, colors, and fonts. Make your card uniquely yours.", icon: Palette },
            { title: "Share Anywhere", description: "Share your card via WhatsApp, email, QR code, or copy the link. You can also download a vCard file.", icon: Share2 },
          ]}
          onAction={() => setShowCreate(true)}
          actionLabel="Create New Card"
        />
      )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold font-display">My Cards</h1>
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" /> New Card
        </Button>
      </div>

      {cards.length === 0 && <FirstTimeCardSlider onCreateClick={() => setShowCreate(true)} />}


      <div className="space-y-6">
        {cards.map((card, i) => {
          const tmpl = getTemplate(card.templateId);
          return (
            <div key={card.id} className="bg-card rounded-xl border p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {card.profileImageUrl ? (
                    <img src={card.profileImageUrl} alt={card.name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-success/20 text-success flex items-center justify-center text-sm font-bold">
                      {card.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-muted-foreground">CARD {i + 1} · {card.type}</p>
                    <p className="font-semibold">{card.name}</p>
                    {card.tagline && <p className="text-xs text-muted-foreground">{card.tagline}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {card.primary && (
                    <span className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full">PRIMARY</span>
                  )}
                  <button onClick={() => deleteCard(card.id)} className="p-1.5 hover:bg-secondary rounded">
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden shadow-lg">
                <CardPreviewRenderer template={tmpl} card={card} colors={{ primary: card.primaryColor, accent: card.accentColor }} font={card.font} profileImageUrl={card.profileImageUrl} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                {card.phone && <p>📞 {card.phone}</p>}
                {card.email && <p>✉️ {card.email}</p>}
                {card.website && <p>🌐 {card.website}</p>}
                {card.address && <p>📍 {card.address}</p>}
                {card.linkedin && <p>💼 LinkedIn</p>}
                {card.instagram && <p>📸 Instagram</p>}
                {card.twitter && <p>🐦 Twitter</p>}
                {card.facebook && <p>📘 Facebook</p>}
                {card.youtube && <p>▶️ YouTube</p>}
              </div>

              <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => setStyleCard({ ...card })} className="gap-1 text-xs">
                  <Palette className="h-3 w-3" /> Style
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShareCard(card)} className="gap-1 text-xs">
                  <Share2 className="h-3 w-3" /> Share
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setEditCard({ ...card }); setEditImageUrl(card.profileImageUrl); }} className="gap-1 text-xs">
                  <Edit className="h-3 w-3" /> Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPreviewCard(card)} className="gap-1 text-xs">
                  <Eye className="h-3 w-3" /> Preview
                </Button>
                <Button variant="outline" size="sm" onClick={() => toast.success("Email signature copied!")} className="gap-1 text-xs hidden sm:inline-flex">
                  <Mail className="h-3 w-3" /> Email Sig
                </Button>
                <Button variant="outline" size="sm" onClick={() => setQrCard(card)} className="gap-1 text-xs">
                  <QrCode className="h-3 w-3" /> QR
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg max-h-[90vh]">
          <DialogHeader><DialogTitle>Create New Card</DialogTitle></DialogHeader>
          <CardFormFields
            values={form}
            onChange={setForm}
            profileImageUrl={createImageUrl}
            onImageUpload={async (file) => {
              const url = await uploadProfileImage(file);
              if (url) setCreateImageUrl(url);
            }}
            uploadingImage={uploadingImage}
          />
          <Button onClick={createCard} className="w-full mt-2">Create Card</Button>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editCard} onOpenChange={() => setEditCard(null)}>
        <DialogContent className="max-w-lg max-h-[90vh]">
          <DialogHeader><DialogTitle>Edit Card</DialogTitle></DialogHeader>
          {editCard && (
            <>
              <CardFormFields
                values={{
                  name: editCard.name, company: editCard.company, designation: editCard.designation,
                  phone: editCard.phone, email: editCard.email, type: editCard.type,
                  website: editCard.website, address: editCard.address, linkedin: editCard.linkedin,
                  twitter: editCard.twitter, instagram: editCard.instagram, facebook: editCard.facebook,
                  youtube: editCard.youtube, tagline: editCard.tagline,
                }}
                onChange={(v) => setEditCard({ ...editCard, ...v })}
                profileImageUrl={editImageUrl}
                onImageUpload={async (file) => {
                  const url = await uploadProfileImage(file, editCard.id);
                  if (url) setEditImageUrl(url);
                }}
                uploadingImage={uploadingImage}
              />
              <Button onClick={updateCard} className="w-full mt-2">Save Changes</Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Style Dialog */}
      <Dialog open={!!styleCard} onOpenChange={() => setStyleCard(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Customize Card Style</DialogTitle></DialogHeader>
          {styleCard && (
            <div className="space-y-5">
              <div>
                <p className="text-sm font-medium mb-2">Choose Template</p>
                <CardTemplatePicker
                  selected={styleCard.templateId}
                  onSelect={(t: CardTemplate) =>
                    setStyleCard({ ...styleCard, templateId: t.id, primaryColor: t.defaultPrimary, accentColor: t.defaultAccent, font: t.font })
                  }
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Primary Color</label>
                  <div className="flex gap-2">
                    <input type="color" value={styleCard.primaryColor} onChange={(e) => setStyleCard({ ...styleCard, primaryColor: e.target.value })} className="h-10 w-10 rounded cursor-pointer border" />
                    <Input value={styleCard.primaryColor} onChange={(e) => setStyleCard({ ...styleCard, primaryColor: e.target.value })} className="flex-1" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Accent Color</label>
                  <div className="flex gap-2">
                    <input type="color" value={styleCard.accentColor} onChange={(e) => setStyleCard({ ...styleCard, accentColor: e.target.value })} className="h-10 w-10 rounded cursor-pointer border" />
                    <Input value={styleCard.accentColor} onChange={(e) => setStyleCard({ ...styleCard, accentColor: e.target.value })} className="flex-1" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium mb-1 block">Font</label>
                  <Select value={styleCard.font} onValueChange={(f) => setStyleCard({ ...styleCard, font: f })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{fontOptions.map((f) => (<SelectItem key={f} value={f}>{f}</SelectItem>))}</SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Live Preview</p>
                <div className="rounded-xl overflow-hidden shadow-lg">
                  <CardPreviewRenderer template={getTemplate(styleCard.templateId)} card={styleCard} colors={{ primary: styleCard.primaryColor, accent: styleCard.accentColor }} font={styleCard.font} profileImageUrl={styleCard.profileImageUrl} />
                </div>
              </div>
              <Button onClick={saveStyle} className="w-full">Apply Style</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={!!shareCard} onOpenChange={() => setShareCard(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Share Card</DialogTitle></DialogHeader>
          <div className="mb-3">
            <p className="text-xs text-muted-foreground mb-1">Card Link</p>
            <div className="flex gap-2">
              <Input readOnly value={`${window.location.origin}/card/${shareCard?.id}`} className="text-xs" />
              <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/card/${shareCard?.id}`); toast.success("Link copied!"); }}>Copy</Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => { window.open(`https://wa.me/?text=${encodeURIComponent(`Check out my card: ${window.location.origin}/card/${shareCard?.id}`)}`, "_blank"); setShareCard(null); }}>WhatsApp</Button>
            <Button variant="outline" onClick={() => { window.open(`mailto:?subject=My Digital Card&body=${encodeURIComponent(`Check out my card: ${window.location.origin}/card/${shareCard?.id}`)}`, "_blank"); setShareCard(null); }}>Email</Button>
            <Button variant="outline" onClick={() => { window.open(`sms:?body=${encodeURIComponent(`Check out my card: ${window.location.origin}/card/${shareCard?.id}`)}`, "_blank"); setShareCard(null); }}>SMS</Button>
            <Button variant="outline" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/card/${shareCard?.id}`); toast.success("Link copied!"); setShareCard(null); }}>Copy Link</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* QR Dialog */}
      <Dialog open={!!qrCard} onOpenChange={() => setQrCard(null)}>
        <DialogContent className="text-center max-w-sm">
          <DialogHeader><DialogTitle>QR Code</DialogTitle></DialogHeader>
          <div className="flex flex-col items-center gap-4">
            <div className="bg-white p-4 rounded-xl inline-block" id="qr-code-container">
              <QRCodeSVG value={`${window.location.origin}/card/${qrCard?.id}`} size={200} level="H" includeMargin />
            </div>
            <p className="text-xs text-muted-foreground break-all">{`${window.location.origin}/card/${qrCard?.id}`}</p>
            <p className="text-sm text-muted-foreground">Scan to view {qrCard?.name}'s card</p>
            <div className="flex gap-2 w-full">
              <Button variant="outline" className="flex-1 gap-1" onClick={() => {
                const svg = document.querySelector("#qr-code-container svg");
                if (!svg) return;
                const svgData = new XMLSerializer().serializeToString(svg);
                const canvas = document.createElement("canvas"); canvas.width = 250; canvas.height = 250;
                const ctx = canvas.getContext("2d"); const img = new Image();
                img.onload = () => { ctx?.drawImage(img, 0, 0); const a = document.createElement("a"); a.download = `${qrCard?.name}-qr.png`; a.href = canvas.toDataURL("image/png"); a.click(); toast.success("QR downloaded!"); };
                img.src = "data:image/svg+xml;base64," + btoa(svgData);
              }}><Download className="h-4 w-4" /> Download</Button>
              <Button className="flex-1 gap-1" onClick={() => {
                const printWindow = window.open("", "_blank"); if (!printWindow) return;
                const svg = document.querySelector("#qr-code-container svg"); if (!svg) return;
                const svgData = new XMLSerializer().serializeToString(svg);
                printWindow.document.write(`<html><head><title>QR Code - ${qrCard?.name}</title><style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;margin:0}.card{text-align:center;padding:40px}h2{margin:0 0 4px}p{margin:4px 0;color:#666;font-size:14px}</style></head><body><div class="card"><h2>${qrCard?.name}</h2><p>${qrCard?.designation} · ${qrCard?.company}</p><div style="margin:24px 0">${svgData}</div><p style="font-size:12px;color:#999">Scan to view digital card</p></div></body></html>`);
                printWindow.document.close(); printWindow.print(); toast.success("Print dialog opened!");
              }}><Printer className="h-4 w-4" /> Print</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewCard} onOpenChange={() => setPreviewCard(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Card Preview</DialogTitle></DialogHeader>
          {previewCard && (
            <div className="rounded-xl overflow-hidden shadow-lg">
              <CardPreviewRenderer template={getTemplate(previewCard.templateId)} card={previewCard} colors={{ primary: previewCard.primaryColor, accent: previewCard.accentColor }} font={previewCard.font} profileImageUrl={previewCard.profileImageUrl} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
