"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { useTheme } from "@/components/theme/ThemeProvider";
import {
  Badge,
  Button,
  Card,
  Container,
  Input,
  LoadingIndicator,
  Modal,
  OrbitalRings,
  PillCTA,
  Section,
  SectionHeading,
  SectionLabel,
  Select,
  Skeleton,
  Textarea,
  useToast,
} from "@/components/ui";
import { THEME_OPTIONS } from "@/types/theme";

const EXPERIENCE_SAMPLE = [
  {
    id: "simtrak",
    period: "25 Sep 2026 – Present",
    duration: "Provisional resume date",
    company: "Simtrak Solutions",
    role: "Web Developer Intern | JobOne Career Marketplace & ATS",
  },
];

export function DesignSystemShowcase() {
  const { theme, setTheme } = useTheme();
  const { pushToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeRow, setActiveRow] = useState<string | null>("simtrak");

  const activeThemeMeta =
    THEME_OPTIONS.find((item) => item.id === theme) ?? THEME_OPTIONS[0];

  return (
    <div className="min-h-screen bg-canvas px-0 py-0 sm:px-4 sm:py-6 lg:px-8 lg:py-8 theme-transition">
      <div className="editorial-frame mx-auto max-w-[1280px] theme-transition">
        <OrbitalRings />

        {/* Header Preview */}
        <header className="relative z-20 flex items-center justify-between border-b border-border-subtle px-5 py-5 sm:px-8 lg:px-12">
          <div className="leading-[1.15]">
            <span className="block font-sans text-sm font-medium text-fg-primary">
              Adarsh
            </span>
            <span className="block font-sans text-sm font-light text-fg-secondary">
              Sharma
            </span>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <Badge variant="default">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Stage 2 — Design System Foundation
            </Badge>
          </div>

          <ThemeSwitcher variant="editorial" />
        </header>

        {/* Hero Rhythm Preview */}
        <section className="relative z-10 px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
          <div className="ambient-glow-backdrop pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-full max-w-[700px] -translate-x-1/2 -translate-y-1/2" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <h1 className="font-mono text-[2.5rem] font-semibold leading-[0.98] tracking-[-0.04em] text-fg-primary sm:text-[4.25rem] lg:text-[5.5rem]">
                Full-stack
              </h1>
              <div className="self-start lg:self-auto">
                <PillCTA
                  label="Preview Modal"
                  size="hero"
                  arrow="right"
                  onClick={() => setModalOpen(true)}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-6 lg:mt-4 lg:flex-row lg:items-end lg:justify-between">
              <p className="max-w-md text-base leading-relaxed text-fg-secondary sm:text-lg">
                Three-theme foundation using internal keys{" "}
                <span className="font-mono text-fg-primary">black</span>{" "}
                (default),{" "}
                <span className="font-mono text-fg-primary">white</span> (light),
                and{" "}
                <span className="font-mono text-fg-primary">signature</span>{" "}
                (Navy / Peach / Burgundy).
              </p>
              <p className="font-mono text-[2.5rem] font-semibold leading-[0.98] tracking-[-0.04em] text-fg-primary sm:text-[4.25rem] lg:text-[5.5rem] lg:text-right">
                Developer
              </p>
            </div>
          </motion.div>

          {/* Segmented Theme Switcher Bar */}
          <div className="relative mt-12 flex flex-col items-start justify-between gap-4 rounded-[1.25rem] border border-border-subtle bg-surface/60 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-fg-muted">
                Active Theme ({activeThemeMeta.id})
              </p>
              <p className="mt-1 text-sm font-medium text-fg-primary">
                {activeThemeMeta.label} — {activeThemeMeta.roleLabel}
              </p>
            </div>
            <ThemeSwitcher variant="segmented" />
          </div>
        </section>

        {/* Three-Theme Swatches */}
        <section className="relative z-10 border-t border-border-subtle px-5 py-14 sm:px-8 lg:px-12">
          <SectionLabel label="Themes" />
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {THEME_OPTIONS.map((option) => {
              const isSelected = theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setTheme(option.id);
                    pushToast(`Switched to ${option.label}`, "success");
                  }}
                  className={`flex flex-col gap-4 rounded-[1.25rem] border p-5 text-left transition-all cursor-pointer theme-transition ${
                    isSelected
                      ? "border-border-strong bg-surface-elevated"
                      : "border-border-default bg-surface hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-fg-primary">
                      {option.label}
                    </span>
                    <Badge variant={isSelected ? "accent" : "default"}>
                      {isSelected ? "Active" : option.roleLabel}
                    </Badge>
                  </div>
                  <p className="font-mono text-[11px] text-fg-muted">
                    id: &quot;{option.id}&quot; · {option.description}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {option.swatches.map((hex) => (
                      <div key={hex} className="space-y-1.5">
                        <div
                          className="h-9 rounded-lg border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="block font-mono text-[10px] text-fg-muted">
                          {hex}
                        </span>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bento Card + Portrait Crop Tone Preview */}
        <section className="relative z-10 border-t border-border-subtle px-5 py-14 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <SectionLabel label="Components & Portrait" />
            <p className="font-mono text-xs text-fg-muted">
              Focal point locked on subject (object-[56%_26%])
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <Card variant="inverted">
                <p className="font-mono text-base font-semibold">
                  Frontend Development
                </p>
                <p className="mt-3 font-mono text-xs leading-relaxed opacity-85">
                  HTML5 / CSS3 / React.js / Next.js / Tailwind CSS / Responsive
                  Web Design
                </p>
              </Card>

              <Card variant="default">
                <p className="font-mono text-base font-semibold text-fg-primary">
                  Authentication & Security
                </p>
                <p className="mt-3 font-mono text-xs leading-relaxed text-fg-secondary">
                  JWT Authentication / Google OAuth 2.0 / Role-Based Access
                  Control
                </p>
              </Card>

              <Card variant="accent">
                <p className="font-mono text-base font-semibold text-fg-primary">
                  Signature Accent Surface
                </p>
                <p className="mt-2 text-sm text-fg-secondary">
                  Subtle burgundy gradient in{" "}
                  <span className="font-mono">signature</span> theme; calm tonal
                  elevation in <span className="font-mono">black</span> and{" "}
                  <span className="font-mono">white</span> modes.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="success">Verified</Badge>
                  <Badge variant="warning">Pending</Badge>
                  <Badge variant="danger">Alert</Badge>
                </div>
              </Card>

              <Card
                variant="subtle"
                className="flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-sm font-medium text-fg-primary">
                    Buttons & Toasts
                  </p>
                  <p className="mt-1 text-xs text-fg-muted">
                    Shared primitives for public site & admin dashboard.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      pushToast("Saved changes to preview", "success")
                    }
                  >
                    Primary
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => pushToast("Theme preview info", "info")}
                  >
                    Secondary
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      pushToast("Destructive action alert", "error")
                    }
                  >
                    Danger
                  </Button>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-5">
              <div
                className="relative aspect-[4/4.3] w-full overflow-hidden rounded-[1.5rem] border border-border-default bg-surface"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <Image
                  src="/images/adarsh-portrait-fallback.jpg"
                  alt="Adarsh Sharma professional portrait preview"
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="portrait-tone object-cover object-[56%_26%]"
                  priority
                />
                <div className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                  <span>{activeThemeMeta.id} tone</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Inverted Row Pattern Preview */}
        <section className="relative z-10 border-t border-border-subtle px-5 py-14 sm:px-8 lg:px-12">
          <div className="flex items-end justify-between gap-4">
            <SectionLabel label="Experience Row Pattern" />
            <SectionHeading title="Work" align="right" />
          </div>

          <div className="mt-8 border-y border-border-subtle">
            {EXPERIENCE_SAMPLE.map((row) => {
              const inverted = activeRow === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() =>
                    setActiveRow((prev) => (prev === row.id ? null : row.id))
                  }
                  className="grid w-full grid-cols-1 gap-2 px-4 py-6 text-left transition-colors duration-200 sm:grid-cols-12 sm:items-center cursor-pointer"
                  style={
                    inverted
                      ? {
                          backgroundColor: "var(--row-invert-bg)",
                          color: "var(--row-invert-fg)",
                        }
                      : undefined
                  }
                >
                  <div className="sm:col-span-3">
                    <span className="block font-mono text-sm font-medium">
                      {row.period}
                    </span>
                    <span
                      className={`block text-xs ${
                        inverted ? "opacity-80" : "text-fg-muted"
                      }`}
                    >
                      {row.duration}
                    </span>
                  </div>
                  <div className="font-sans text-base font-medium sm:col-span-3">
                    {row.company}
                  </div>
                  <div className="font-mono text-sm sm:col-span-6">
                    {row.role}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            Click the row above to toggle the inverted accent strip (white on
            black in <span className="font-mono">black</span>, black on white in{" "}
            <span className="font-mono">white</span>, peach on navy in{" "}
            <span className="font-mono">signature</span>).
          </p>
        </section>

        {/* Form Controls & Loading Primitives Preview */}
        <Section id="primitives" spacing="default">
          <Container size="fluid" className="px-0 sm:px-0 lg:px-0">
            <SectionLabel label="Form & Loading Primitives" />
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Input
                label="Full Name"
                placeholder="Enter name"
                helperText="Shared input styling for Contact form and Admin CMS."
              />
              <Select
                label="Theme Preference"
                value={theme}
                onChange={(e) => {
                  const next = e.target.value as
                  | "black"
                  | "white"
                  | "signature"
                  | "green";
                  setTheme(next);
                  pushToast(`Switched to ${next} theme`, "success");
                }}
                options={THEME_OPTIONS.map((opt) => ({
                  value: opt.id,
                  label: `${opt.label} (${opt.roleLabel})`,
                }))}
                helperText="Accessible native select styled for all three themes."
              />
              <Input
                label="Validation Error State"
                placeholder="name@example.com"
                defaultValue="invalid-email"
                error="Please enter a valid email address."
              />
              <div className="flex flex-col justify-between gap-3 rounded-[1.25rem] border border-border-default bg-surface p-5">
                <p className="font-mono text-xs font-medium text-fg-secondary">
                  Loading Indicators
                </p>
                <div className="flex flex-wrap items-center gap-6">
                  <LoadingIndicator size="sm" inline label="Saving..." />
                  <LoadingIndicator size="md" inline label="Loading..." />
                </div>
                <div className="space-y-2 pt-1">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <div className="md:col-span-2">
                <Textarea
                  label="Message"
                  placeholder="Write a message..."
                  rows={3}
                />
              </div>
            </div>
          </Container>
        </Section>

        <footer className="relative z-10 flex flex-col items-start justify-between gap-3 border-t border-border-subtle px-5 py-6 text-xs text-fg-muted sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <span className="font-mono">
            Stage 2 Complete · Next: Stage 3 (MongoDB Models, Auth & Seed)
          </span>
          <span className="font-mono">portfolio-v1</span>
        </footer>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Stage 2 Modal Primitive"
        description="Accessible dialog powered by Framer Motion with Escape close and backdrop blur."
      >
        <p className="text-sm leading-relaxed text-fg-secondary">
          This shared modal primitive will power project case-study previews,
          inline PDF resume viewing, and admin delete confirmation dialogs
          across all three themes (black, white, signature).
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setModalOpen(false);
              pushToast("Stage 2 verification ready", "success");
            }}
          >
            Confirm
          </Button>
        </div>
      </Modal>
    </div>
  );
}
