"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CheckCircle2, Copy, Info, Mail, MapPin, Phone, Send } from "lucide-react";
import {
  Button,
  Input,
  Section,
  SectionHeading,
  SectionLabel,
  Textarea,
  useToast,
} from "@/components/ui";
import {
  contactFormSchema,
  type ContactFormInput,
} from "@/validations/contact.schema";
import type { PublicProfileDTO, PublicSocialLinkDTO } from "@/types/portfolio";
import { SocialIcon } from "./SocialIcon";

interface ContactSectionProps {
  profile: PublicProfileDTO;
  socialLinks: PublicSocialLinkDTO[];
  formEnabled: boolean;
}

export function ContactSection({
  profile,
  socialLinks,
  formEnabled,
}: ContactSectionProps) {
  const { pushToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitState, setSubmitState] = useState<
    | { kind: "idle" }
    | { kind: "success"; emailStatus: string }
    | { kind: "error"; message: string; values: ContactFormInput }
  >({ kind: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      pushToast("Email copied to clipboard", "success");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      pushToast("Could not copy automatically — please copy manually", "info");
    }
  };

  const onSubmit = async (values: ContactFormInput) => {
    if (honeypot) return; // Honeypot guard
    setSubmitState({ kind: "idle" });

    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot }),
      });

      const json = (await response.json()) as {
        success?: boolean;
        error?: string;
        message?: string;
        data?: { saved?: boolean; emailNotificationStatus?: string };
      };

      if (!response.ok || !json.success) {
        const msg = json.error || "Unable to submit message right now.";
        setSubmitState({ kind: "error", message: msg, values });
        pushToast(msg, "error");
        return;
      }

      setSubmitState({
        kind: "success",
        emailStatus: json.data?.emailNotificationStatus ?? "pending",
      });
      reset();
      setHoneypot("");
      pushToast("Message sent successfully!", "success");
    } catch {
      const msg = "Network error while sending your message.";
      setSubmitState({ kind: "error", message: msg, values });
      pushToast(msg, "error");
    }
  };

  const mailtoDraftHref =
    submitState.kind === "error"
      ? `mailto:${profile.email}?subject=${encodeURIComponent(
          submitState.values.subject
        )}&body=${encodeURIComponent(
          `Hi ${profile.firstName},\n\n${submitState.values.message}\n\n— ${submitState.values.name}\n${submitState.values.email}`
        )}`
      : `mailto:${profile.email}`;

  return (
    <Section id="contact" spacing="default">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SectionLabel label="Get in touch" />
        <SectionHeading title="Contact" align="right" className="text-left sm:text-right" />
      </div>

      <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-10 xl:gap-14">
        {/* Left Direct Contact Info */}
        <div className="min-w-0 space-y-5">
          <p className="max-w-xl text-sm leading-relaxed text-fg-secondary sm:text-base">
            Open to discussing full-stack development roles, internships, and
            interesting web engineering projects. Reach out directly via email
            or use the form.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {/* Email Card */}
            <div
              className={`flex min-w-0 items-center justify-between gap-3 rounded-[1.25rem] border border-border-default bg-surface p-3.5 sm:p-4 theme-transition ${
                profile.showPhonePublicly && profile.phone
                  ? "sm:col-span-2 lg:col-span-1"
                  : ""
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-default bg-surface-elevated text-accent sm:h-10 sm:w-10">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                    Email
                  </span>
                  <a
                    href={`mailto:${profile.email}`}
                    title={profile.email}
                    className="block break-all text-[13px] font-medium leading-snug text-fg-primary hover:underline sm:text-sm"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-default text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary sm:h-10 sm:w-10 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-status-success" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Phone (strictly hidden unless admin enables showPhonePublicly) */}
            {profile.showPhonePublicly && profile.phone && (
              <div className="flex min-w-0 items-center gap-3 rounded-[1.25rem] border border-border-default bg-surface p-3.5 sm:p-4 theme-transition">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-default bg-surface-elevated text-accent sm:h-10 sm:w-10">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                    Phone
                  </span>
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                    className="block break-all text-[13px] font-medium leading-snug text-fg-primary hover:underline sm:text-sm"
                  >
                    {profile.phone}
                  </a>
                </div>
              </div>
            )}

            {/* Location Card */}
            <div className="flex min-w-0 items-center gap-3 rounded-[1.25rem] border border-border-default bg-surface p-3.5 sm:p-4 theme-transition">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-default bg-surface-elevated text-accent sm:h-10 sm:w-10">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                  Location
                </span>
                <p className="text-[13px] font-medium leading-snug text-fg-primary sm:text-sm">
                  {profile.location}
                </p>
              </div>
            </div>
          </div>

          {/* Verified Social Pills */}
          {socialLinks.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {socialLinks.map((link) => {
                const isExternal = !link.url.startsWith("mailto:");
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-border-default bg-surface px-4 font-mono text-xs text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary"
                  >
                    <SocialIcon iconKey={link.iconKey} className="h-3.5 w-3.5 shrink-0" />
                    <span>{link.label}</span>
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Contact Form */}
        <div className="min-w-0">
          {!formEnabled ? (
            <div className="rounded-[1.5rem] border border-border-default bg-surface p-5 text-center sm:p-7">
              <p className="font-mono text-sm leading-relaxed text-fg-secondary">
                The contact form is currently disabled. Please reach out directly
                at{" "}
                <a
                  href={`mailto:${profile.email}`}
                  className="break-all text-fg-primary underline"
                >
                  {profile.email}
                </a>
                .
              </p>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="w-full max-w-full space-y-4 rounded-[1.5rem] border border-border-default bg-surface p-4 sm:p-6 lg:p-8 theme-transition"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              {/* Hidden honeypot — isolated from browser autofill and focus */}
              <div
                aria-hidden="true"
                inert
                className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden"
              >
                <input
                  type="text"
                  name="contact_extra_ref"
                  tabIndex={-1}
                  autoComplete="new-password"
                  data-1p-ignore="true"
                  data-lpignore="true"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Name"
                  placeholder="Your name"
                  autoComplete="name"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>

              <Input
                label="Subject"
                placeholder="Role opportunity, project inquiry, etc."
                error={errors.subject?.message}
                {...register("subject")}
              />

              <Textarea
                label="Message"
                placeholder="Write your message here..."
                rows={5}
                error={errors.message?.message}
                {...register("message")}
              />

              {submitState.kind === "success" && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-xl border border-status-success/40 bg-status-success/10 p-4 text-xs leading-relaxed text-fg-primary"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-status-success"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium">
                      Thank you — your message has been saved securely.
                    </p>
                    <p className="mt-1 text-fg-secondary">
                      {profile.firstName} will review it and reply to your email
                      address.
                    </p>
                  </div>
                </div>
              )}

              {submitState.kind === "error" && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-border-default bg-surface-elevated p-4 text-xs leading-relaxed text-fg-secondary"
                >
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div className="space-y-2">
                    <p className="font-medium text-fg-primary">
                      {submitState.message}
                    </p>
                    <a
                      href={mailtoDraftHref}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-accent px-4 font-mono text-[11px] font-medium text-accent-fg hover:bg-accent-hover"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send via Email App</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse items-stretch gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-center font-mono text-[11px] text-fg-muted sm:text-left">
                  Protected with validation & rate limiting
                </p>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isSubmitting}
                  className="w-full sm:w-auto sm:shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Message</span>
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
