import { useRef } from "react";
import { Camera } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const cardTypes = ["Personal", "Business", "Corporate", "Freelancer", "Student", "Creative"];

export interface CardFormValues {
  name: string;
  company: string;
  designation: string;
  phone: string;
  email: string;
  type: string;
  website: string;
  address: string;
  linkedin: string;
  twitter: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tagline: string;
}

interface CardFormFieldsProps {
  values: CardFormValues;
  onChange: (v: CardFormValues) => void;
  profileImageUrl?: string;
  onImageUpload?: (file: File) => void;
  uploadingImage?: boolean;
}

export function CardFormFields({ values, onChange, profileImageUrl, onImageUpload, uploadingImage }: CardFormFieldsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
      {/* Profile Photo */}
      {onImageUpload && (
        <div className="flex flex-col items-center gap-2 pb-2">
          <div
            className="relative h-20 w-20 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden hover:border-primary transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            {profileImageUrl ? (
              <img src={profileImageUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <Camera className="h-6 w-6 text-muted-foreground" />
            )}
            {uploadingImage && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <button
            type="button"
            className="text-xs text-primary hover:underline"
            onClick={() => fileInputRef.current?.click()}
          >
            {profileImageUrl ? "Change Photo" : "Add Photo"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImageUpload(file);
              e.target.value = "";
            }}
          />
        </div>
      )}

      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Basic Info</p>
      <Input placeholder="Full Name *" value={values.name} onChange={(e) => onChange({ ...values, name: e.target.value })} />
      <Input placeholder="Tagline / Bio" value={values.tagline} onChange={(e) => onChange({ ...values, tagline: e.target.value })} />
      <Input placeholder="Company" value={values.company} onChange={(e) => onChange({ ...values, company: e.target.value })} />
      <Input placeholder="Designation / Title" value={values.designation} onChange={(e) => onChange({ ...values, designation: e.target.value })} />

      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pt-2">Contact Details</p>
      <Input placeholder="Phone" value={values.phone} onChange={(e) => onChange({ ...values, phone: e.target.value })} />
      <Input placeholder="Email" type="email" value={values.email} onChange={(e) => onChange({ ...values, email: e.target.value })} />
      <Input placeholder="Address" value={values.address} onChange={(e) => onChange({ ...values, address: e.target.value })} />
      <Input placeholder="Website (https://...)" value={values.website} onChange={(e) => onChange({ ...values, website: e.target.value })} />

      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pt-2">Social Media</p>
      <Input placeholder="LinkedIn URL" value={values.linkedin} onChange={(e) => onChange({ ...values, linkedin: e.target.value })} />
      <Input placeholder="Twitter / X URL" value={values.twitter} onChange={(e) => onChange({ ...values, twitter: e.target.value })} />
      <Input placeholder="Instagram URL" value={values.instagram} onChange={(e) => onChange({ ...values, instagram: e.target.value })} />
      <Input placeholder="Facebook URL" value={values.facebook} onChange={(e) => onChange({ ...values, facebook: e.target.value })} />
      <Input placeholder="YouTube URL" value={values.youtube} onChange={(e) => onChange({ ...values, youtube: e.target.value })} />

      <div>
        <label className="text-sm font-medium mb-1 block">Card Type</label>
        <Select value={values.type} onValueChange={(t) => onChange({ ...values, type: t })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {cardTypes.map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
