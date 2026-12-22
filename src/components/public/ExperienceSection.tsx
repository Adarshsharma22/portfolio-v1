"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Section, SectionHeading, SectionLabel } from "@/components/ui";
import type { PublicExperienceDTO } from "@/types/portfolio";
import { cn, formatMonthYear } from "@/lib/utils";

interface ExperienceSectionProps {
  experience: PublicExperienceDTO[];
}

function formatExactPeriod(item: PublicExperienceDTO): string {
  const start = new Date(item.startDate);
  const startLabel = Number.isNaN(start.getTime())
    ? ""
    : start.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
  if (item.isCurrent) return `${startLabel} – Present`;
  if (!item.endDate) return startLabel;
  return `${startLabel} – ${formatMonthYear(item.endDate)}`;
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    experience[0]?.id ?? null
  );

  if (experience.length === 0) return null;

  return (
    <Section id="experience" spacing="default">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SectionLabel label="Work experience" />
        <SectionHeading title="Work" align="right" className="text-left sm:text-right" />
      </div>

      {/* Signature Reference Hairline Rows with Full-Width Inversion */}
      <div className="mt-8 border-y border-border-subtle divide-y divide-border-subtle">
        {experience.map((item) => {
          const isOpen = expandedId === item.id;
          return (
            <div key={item.id} className="theme-transition">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setExpandedId((prev) => (prev === item.id ? null : item.id))
                }
                className={cn(
                  "group grid w-full grid-cols-1 gap-3 px-4 py-6 text-left transition-colors duration-200 sm:grid-cols-12 sm:items-center sm:px-6 cursor-pointer",
                  !isOpen && "hover:bg-surface-subtle"
                )}
                style={
                  isOpen
                    ? {
                        backgroundColor: "var(--row-invert-bg)",
                        color: "var(--row-invert-fg)",
                      }
                    : undefined
                }
              >
                {/* Date */}
                <div className="sm:col-span-3">
                  <span className="block font-mono text-xs font-medium sm:text-sm">
                    {formatExactPeriod(item)}
                  </span>
                  {item.location && (
                    <span
                      className={cn(
                        "mt-0.5 block text-xs",
                        isOpen ? "opacity-80" : "text-fg-muted"
                      )}
                    >
                      {item.location}
                    </span>
                  )}
                </div>

                {/* Company */}
                <div className="font-sans text-base font-semibold sm:col-span-3 sm:text-lg">
                  {item.company}
                </div>

                {/* Role & Focus */}
                <div className="flex items-center justify-between gap-4 sm:col-span-6">
                  <span className="font-mono text-xs leading-snug sm:text-sm">
                    {item.role}
                    {item.stackFocus ? `  |  ${item.stackFocus}` : ""}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform duration-200",
                      isOpen ? "rotate-180 opacity-90" : "text-fg-muted"
                    )}
                    aria-hidden="true"
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && item.bullets.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden border-t border-border-subtle bg-surface"
                  >
                    <ul className="space-y-2.5 px-5 py-6 sm:px-8">
                      {item.bullets.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-xs leading-relaxed text-fg-secondary sm:text-sm"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-right font-mono text-[11px] text-fg-muted">
        Click any row to expand or collapse role responsibilities.
      </p>
    </Section>
  );
}
