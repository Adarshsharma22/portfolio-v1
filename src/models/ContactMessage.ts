import mongoose, { Schema, type Document, type Model } from "mongoose";

export type MessageStatus = "unread" | "read" | "replied" | "archived";
export type EmailNotificationStatus = "pending" | "sent" | "failed" | "skipped";

export interface IContactMessage extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  adminNotes: string;
  ipHash: string;
  emailNotificationStatus: EmailNotificationStatus;
  emailNotificationError: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    subject: { type: String, required: true, trim: true, maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: {
      type: String,
      enum: ["unread", "read", "replied", "archived"],
      default: "unread",
      required: true,
    },
    adminNotes: { type: String, trim: true, maxlength: 2000, default: "" },
    ipHash: { type: String, trim: true, maxlength: 64, default: "" },
    // Tracks best-effort notification email status; message is ALWAYS persisted first
    emailNotificationStatus: {
      type: String,
      enum: ["pending", "sent", "failed", "skipped"],
      default: "pending",
      required: true,
    },
    emailNotificationError: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { timestamps: true }
);

ContactMessageSchema.index({ status: 1, createdAt: -1 });

export const ContactMessage: Model<IContactMessage> =
  mongoose.models.ContactMessage ??
  mongoose.model<IContactMessage>("ContactMessage", ContactMessageSchema);
