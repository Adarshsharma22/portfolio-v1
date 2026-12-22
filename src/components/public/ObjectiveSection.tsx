import type { ReactNode } from "react";
import { Section, SectionLabel } from "@/components/ui";

interface ObjectiveSectionProps {
  objective: string;
  highlights: string[];
}

function renderHighlightedObjective(text: string, highlights: string[]): ReactNode {
  if (!highlights.length) return text;

  const escaped = highlights
    .map((h) => h.trim())
    .filter(Boolean)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = highlights.some(
      (h) => h.toLowerCase() === part.toLowerCase()
    );
    if (isMatch) {
      return (
        <em key={idx} className="font-medium text-fg-primary italic">
          {part}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function ObjectiveSection({
  objective,
  highlights,
}: ObjectiveSectionProps) {
  if (!objective.trim()) return null;

  return (
    <Section id="objective" spacing="compact">
      <div className="rounded-[1.5rem] border border-border-default bg-surface/65 p-6 sm:p-8 lg:p-10 theme-transition">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <SectionLabel label="Career objective" className="shrink-0" />
          <blockquote className="max-w-2xl font-sans text-lg leading-relaxed text-fg-secondary sm:text-xl lg:text-right">
            &ldquo;{renderHighlightedObjective(objective, highlights)}&rdquo;
          </blockquote>
        </div>
      </div>
    </Section>
  );
}
