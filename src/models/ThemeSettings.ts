import mongoose, { Schema, type Document, type Model } from "mongoose";
import { SINGLETON_KEY } from "@/lib/constants";
import { DEFAULT_THEME, type ThemeName } from "@/types/theme";

export interface IThemeSettings extends Document {
  key: string;
  defaultTheme: ThemeName;
  enabledThemes: ThemeName[];
  allowUserSwitching: boolean;
  updatedAt: Date;
}

const VALID_THEMES: ThemeName[] = ["black", "white", "signature", "green"];

const ThemeSettingsSchema = new Schema<IThemeSettings>(
  {
    key: { type: String, default: SINGLETON_KEY, unique: true, immutable: true },
    defaultTheme: {
      type: String,
      enum: VALID_THEMES,
      default: DEFAULT_THEME,
      required: true,
    },
    enabledThemes: {
      type: [String],
      enum: VALID_THEMES,
      default: () => [...VALID_THEMES],
      validate: {
        validator: (arr: string[]) => arr.length >= 1,
        message: "At least one theme must remain enabled",
      },
    },
    allowUserSwitching: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ThemeSettings: Model<IThemeSettings> =
  mongoose.models.ThemeSettings ??
  mongoose.model<IThemeSettings>("ThemeSettings", ThemeSettingsSchema);
