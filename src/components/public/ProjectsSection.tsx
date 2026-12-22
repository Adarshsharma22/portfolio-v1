"use client";

import { useMemo, useState } from "react";
import { Section, SectionHeading, SectionLabel } from "@/components/ui";
import type { PublicProjectDTO } from "@/types/portfolio";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./ProjectCard";

interface ProjectsSectionProps {
  projects: PublicProjectDTO[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = new Set<string>(["All"]);
    projects.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return Array.from(unique);
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <Section id="projects" spacing="default">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionLabel label="Featured projects" />
          <p className="mt-2 max-w-md text-xs leading-relaxed text-fg-secondary sm:text-sm">
            Selected full-stack and AI applications built with React.js,
            Next.js, Node.js, FastAPI, MongoDB, and PostgreSQL.
          </p>
        </div>
        <SectionHeading title="Projects" align="right" className="text-left sm:text-right" />
      </div>

      {/* Category Filters */}
      {categories.length > 2 && (
        <div
          className="mt-7 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-full border px-4 py-1.5 font-mono text-xs transition-colors cursor-pointer theme-transition",
                  active
                    ? "border-transparent bg-accent text-accent-fg"
                    : "border-border-default bg-surface text-fg-secondary hover:border-border-strong hover:text-fg-primary"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-[1.5rem] border border-border-default bg-surface p-8 text-center">
          <p className="font-mono text-sm text-fg-secondary">
            No published projects available in this category yet.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </Section>
  );
}
