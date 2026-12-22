import { GraduationCap, MapPin } from "lucide-react";
import { Section, SectionHeading, SectionLabel } from "@/components/ui";
import type { PublicEducationDTO } from "@/types/portfolio";
import { formatMonthYear } from "@/lib/utils";

interface EducationSectionProps {
  education: PublicEducationDTO[];
}

export function EducationSection({ education }: EducationSectionProps) {
  if (education.length === 0) return null;

  return (
    <Section id="education" spacing="default">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SectionLabel label="Education" />
        <SectionHeading title="Education" align="right" className="text-left sm:text-right" />
      </div>

      <div className="mt-8 space-y-4">
        {education.map((item) => {
          const period = `${formatMonthYear(item.startDate)} – ${
            item.isCurrent
              ? "Present"
              : item.endDate
              ? formatMonthYear(item.endDate)
              : ""
          }`;

          return (
            <article
              key={item.id}
              className="grid grid-cols-1 gap-4 rounded-[1.5rem] border border-border-default bg-surface p-5 sm:grid-cols-12 sm:items-center sm:p-7 theme-transition"
            >
              <div className="flex items-center gap-3 sm:col-span-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-default bg-surface-elevated text-accent">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-medium text-fg-secondary">
                  {period}
                </span>
              </div>

              <div className="min-w-0 sm:col-span-6">
                <h3 className="break-words font-mono text-base font-semibold text-fg-primary sm:text-lg">
                  {item.degree}
                </h3>
                <p className="mt-1 break-words text-sm text-fg-secondary">
                  {item.institution}
                </p>
                {item.gradeOrNote && (
                  <p className="mt-1.5 font-mono text-xs text-fg-muted">
                    {item.gradeOrNote}
                  </p>
                )}
              </div>

              {item.location && (
                <div className="flex items-center gap-1.5 text-xs text-fg-muted sm:col-span-3 sm:justify-end">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.location}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </Section>
  );
}
