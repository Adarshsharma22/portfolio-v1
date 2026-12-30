import { z } from "zod";
import { slugify } from "@/lib/utils";

const optionalUrlSchema = z
  .string()
  .trim()
  .default("")
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("mailto:") || val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s), mailto:, or relative URL (or empty)." }
  );

export const imageAssetSchema = z.object({
  url: optionalUrlSchema.default(""),
  publicId: z.string().trim().max(240).default(""),
  width: z.number().int().min(0).optional(),
  height: z.number().int().min(0).optional(),
  alt: z.string().trim().max(240).default(""),
  focalX: z.number().min(0).max(100).default(50),
  focalY: z.number().min(0).max(100).default(50),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  headline: z.string().trim().min(2).max(160),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(40).default(""),
  showPhonePublicly: z.boolean().default(false),
  location: z.string().trim().max(160).default(""),
  availabilityLabel: z.string().trim().max(120).default(""),
  isAvailable: z.boolean().default(true),
  photo: imageAssetSchema.optional(),
});

export const aboutSchema = z.object({
  greeting: z.string().trim().min(2).max(200),
  paragraphs: z.array(z.string().trim().min(1).max(2000)).max(12),
  highlights: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(120),
      })
    )
    .max(8)
    .default([]),
  showPortrait: z.boolean().default(true),
});

export const objectiveSchema = z.object({
  objective: z.string().trim().max(400),
  objectiveHighlights: z.array(z.string().trim().min(1).max(120)).max(10).default([]),
});

export const skillCategorySchema = z.object({
  title: z.string().trim().min(1).max(80),
  kind: z.enum(["technical", "soft"]).default("technical"),
  items: z.array(z.string().trim().min(1).max(80)).max(50).default([]),
  isHighlighted: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(140, "Title must be 140 characters or fewer."),
  slug: z
    .string()
    .trim()
    .max(120, "Slug must be 120 characters or fewer.")
    .transform((v) => slugify(v))
    .refine((v) => v.length >= 2, { message: "Slug must contain at least 2 valid characters." }),
  shortDescription: z
    .string()
    .trim()
    .min(10, "Short description must be at least 10 characters.")
    .max(360, "Short description must be 360 characters or fewer."),
  bullets: z
    .array(z.string().trim().min(1).max(500, "Each bullet highlight must be 500 characters or fewer."))
    .max(15, "Maximum 15 bullet highlights allowed.")
    .default([]),
  techStack: z
    .array(z.string().trim().min(1).max(60, "Each tech item must be 60 characters or fewer."))
    .max(25, "Maximum 25 tech stack items allowed.")
    .default([]),
  category: z.string().trim().min(1, "Category is required.").max(60, "Category must be 60 characters or fewer.").default("Full-Stack"),
  githubUrl: optionalUrlSchema.default(""),
  liveUrl: optionalUrlSchema.default(""),
  coverImage: imageAssetSchema.optional(),
  gallery: z.array(imageAssetSchema).max(10).optional(),
  isFeatured: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("published"),
  displayOrder: z.number().int().min(0).default(0),
});

export const experienceSchema = z.object({
  company: z.string().trim().min(1).max(120),
  role: z.string().trim().min(1).max(120),
  stackFocus: z.string().trim().max(180).default(""),
  location: z.string().trim().max(120).default(""),
  startDate: z.string().min(4),
  endDate: z.string().nullable().optional(),
  isCurrent: z.boolean().default(false),
  bullets: z.array(z.string().trim().min(1).max(500)).max(20).default([]),
  isVisible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(2).max(180),
  institution: z.string().trim().min(2).max(220),
  location: z.string().trim().max(180).default(""),
  startDate: z.string().min(4),
  endDate: z.string().nullable().optional(),
  isCurrent: z.boolean().default(false),
  gradeOrNote: z.string().trim().max(240).default(""),
  isVisible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});

export const resumeCreateSchema = z.object({
  label: z.string().trim().min(2).max(120),
  versionTag: z.string().trim().min(1).max(40).default("v1"),
  publicId: z.string().trim().min(1).max(240),
  secureUrl: z.string().trim().url().refine((u) => u.startsWith("https://"), {
    message: "Resume URL must use https://",
  }),
  originalFilename: z.string().trim().min(1).max(200),
  fileSizeBytes: z.number().int().min(1).max(5 * 1024 * 1024),
  setActive: z.boolean().default(true),
});

export const resumeUpdateSchema = z.object({
  label: z.string().trim().min(2).max(120).optional(),
  versionTag: z.string().trim().min(1).max(40).optional(),
});

export const messageUpdateSchema = z.object({
  status: z.enum(["unread", "read", "replied", "archived"]).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(60),
  iconKey: z.string().trim().min(1).max(40).default("link"),
  url: optionalUrlSchema.default(""),
  showInHero: z.boolean().default(true),
  showInFooter: z.boolean().default(true),
  isVisible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});

export const websiteSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(120),
  copyrightText: z.string().trim().max(160).default(""),
  sectionVisibility: z.object({
    hero: z.boolean(),
    about: z.boolean(),
    skills: z.boolean(),
    projects: z.boolean(),
    experience: z.boolean(),
    education: z.boolean(),
    resume: z.boolean(),
    contact: z.boolean(),
  }),
  showFooterAdminLink: z.boolean().default(false),
  contactFormEnabled: z.boolean().default(true),
  maintenanceMode: z.boolean().default(false),
  maintenanceMessage: z.string().trim().max(300).default(""),
});

const themeEnum = z.enum(["black", "white", "signature", "green"]);

export const themeSettingsSchema = z
  .object({
    defaultTheme: themeEnum,
    enabledThemes: z.array(themeEnum).min(1, "Enable at least one theme."),
    allowUserSwitching: z.boolean(),
  })
  .refine((val) => val.enabledThemes.includes(val.defaultTheme), {
    message: "Default theme must be included in enabled themes.",
    path: ["defaultTheme"],
  });

export const seoSettingsSchema = z.object({
  titleTemplate: z.string().trim().min(1).max(100),
  defaultTitle: z.string().trim().min(2).max(120),
  metaDescription: z.string().trim().max(300).default(""),
  keywords: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  canonicalUrl: optionalUrlSchema.default(""),
  ogImage: imageAssetSchema.optional(),
  twitterCard: z.enum(["summary", "summary_large_image"]).default("summary_large_image"),
  allowIndexing: z.boolean().default(true),
});

export const reorderSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1).max(200),
});

export const uploadSignSchema = z.object({
  folder: z.enum(["profile", "projects", "og", "resume"]),
  mimeType: z.string().trim().min(1).max(100),
  fileSizeBytes: z.number().int().min(1),
});
