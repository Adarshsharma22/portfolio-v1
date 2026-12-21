import mongoose, { Schema, type Document, type Model } from "mongoose";

export type SkillKind = "technical" | "soft";

export interface ISkillCategory extends Document {
  title: string;
  kind: SkillKind;
  items: string[];
  isHighlighted: boolean;
  isVisible: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const SkillCategorySchema = new Schema<ISkillCategory>(
  {
    title: { type: String, required: true, trim: true, maxlength: 80 },
    kind: {
      type: String,
      enum: ["technical", "soft"],
      default: "technical",
      required: true,
    },
    items: { type: [String], default: [] },
    isHighlighted: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

SkillCategorySchema.index({ isVisible: 1, displayOrder: 1 });

export const SkillCategory: Model<ISkillCategory> =
  mongoose.models.SkillCategory ??
  mongoose.model<ISkillCategory>("SkillCategory", SkillCategorySchema);
