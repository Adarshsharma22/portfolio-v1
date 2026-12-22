import { z } from "zod";
import { normalizeEmail } from "@/lib/auth-crypto";

export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .max(180, "Email is too long")
    .email("Please enter a valid email address")
    .transform(normalizeEmail),
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
