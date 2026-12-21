import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IExperience extends Document {
  company: string;
  role: string;
  stackFocus: string;
  location: string;
  startDate: Date;
  endDate?: Date | null;
  isCurrent: boolean;
  bullets: string[];
  isVisible: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ExperienceSchema = new Schema<IExperience>(
  {
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    stackFocus: { type: String, trim: true, maxlength: 180, default: "" },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
    bullets: { type: [String], default: [] },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ExperienceSchema.index({ isVisible: 1, displayOrder: 1, startDate: -1 });

export const Experience: Model<IExperience> =
  mongoose.models.Experience ??
  mongoose.model<IExperience>("Experience", ExperienceSchema);
