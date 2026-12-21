import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IEducation extends Document {
  degree: string;
  institution: string;
  location: string;
  startDate: Date;
  endDate?: Date | null;
  isCurrent: boolean;
  gradeOrNote: string;
  isVisible: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const EducationSchema = new Schema<IEducation>(
  {
    degree: { type: String, required: true, trim: true, maxlength: 180 },
    institution: { type: String, required: true, trim: true, maxlength: 220 },
    location: { type: String, trim: true, maxlength: 180, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
    gradeOrNote: { type: String, trim: true, maxlength: 240, default: "" },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

EducationSchema.index({ isVisible: 1, displayOrder: 1, startDate: -1 });

export const Education: Model<IEducation> =
  mongoose.models.Education ??
  mongoose.model<IEducation>("Education", EducationSchema);
