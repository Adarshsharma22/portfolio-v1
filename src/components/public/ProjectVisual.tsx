import Image from "next/image";
import { Bot, BriefcaseBusiness, LineChart, Layers } from "lucide-react";
import type { PublicProjectDTO } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface ProjectVisualProps {
  project: PublicProjectDTO;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

function getMotif(project: PublicProjectDTO) {
  const key = `${project.slug} ${project.category}`.toLowerCase();
  if (key.includes("job") || key.includes("ats") || key.includes("recruit")) {
    return {
      icon: BriefcaseBusiness,
      code: "01 // ATS",
      label: "Recruitment & Matching",
    };
  }
  if (key.includes("finance") || key.includes("budget")) {
    return {
      icon: LineChart,
      code: "02 // FIN",
      label: "Analytics & REST API",
    };
  }
  if (key.includes("chat") || key.includes("gemini") || key.includes("ai")) {
    return {
      icon: Bot,
      code: "03 // AI",
      label: "Persistent Chat Engine",
    };
  }
  return {
    icon: Layers,
    code: project.category.toUpperCase(),
    label: "Web Application",
  };
}

/**
 * Renders the project's uploaded Cloudinary screenshot if available,
 * otherwise a clean, theme-aware architectural typographic preview card.
 */
export function ProjectVisual({
  project,
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px",
}: ProjectVisualProps) {
  if (project.coverImage.url) {
    return (
      <div
        className={cn(
          "relative overflow-hidden bg-surface-elevated",
          className
        )}
      >
        <Image
          src={project.coverImage.url}
          alt={project.coverImage.alt || `${project.title} preview`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          style={{
            objectPosition: `${project.coverImage.focalX}% ${project.coverImage.focalY}%`,
          }}
        />
      </div>
    );
  }

  const motif = getMotif(project);
  const Icon = motif.icon;

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden accent-gradient-surface p-5 sm:p-6 theme-transition",
        className
      )}
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--text-muted) 1px, transparent 1px), linear-gradient(to bottom, var(--text-muted) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div
        aria-hidden="true"
        className="orbital-ring absolute -right-12 -bottom-12 h-44 w-44"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-fg-muted">
          {motif.code}
        </span>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-default bg-surface/80 text-accent theme-transition">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <div className="relative z-10 mt-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
          {motif.label}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-border-subtle bg-page/60 px-2.5 py-0.5 font-mono text-[10px] text-fg-secondary backdrop-blur-sm"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
