import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IResumeAsset extends Document {
  label: string;
  versionTag: string;
  publicId: string;
  secureUrl: string;
  originalFilename: string;
  fileSizeBytes: number;
  downloadCount: number;
  isActive: boolean;
  uploadedAt: Date;
}

const ResumeAssetSchema = new Schema<IResumeAsset>(
  {
    label: { type: String, required: true, trim: true, maxlength: 120 },
    versionTag: { type: String, trim: true, maxlength: 40, default: "v1" },
    publicId: { type: String, required: true, trim: true },
    secureUrl: { type: String, required: true, trim: true },
    originalFilename: { type: String, required: true, trim: true, maxlength: 200 },
    fileSizeBytes: { type: Number, required: true, min: 1 },
    downloadCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: false }
);

// Guarantees at most ONE active resume at the database level
ResumeAssetSchema.index(
  { isActive: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);

export const ResumeAsset: Model<IResumeAsset> =
  mongoose.models.ResumeAsset ??
  mongoose.model<IResumeAsset>("ResumeAsset", ResumeAssetSchema);
