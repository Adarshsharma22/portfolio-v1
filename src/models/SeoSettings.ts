import mongoose, { Schema, type Document, type Model } from "mongoose";
import { SINGLETON_KEY } from "@/lib/constants";
import { ImageAssetSchema, type IImageAsset } from "./shared";

export interface ISeoSettings extends Document {
  key: string;
  titleTemplate: string;
  defaultTitle: string;
  metaDescription: string;
  keywords: string[];
  canonicalUrl: string;
  ogImage: IImageAsset;
  twitterCard: "summary" | "summary_large_image";
  allowIndexing: boolean;
  updatedAt: Date;
}

const SeoSettingsSchema = new Schema<ISeoSettings>(
  {
    key: { type: String, default: SINGLETON_KEY, unique: true, immutable: true },
    titleTemplate: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "%s | Adarsh Sharma",
    },
    defaultTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    keywords: { type: [String], default: [] },
    // Left empty until production portfolio domain is configured
    canonicalUrl: { type: String, trim: true, default: "" },
    ogImage: {
      type: ImageAssetSchema,
      default: () => ({ url: "", publicId: "", alt: "", focalX: 50, focalY: 50 }),
    },
    twitterCard: {
      type: String,
      enum: ["summary", "summary_large_image"],
      default: "summary_large_image",
    },
    allowIndexing: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SeoSettings: Model<ISeoSettings> =
  mongoose.models.SeoSettings ??
  mongoose.model<ISeoSettings>("SeoSettings", SeoSettingsSchema);
