import mongoose, { Schema, type Document, type Model } from "mongoose";
import { ImageAssetSchema, type IImageAsset } from "./shared";

export type ProjectStatus = "draft" | "published";

export interface IProject extends Document {
  slug: string;
  title: string;
  shortDescription: string;
  bullets: string[];
  techStack: string[];
  category: string;
  githubUrl: string;
  liveUrl: string;
  coverImage: IImageAsset;
  gallery: IImageAsset[];
  isFeatured: boolean;
  status: ProjectStatus;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 360,
    },
    bullets: { type: [String], default: [] },
    techStack: { type: [String], default: [] },
    category: { type: String, trim: true, maxlength: 60, default: "Full-Stack" },
    // Intentionally empty by default — never publish placeholder external URLs
    githubUrl: { type: String, trim: true, default: "" },
    liveUrl: { type: String, trim: true, default: "" },
    coverImage: {
      type: ImageAssetSchema,
      default: () => ({ url: "", publicId: "", alt: "", focalX: 50, focalY: 50 }),
    },
    gallery: { type: [ImageAssetSchema], default: [] },
    isFeatured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      required: true,
    },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProjectSchema.index({ status: 1, isFeatured: -1, displayOrder: 1 });

export const Project: Model<IProject> =
  mongoose.models.Project ?? mongoose.model<IProject>("Project", ProjectSchema);
