import mongoose, { Schema, type Document, type Model } from "mongoose";
import { SINGLETON_KEY } from "@/lib/constants";

export interface IAboutHighlight {
  label: string;
  value: string;
}

export interface IAboutContent extends Document {
  key: string;
  greeting: string;
  paragraphs: string[];
  objective: string;
  objectiveHighlights: string[];
  highlights: IAboutHighlight[];
  showPortrait: boolean;
  updatedAt: Date;
}

const AboutHighlightSchema = new Schema<IAboutHighlight>(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    value: { type: String, required: true, trim: true, maxlength: 120 },
  },
  { _id: false }
);

const AboutContentSchema = new Schema<IAboutContent>(
  {
    key: { type: String, default: SINGLETON_KEY, unique: true, immutable: true },
    greeting: { type: String, required: true, trim: true, maxlength: 200 },
    paragraphs: { type: [String], default: [] },
    objective: { type: String, trim: true, maxlength: 400, default: "" },
    objectiveHighlights: { type: [String], default: [] },
    highlights: { type: [AboutHighlightSchema], default: [] },
    showPortrait: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const AboutContent: Model<IAboutContent> =
  mongoose.models.AboutContent ??
  mongoose.model<IAboutContent>("AboutContent", AboutContentSchema);
