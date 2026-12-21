import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISocialLink extends Document {
  platform: string;
  label: string;
  iconKey: string;
  url: string;
  showInHero: boolean;
  showInFooter: boolean;
  isVisible: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const SocialLinkSchema = new Schema<ISocialLink>(
  {
    platform: { type: String, required: true, trim: true, maxlength: 60 },
    label: { type: String, required: true, trim: true, maxlength: 60 },
    iconKey: { type: String, required: true, trim: true, maxlength: 40 },
    // Empty URLs are allowed in Admin and automatically hidden on the public site
    url: { type: String, trim: true, default: "" },
    showInHero: { type: Boolean, default: true },
    showInFooter: { type: Boolean, default: true },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

SocialLinkSchema.index({ isVisible: 1, displayOrder: 1 });

export const SocialLink: Model<ISocialLink> =
  mongoose.models.SocialLink ??
  mongoose.model<ISocialLink>("SocialLink", SocialLinkSchema);
