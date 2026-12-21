import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IAdminSession extends Document {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  lastActiveAt: Date;
  userAgent: string;
  ipHash: string;
  createdAt: Date;
}

const AdminSessionSchema = new Schema<IAdminSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      required: true,
      index: true,
    },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    lastActiveAt: { type: Date, default: () => new Date(), required: true },
    userAgent: { type: String, trim: true, maxlength: 300, default: "" },
    ipHash: { type: String, trim: true, maxlength: 64, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Automatic TTL purge when session expires
AdminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminSession: Model<IAdminSession> =
  mongoose.models.AdminSession ??
  mongoose.model<IAdminSession>("AdminSession", AdminSessionSchema);
