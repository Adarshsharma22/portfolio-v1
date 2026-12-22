export type ThemeName = "black" | "white" | "signature" | "green";

export const DEFAULT_THEME: ThemeName = "black";
export const THEME_STORAGE_KEY = "portfolio-theme";

export interface ThemeOptionMeta {
  id: ThemeName;
  label: string;
  shortLabel: string;
  roleLabel: string;
  description: string;
  swatches: [string, string, string, string];
}

export const THEME_OPTIONS: readonly ThemeOptionMeta[] = [
  {
    id: "black",
    label: "Premium Black",
    shortLabel: "Black",
    roleLabel: "Default",
    description: "Minimal monochrome dark canvas",
    swatches: ["#0D0D0D", "#151515", "#FFFFFF", "#2B2B2B"],
  },
  {
    id: "white",
    label: "Clean White",
    shortLabel: "White",
    roleLabel: "Light",
    description: "Crisp light editorial canvas",
    swatches: ["#FAFAFA", "#FFFFFF", "#111111", "#DEDED9"],
  },
  {
    id: "signature",
    label: "Navy / Peach / Burgundy",
    shortLabel: "Signature",
    roleLabel: "Signature",
    description: "Custom palette — #161E2F · #FFA586 · #541A2E",
    swatches: ["#161E2F", "#242F49", "#FFA586", "#541A2E"],
  },
  {
    id: "green",
    label: "Green Theme",
    shortLabel: "Green",
    roleLabel: "Nature",
    description: "Dark botanical palette — #0F0F0F · #202020 · #5DD62C · #337418",
    swatches: ["#0F0F0F", "#202020", "#5DD62C", "#337418"],
  },
] as const;

export function isThemeName(value: unknown): value is ThemeName {
  return (
    value === "black" ||
    value === "white" ||
    value === "signature" ||
    value === "green"
  );
}
