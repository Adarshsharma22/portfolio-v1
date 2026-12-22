import Link from "next/link";
import { ArrowRight, Code2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui";
import type { PublicProjectDTO } from "@/types/portfolio";
import { ProjectVisual } from "./ProjectVisual";

interface ProjectCardProps {
  project: PublicProjectDTO;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const visibleStack = project.techStack.slice(0, 5);
  const extraCount = project.techStack.length - visibleStack.length;

  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border-default bg-surface transition-colors duration-200 hover:border-border-strong theme-transition"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`View ${project.title} details`}
        className="block focus-visible:outline-2"
      >
        <ProjectVisual project={project} className="aspect-[16/10] w-full" />
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="default">{project.category}</Badge>
        </div>

        <h3 className="mt-3 font-mono text-base font-semibold leading-snug text-fg-primary sm:text-lg">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-colors hover:text-accent"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-2.5 flex-1 text-xs leading-relaxed text-fg-secondary sm:text-sm">
          {project.shortDescription}
        </p>

        {/* Tech Stack */}
        {visibleStack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleStack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-0.5 font-mono text-[11px] text-fg-secondary"
              >
                {tech}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="rounded-full border border-border-subtle px-2.5 py-0.5 font-mono text-[11px] text-fg-muted">
                +{extraCount}
              </span>
            )}
          </div>
        )}

        {/* Actions (external links rendered ONLY when verified URL exists) */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
          <Link
            href={`/projects/${project.slug}`}
            className="group/details inline-flex items-center gap-1.5 font-mono text-xs font-medium text-fg-primary transition-colors hover:text-accent"
          >
            <span>Project details</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover/details:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <div className="flex items-center gap-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-border-default px-3 font-mono text-[11px] text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary"
              >
                <Code2 className="h-3 w-3" aria-hidden="true" />
                <span>Code</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live demo`}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-accent px-3 font-mono text-[11px] font-medium text-accent-fg transition-colors hover:bg-accent-hover"
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span>Live</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
