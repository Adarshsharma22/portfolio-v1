import { z } from "zod";

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(120, "Name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .max(180, "Email address is too long.")
    .email("Please enter a valid email address."),
  subject: z
    .string()
    .trim()
    .min(3, "Please enter a brief subject.")
    .max(180, "Subject is too long."),
  message: z
    .string()
    .trim()
    .min(10, "Please include at least 10 characters in your message.")
    .max(4000, "Message must be 4,000 characters or fewer."),
  // Hidden honeypot anti-spam field
  website: z.string().max(0).optional(),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
