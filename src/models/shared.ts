import { Schema } from "mongoose";

export interface IImageAsset {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  alt: string;
  focalX: number;
  focalY: number;
}

export const ImageAssetSchema = new Schema<IImageAsset>(
  {
    url: { type: String, trim: true, default: "" },
    publicId: { type: String, trim: true, default: "" },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
    alt: { type: String, trim: true, default: "" },
    focalX: { type: Number, min: 0, max: 100, default: 50 },
    focalY: { type: Number, min: 0, max: 100, default: 50 },
  },
  { _id: false }
);
