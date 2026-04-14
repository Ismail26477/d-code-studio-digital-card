import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  MessageSquare, Phone, Mail, MapPin, ChevronDown, ChevronUp, Download, Send,
  CalendarDays, Clock, CheckCircle2, Globe, ExternalLink,
} from "lucide-react";

interface CardData {
  id: string;
  name: string;
  company: string;
  designation: string;
  phone: string;
  email: string;
  address?: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  tagline?: string;
  profileImageUrl?: string;
  owner_user_id?: string;
}

const timeSlots = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM",
];

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}

function CardHeader() {
  return (
    <div className="bg-[hsl(220,50%,18%)] text-center py-3 px-4 sticky top-0 z-10">
      <a
        href="https://www.dcodestudio.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition-colors"
      >
        D-Code Studio <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}

function CardPreview({ card }: { card: CardData }) {
  return (
    <div className="relative bg-gradient-to-br from-[hsl(210,80%,45%)] via-[hsl(200,70%,55%)] to-[hsl(190,60%,65%)] rounded-2xl overflow-hidden shadow-2xl min-h-[200px]">
      <div className="absolute inset-0">
        <div className="absolute -left-10 -top-10 w-48 h-48 bg-[hsl(210,90%,35%)] rounded-full opacity-40" />
        <div className="absolute left-10 bottom-0 w-32 h-64 bg-[hsl(220,80%,30%)] rotate-12 opacity-30 rounded-3xl" />
        <div className="absolute right-0 bottom-0 w-40 h-40 bg-white/10 rounded-tl-[80px]" />
      </div>
      <div className="relative z-10 p-6 flex flex-col justify-between min-h-[200px]">
        <div className="flex items-start justify-between">
          {card.profileImageUrl && (
            <img src={card.profileImageUrl} alt={card.name} className="h-16 w-16 rounded-full object-cover border-2 border-white/30" />
          )}
          <div className="text-right flex-1">
            <p className="text-white font-bold text-lg leading-tight">{card.name}</p>
            <p className="text-white/80 text-sm mt-0.5">{card.designation}</p>
            {card.tagline && <p className="text-white/60 text-xs mt-1 italic">{card.tagline}</p>}
          </div>
        </div>
        <div className="text-right mt-6">
          <span className="text-white font-bold text-xl tracking-wide">{card.company}</span>
        </div>
      </div>
    </div>
  );
}

function ActionButtons({ onSave, onSendToggle }: { onSave: () => void; onSendToggle: () => void }) {
  return (
    <div className="flex gap-3">
      <Button variant="outline" className="flex-1 bg-white text-[hsl(220,50%,25%)] border-[hsl(220,30%,70%)] hover:bg-gray-50 font-semibold rounded-xl h-12 text-sm" onClick={onSave}>
        <Download className="h-4 w-4 mr-2" /> Save In Contacts
      </Button>
      <Button className="flex-1 bg-[hsl(220,50%,25%)] hover:bg-[hsl(220,50%,20%)] text-white font-semibold rounded-xl h-12 text-sm" onClick={onSendToggle}>
        <Send className="h-4 w-4 mr-2" /> Send Your Details
      </Button>
    </div>
  );
}

function ContactInfoSection({ card }: { card: CardData }) {
  return (
    <div className="bg-white rounded-2xl p-5 space-y-6 shadow-sm">
      <div>
        <p className="text-[11px] font-bold text-[hsl(220,70%,50%)] uppercase tracking-[0.15em] mb-1.5">Mobile</p>
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-medium text-gray-900">{card.phone}</p>
          <div className="flex gap-4">
            <button onClick={() => window.open(`sms:${card.phone}`, "_blank")} className="text-[hsl(220,50%,40%)] hover:text-[hsl(220,70%,50%)] transition-colors"><MessageSquare className="h-5 w-5" /></button>
            <button onClick={() => window.open(`https://wa.me/${card.phone.replace(/[\s+\-()]/g, "")}`, "_blank")} className="text-green-600 hover:text-green-700 transition-colors"><WhatsAppIcon className="h-5 w-5" /></button>
            <button onClick={() => window.open(`tel:${card.phone}`, "_blank")} className="text-[hsl(220,50%,40%)] hover:text-[hsl(220,70%,50%)] transition-colors"><Phone className="h-5 w-5" /></button>
          </div>
        </div>
      </div>
      <div>
        <p className="text-[11px] font-bold text-[hsl(220,70%,50%)] uppercase tracking-[0.15em] mb-1.5">Email</p>
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-medium text-gray-900">{card.email}</p>
          <button onClick={() => window.open(`mailto:${card.email}`, "_blank")} className="text-[hsl(220,50%,40%)] hover:text-[hsl(220,70%,50%)] transition-colors"><Mail className="h-5 w-5" /></button>
        </div>
      </div>
      {card.address && (
        <div>
          <p className="text-[11px] font-bold text-[hsl(220,70%,50%)] uppercase tracking-[0.15em] mb-1.5">Address</p>
          <div className="flex items-start justify-between gap-3">
            <p className="text-[15px] font-medium text-gray-900 leading-relaxed">{card.address}</p>
            <button onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(card.address || "")}`, "_blank")} className="text-[hsl(220,50%,40%)] hover:text-[hsl(220,70%,50%)] transition-colors mt-0.5 shrink-0"><MapPin className="h-5 w-5" /></button>
          </div>
        </div>
      )}
      {card.website && (
        <div>
          <p className="text-[11px] font-bold text-[hsl(220,70%,50%)] uppercase tracking-[0.15em] mb-1.5">Company Website</p>
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-medium text-gray-900 break-all">{card.website}</p>
            <button onClick={() => window.open(card.website, "_blank")} className="text-[hsl(220,50%,40%)] hover:text-[hsl(220,70%,50%)] transition-colors shrink-0"><Globe className="h-5 w-5" /></button>
          </div>
        </div>
      )}
      {(card.linkedin || card.twitter || card.instagram || card.facebook || card.youtube) && (
        <div>
          <p className="text-[11px] font-bold text-[hsl(220,70%,50%)] uppercase tracking-[0.15em] mb-3">Social Media</p>
          <div className="flex flex-wrap gap-3">
            {card.linkedin && <button onClick={() => window.open(card.linkedin, "_blank")} className="flex items-center gap-2 bg-[#0077B5]/10 text-[#0077B5] px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#0077B5]/20 transition-colors"><LinkedInIcon className="h-4 w-4" /> LinkedIn</button>}
            {card.twitter && <button onClick={() => window.open(card.twitter, "_blank")} className="flex items-center gap-2 bg-gray-100 text-gray-800 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">𝕏 Twitter</button>}
            {card.instagram && <button onClick={() => window.open(card.instagram, "_blank")} className="flex items-center gap-2 bg-pink-50 text-pink-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-pink-100 transition-colors">📸 Instagram</button>}
            {card.facebook && <button onClick={() => window.open(card.facebook, "_blank")} className="flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">📘 Facebook</button>}
            {card.youtube && <button onClick={() => window.open(card.youtube, "_blank")} className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors">▶️ YouTube</button>}
          </div>
        </div>
      )}
    </div>
  );
}

function MeetingSection({ card, senderForm }: { card: CardData; senderForm: any }) {
  const [show, setShow] = useState(false);
  const [meetingDate, setMeetingDate] = useState<Date | undefined>(undefined);
  const [meetingTime, setMeetingTime] = useState("");
  const [meetingNote, setMeetingNote] = useState("");
  const [booked, setBooked] = useState(false);

  const handleBook = async () => {
    if (!meetingDate || !meetingTime) { toast.error("Please select a date and time"); return; }
    const { error } = await supabase.from("meetings").insert({
      card_id: card.id,
      title: `Meeting with ${senderForm.firstName || "Visitor"} ${senderForm.lastName || ""}`.trim(),
      meeting_date: meetingDate.toISOString().split("T")[0],
      meeting_time: meetingTime,
      note: meetingNote || null,
      booked_by_email: senderForm.email || null,
      booked_by_name: `${senderForm.firstName || ""} ${senderForm.lastName || ""}`.trim() || null,
      owner_email: card.email || null,
      owner_user_id: card.owner_user_id || null,
      type: "meeting",
    });
    if (error) { toast.error("Failed to book meeting"); console.error(error); return; }
    supabase.functions.invoke("send-notification", {
      body: { card_id: card.id, type: "meeting", visitor_name: `${senderForm.firstName || "Visitor"} ${senderForm.lastName || ""}`.trim() },
    });
    setBooked(true);
    toast.success("Meeting booked successfully!");
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <button onClick={() => setShow(!show)} className="w-full flex items-center justify-between p-5">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-[hsl(220,70%,50%)]" />
          <span className="font-semibold text-gray-900">Book a Meeting</span>
        </div>
        {show ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
      </button>
      {show && (
        <div className="px-5 pb-5 space-y-4">
          {booked ? (
            <div className="text-center py-6 space-y-2">
              <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
              <p className="font-semibold text-gray-900">Meeting Booked!</p>
              <p className="text-sm text-gray-500">{meetingDate?.toLocaleDateString()} at {meetingTime}</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500">Select a date and time to schedule a meeting with {card.name}</p>
              <Calendar mode="single" selected={meetingDate} onSelect={setMeetingDate} disabled={(d) => d < new Date()} className="rounded-lg border mx-auto" />
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-400" />
                <Select value={meetingTime} onValueChange={setMeetingTime}>
                  <SelectTrigger className="flex-1"><SelectValue placeholder="Select time" /></SelectTrigger>
                  <SelectContent>{timeSlots.map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <Textarea placeholder="Add a note (optional)" value={meetingNote} onChange={(e) => setMeetingNote(e.target.value)} className="resize-none" rows={2} />
              <Button className="w-full bg-[hsl(220,70%,50%)] hover:bg-[hsl(220,70%,45%)] text-white rounded-xl" onClick={handleBook}>Confirm Meeting</Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SendDetailsSection({ card }: { card: CardData }) {
  const [show, setShow] = useState(false);
  const [sent, setSent] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", designation: "", company: "",
    address: "", address2: "", city: "", postalCode: "", country: "India", state: "", message: "",
  });

  const handleSubmit = async () => {
    if (!form.firstName || !form.email || !form.phone) { toast.error("Please fill in required fields (Name, Email, Phone)"); return; }
    if (!acceptPrivacy) { toast.error("Please accept the privacy policy"); return; }
    const { error } = await supabase.from("leads").insert({
      card_id: card.id,
      first_name: form.firstName,
      last_name: form.lastName || null,
      email: form.email,
      phone: form.phone,
      designation: form.designation || null,
      company: form.company || null,
      address: form.address || null,
      address2: form.address2 || null,
      city: form.city || null,
      postal_code: form.postalCode || null,
      country: form.country,
      state: form.state || null,
      message: form.message || null,
      owner_user_id: card.owner_user_id || null,
    });
    if (error) { toast.error("Failed to share details"); console.error(error); return; }
    supabase.functions.invoke("send-notification", {
      body: { card_id: card.id, type: "lead", visitor_name: `${form.firstName} ${form.lastName}`.trim() },
    });
    setSent(true);
    toast.success("Details shared successfully!");
  };

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <button onClick={() => setShow(!show)} className="w-full flex items-center justify-between p-5">
        <div>
          <span className="font-semibold text-gray-900">Send your details</span>
          <p className="text-xs text-gray-500 mt-0.5">The details will be sent to {card.name}</p>
        </div>
        {show ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
      </button>
      {show && (
        <div className="px-5 pb-5 space-y-3">
          {sent ? (
            <div className="text-center py-6 space-y-2">
              <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
              <p className="font-semibold text-gray-900">Details Shared Successfully</p>
            </div>
          ) : (
            <>
              <Input placeholder="Enter First Name*" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} />
              <Input placeholder="Enter Last Name" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} />
              <Input placeholder="Enter Email*" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
              <div className="flex gap-2">
                <Select defaultValue="+91">
                  <SelectTrigger className="w-28"><SelectValue placeholder="Code" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="+91">IN +91</SelectItem>
                    <SelectItem value="+1">US +1</SelectItem>
                    <SelectItem value="+44">UK +44</SelectItem>
                    <SelectItem value="+971">UAE +971</SelectItem>
                  </SelectContent>
                </Select>
                <Input placeholder="Enter Mobile Number*" value={form.phone} onChange={(e) => update("phone", e.target.value)} className="flex-1" />
              </div>
              <Input placeholder="Enter Designation" value={form.designation} onChange={(e) => update("designation", e.target.value)} />
              <Input placeholder="Enter Company" value={form.company} onChange={(e) => update("company", e.target.value)} />
              <Input placeholder="Enter Address" value={form.address} onChange={(e) => update("address", e.target.value)} />
              <Input placeholder="Enter Address 2" value={form.address2} onChange={(e) => update("address2", e.target.value)} />
              <div className="flex gap-2">
                <Input placeholder="Enter City" value={form.city} onChange={(e) => update("city", e.target.value)} className="flex-1" />
                <Input placeholder="Enter Postal Code" value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} className="flex-1" />
              </div>
              <Select value={form.country} onValueChange={(v) => update("country", v)}>
                <SelectTrigger className="flex-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="India">🇮🇳 India</SelectItem>
                  <SelectItem value="USA">🇺🇸 USA</SelectItem>
                  <SelectItem value="UK">🇬🇧 UK</SelectItem>
                  <SelectItem value="UAE">🇦🇪 UAE</SelectItem>
                </SelectContent>
              </Select>
              <Select value={form.state} onValueChange={(v) => update("state", v)}>
                <SelectTrigger className="flex-1"><SelectValue placeholder="Select State" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Karnataka">Karnataka</SelectItem>
                  <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                  <SelectItem value="Gujarat">Gujarat</SelectItem>
                </SelectContent>
              </Select>
              <Textarea placeholder="Enter a message (optional)" value={form.message} onChange={(e) => update("message", e.target.value)} className="resize-none" rows={2} />
              <div className="flex items-center gap-2 pt-2">
                <Checkbox checked={acceptPrivacy} onCheckedChange={(v) => setAcceptPrivacy(v === true)} id="privacy" />
                <label htmlFor="privacy" className="text-xs text-gray-500">
                  I hereby accept the <span className="text-[hsl(220,70%,50%)] font-medium">Privacy Policy</span>.
                </label>
              </div>
              <Button className="w-full bg-[hsl(220,70%,50%)] hover:bg-[hsl(220,70%,45%)] text-white mt-2 rounded-xl" onClick={handleSubmit}>Submit Details</Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function PublicCard() {
  const { id } = useParams();
  const [card, setCard] = useState<CardData | null>(null);
  const [showSendDetails, setShowSendDetails] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchCard = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .eq("id", id)
        .single();

      if (data && !error) {
        setCard({
          id: data.id,
          name: data.name,
          company: data.company,
          designation: data.designation,
          phone: data.phone,
          email: data.email,
          address: data.address || undefined,
          website: data.website || undefined,
          linkedin: data.linkedin || undefined,
          twitter: data.twitter || undefined,
          instagram: data.instagram || undefined,
          facebook: data.facebook || undefined,
          youtube: data.youtube || undefined,
          tagline: data.tagline || undefined,
          profileImageUrl: data.profile_image_url || undefined,
          owner_user_id: data.owner_user_id || undefined,
        });
        // Track card view event
        await supabase.from("card_events").insert({ card_id: data.id, event_type: "view" });
      }
      setLoading(false);
    };
    fetchCard();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[hsl(220,30%,12%)] flex items-center justify-center">
        <p className="text-white/50 text-sm">Loading...</p>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-[hsl(220,30%,12%)] flex items-center justify-center">
        <p className="text-white/50 text-sm">Card not found</p>
      </div>
    );
  }

  const handleSaveContact = async () => {
    const vcardLines = [
      "BEGIN:VCARD", "VERSION:3.0",
      `FN:${card.name}`, `ORG:${card.company}`, `TITLE:${card.designation}`,
      `TEL;TYPE=CELL:${card.phone}`, `EMAIL:${card.email}`,
    ];
    if (card.address) vcardLines.push(`ADR;TYPE=WORK:;;${card.address}`);
    if (card.website) vcardLines.push(`URL:${card.website}`);
    if (card.linkedin) vcardLines.push(`X-SOCIALPROFILE;TYPE=linkedin:${card.linkedin}`);
    if (card.twitter) vcardLines.push(`X-SOCIALPROFILE;TYPE=twitter:${card.twitter}`);
    if (card.instagram) vcardLines.push(`X-SOCIALPROFILE;TYPE=instagram:${card.instagram}`);
    if (card.facebook) vcardLines.push(`X-SOCIALPROFILE;TYPE=facebook:${card.facebook}`);
    if (card.tagline) vcardLines.push(`NOTE:${card.tagline}`);

    // Embed profile image in vCard
    if (card.profileImageUrl) {
      try {
        const response = await fetch(card.profileImageUrl);
        const blob = await response.blob();
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve) => {
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]);
          };
          reader.readAsDataURL(blob);
        });
        const mimeType = blob.type || "image/jpeg";
        vcardLines.push(`PHOTO;ENCODING=b;TYPE=${mimeType.split("/")[1].toUpperCase()}:${base64}`);
      } catch (e) {
        console.warn("Could not embed profile image in vCard:", e);
      }
    }

    vcardLines.push("END:VCARD");

    const blob = new Blob([vcardLines.join("\n")], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${card.name}.vcf`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Contact saved!");
  };

  return (
    <div className="min-h-screen bg-[hsl(220,35%,12%)]">
      <CardHeader />
      <div className="max-w-lg mx-auto px-4 py-5 space-y-4">
        <CardPreview card={card} />
        <ActionButtons onSave={handleSaveContact} onSendToggle={() => setShowSendDetails(!showSendDetails)} />
        <ContactInfoSection card={card} />
        <MeetingSection card={card} senderForm={{}} />
        <SendDetailsSection card={card} />
        <div className="text-center py-4">
          <p className="text-[11px] text-white/30">
            Powered by <span className="font-semibold text-white/50">D-Code Studio</span>
          </p>
        </div>
      </div>
    </div>
  );
}
