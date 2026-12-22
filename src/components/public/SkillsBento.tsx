import { Card, Section, SectionHeading, SectionLabel } from "@/components/ui";
import type { PublicSkillCategoryDTO } from "@/types/portfolio";

interface SkillsBentoProps {
  skills: PublicSkillCategoryDTO[];
}

export function SkillsBento({ skills }: SkillsBentoProps) {
  const technical = skills.filter((s) => s.kind === "technical");
  const soft = skills.filter((s) => s.kind === "soft");

  const highlighted = technical.find((s) => s.isHighlighted) ?? technical[0];
  const others = technical.filter((s) => s.id !== highlighted?.id);

  if (skills.length === 0) return null;

  return (
    <Section id="skills" spacing="default">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SectionLabel label="Technical skills" />
        <SectionHeading title="Skills" align="right" className="text-left sm:text-right" />
      </div>

      {/* Signature Reference Bento Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        {highlighted && (
          <Card
            variant="inverted"
            className="flex flex-col justify-between gap-4 md:col-span-2 lg:col-span-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-mono text-lg font-semibold tracking-[-0.01em] sm:text-xl">
                {highlighted.title}
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-75">
                Core
              </span>
            </div>
            <p className="font-mono text-xs leading-[1.85] opacity-90 sm:text-sm">
              {highlighted.items.join(" / ")}
            </p>
          </Card>
        )}

        {others.map((cat) => (
          <Card
            key={cat.id}
            variant="default"
            className="flex flex-col justify-between gap-3 hover:border-border-strong transition-colors lg:col-span-3"
          >
            <h3 className="font-mono text-sm font-semibold text-fg-primary sm:text-base">
              {cat.title}
            </h3>
            <p className="font-mono text-xs leading-[1.8] text-fg-secondary">
              {cat.items.join(" / ")}
            </p>
          </Card>
        ))}
      </div>

      {/* Soft Skills Strip */}
      {soft.length > 0 && (
        <div className="mt-8 rounded-[1.25rem] border border-border-subtle bg-surface/50 px-5 py-4 sm:px-6 theme-transition">
          {soft.map((group) => (
            <div
              key={group.id}
              className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5"
            >
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                {group.title}
              </span>
              <p className="font-mono text-xs leading-relaxed text-fg-secondary">
                {group.items.join("  |  ")}
              </p>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
