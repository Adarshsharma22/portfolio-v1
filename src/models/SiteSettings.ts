import mongoose, { Schema, type Document, type Model } from "mongoose";
import { SINGLETON_KEY } from "@/lib/constants";

export interface ISectionVisibility {
  hero: boolean;
  about: boolean;
  skills: boolean;
  projects: boolean;
  experience: boolean;
  education: boolean;
  resume: boolean;
  contact: boolean;
}

export interface ISiteSettings extends Document {
  key: string;
  siteName: string;
  copyrightText: string;
  sectionVisibility: ISectionVisibility;
  showFooterAdminLink: boolean;
  contactFormEnabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  updatedAt: Date;
}

const SectionVisibilitySchema = new Schema<ISectionVisibility>(
  {
    hero: { type: Boolean, default: true },
    about: { type: Boolean, default: true },
    skills: { type: Boolean, default: true },
    projects: { type: Boolean, default: true },
    experience: { type: Boolean, default: true },
    education: { type: Boolean, default: true },
    resume: { type: Boolean, default: true },
    contact: { type: Boolean, default: true },
  },
  { _id: false }
);

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: SINGLETON_KEY, unique: true, immutable: true },
    siteName: { type: String, required: true, trim: true, maxlength: 120 },
    copyrightText: { type: String, trim: true, maxlength: 160, default: "" },
    sectionVisibility: {
      type: SectionVisibilitySchema,
      default: () => ({
        hero: true,
        about: true,
        skills: true,
        projects: true,
        experience: true,
        education: true,
        resume: true,
        contact: true,
      }),
    },
    showFooterAdminLink: { type: Boolean, default: true },
    contactFormEnabled: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ??
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
