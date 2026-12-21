import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MONGODB_URI: z.string().min(1).optional(),
  MONGODB_DB_NAME: z.string().min(1).optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(10).optional(),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  EMAIL_PROVIDER: z.enum(["none", "resend", "smtp"]).default("none"),
  CONTACT_NOTIFY_TO: z.string().email().optional(),
  CONTACT_NOTIFY_FROM: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASS: z.string().min(1).optional(),
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

function emptyToUndefined(value: string | undefined): string | undefined {
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export function getServerEnv() {
  return serverEnvSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    MONGODB_URI: emptyToUndefined(process.env.MONGODB_URI),
    MONGODB_DB_NAME: emptyToUndefined(process.env.MONGODB_DB_NAME),
    ADMIN_EMAIL: emptyToUndefined(process.env.ADMIN_EMAIL),
    ADMIN_PASSWORD: emptyToUndefined(process.env.ADMIN_PASSWORD),
    CLOUDINARY_CLOUD_NAME: emptyToUndefined(process.env.CLOUDINARY_CLOUD_NAME),
    CLOUDINARY_API_KEY: emptyToUndefined(process.env.CLOUDINARY_API_KEY),
    CLOUDINARY_API_SECRET: emptyToUndefined(process.env.CLOUDINARY_API_SECRET),
    SESSION_TTL_DAYS: emptyToUndefined(process.env.SESSION_TTL_DAYS),
    EMAIL_PROVIDER: emptyToUndefined(process.env.EMAIL_PROVIDER) ?? "none",
    CONTACT_NOTIFY_TO: emptyToUndefined(process.env.CONTACT_NOTIFY_TO),
    CONTACT_NOTIFY_FROM: emptyToUndefined(process.env.CONTACT_NOTIFY_FROM),
    RESEND_API_KEY: emptyToUndefined(process.env.RESEND_API_KEY),
    SMTP_HOST: emptyToUndefined(process.env.SMTP_HOST),
    SMTP_PORT: emptyToUndefined(process.env.SMTP_PORT),
    SMTP_SECURE: emptyToUndefined(process.env.SMTP_SECURE),
    SMTP_USER: emptyToUndefined(process.env.SMTP_USER),
    SMTP_PASS: emptyToUndefined(process.env.SMTP_PASS),
  });
}

export function getPublicEnv() {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
  });
}

export function requireEnvKey<K extends keyof ReturnType<typeof getServerEnv>>(
  key: K
): NonNullable<ReturnType<typeof getServerEnv>[K]> {
  const value = getServerEnv()[key];
  if (value === undefined || value === null || value === "") {
    throw new Error(`Missing required environment variable: ${String(key)}`);
  }
  return value as NonNullable<ReturnType<typeof getServerEnv>[K]>;
}
