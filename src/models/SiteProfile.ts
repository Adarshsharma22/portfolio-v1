import mongoose, { Schema, type Document, type Model } from "mongoose";
import { SINGLETON_KEY } from "@/lib/constants";
import { ImageAssetSchema, type IImageAsset } from "./shared";

export interface ISiteProfile extends Document {
  key: string;
  fullName: string;
  firstName: string;
  lastName: string;
  headline: string;
  email: string;
  phone: string;
  showPhonePublicly: boolean;
  location: string;
  availabilityLabel: string;
  isAvailable: boolean;
  photo: IImageAsset;
  updatedAt: Date;
}

const SiteProfileSchema = new Schema<ISiteProfile>(
  {
    key: { type: String, default: SINGLETON_KEY, unique: true, immutable: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    firstName: { type: String, required: true, trim: true, maxlength: 60 },
    lastName: { type: String, required: true, trim: true, maxlength: 60 },
    headline: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    // Per owner decision: hidden publicly by default, toggleable in Admin
    showPhonePublicly: { type: Boolean, default: false },
    location: { type: String, trim: true, maxlength: 160, default: "" },
    availabilityLabel: { type: String, trim: true, maxlength: 120, default: "" },
    isAvailable: { type: Boolean, default: true },
    photo: {
      type: ImageAssetSchema,
      default: () => ({ url: "", publicId: "", alt: "", focalX: 56, focalY: 26 }),
    },
  },
  { timestamps: true }
);

export const SiteProfile: Model<ISiteProfile> =
  mongoose.models.SiteProfile ??
  mongoose.model<ISiteProfile>("SiteProfile", SiteProfileSchema);
