"use client";

import { useCallback, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicProjectDTO } from "@/types/portfolio";
import { ProjectVisual } from "./ProjectVisual";
import { cn } from "@/lib/utils";

interface ProjectCarouselProps {
  projects: PublicProjectDTO[];
}

export function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const count = projects.length;

  const goPrev = useCallback(() => {
    if (count < 2) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count < 2) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  if (count === 0) return null;

  const active = projects[activeIndex];
  const prevProject = count > 1 ? projects[(activeIndex - 1 + count) % count] : null;
  const nextProject = count > 1 ? projects[(activeIndex + 1) % count] : null;

  return (
    <div
      className="relative mt-10 sm:mt-12 lg:mt-14 focus-visible:outline-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
        {/* Left dimmed neighbor (desktop only) */}
        <div className="hidden lg:col-span-3 lg:block">
          {prevProject && (
            <button
              type="button"
              onClick={goPrev}
              aria-label={`Show previous project: ${prevProject.title}`}
              className="group relative h-[210px] w-full overflow-hidden rounded-[1.5rem] border border-border-subtle bg-surface/60 p-5 text-left opacity-45 transition-all duration-300 hover:opacity-75 cursor-pointer"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                Previous
              </span>
              <p className="mt-2 line-clamp-2 font-mono text-sm font-semibold text-fg-primary">
                {prevProject.title}
              </p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-fg-secondary">
                {prevProject.shortDescription}
              </p>
            </button>
          )}
        </div>

        {/* Active Center Featured Card */}
        <div className="relative lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.article
              key={active.slug}
              initial={{ opacity: 0, x: 18, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -18, scale: 0.985 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="group grid grid-cols-1 overflow-hidden rounded-[1.5rem] border border-border-default bg-surface sm:grid-cols-12 theme-transition"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <ProjectVisual
                project={active}
                priority
                sizes="(max-width: 640px) 100vw, 320px"
                className="min-h-[170px] sm:col-span-5 sm:min-h-[240px]"
              />

              <div className="flex min-w-0 flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-fg-muted">
                    {activeIndex + 1} / {count} · {active.category}
                  </span>
                  <h2 className="mt-2 break-words font-mono text-base font-semibold leading-snug text-fg-primary sm:text-lg">
                    {active.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-fg-secondary sm:text-sm">
                    {active.shortDescription}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <Link
                    href={`/projects/${active.slug}`}
                    className="group/link inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-medium italic text-accent-fg transition-colors hover:bg-accent-hover sm:text-sm"
                  >
                    <span>View details</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </motion.article>
          </AnimatePresence>

          {/* Desktop prev/next circular buttons overlapping edges */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous featured project"
                className="hidden lg:inline-flex absolute top-1/2 -left-14 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-default bg-page/90 text-fg-primary backdrop-blur-sm transition-colors hover:border-border-strong cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next featured project"
                className="hidden lg:inline-flex absolute top-1/2 -right-14 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-default bg-page/90 text-fg-primary backdrop-blur-sm transition-colors hover:border-border-strong cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Right dimmed neighbor (desktop only) */}
        <div className="hidden lg:col-span-3 lg:block">
          {nextProject && (
            <button
              type="button"
              onClick={goNext}
              aria-label={`Show next project: ${nextProject.title}`}
              className="group relative h-[210px] w-full overflow-hidden rounded-[1.5rem] border border-border-subtle bg-surface/60 p-5 text-left opacity-45 transition-all duration-300 hover:opacity-75 cursor-pointer"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                Next
              </span>
              <p className="mt-2 line-clamp-2 font-mono text-sm font-semibold text-fg-primary">
                {nextProject.title}
              </p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-fg-secondary">
                {nextProject.shortDescription}
              </p>
            </button>
          )}
        </div>
      </div>

      {/* Indicators + mobile controls */}
      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous project"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-default bg-surface text-fg-primary transition-colors hover:border-border-strong lg:hidden cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1" role="tablist" aria-label="Choose featured project">
            {projects.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Go to project ${idx + 1}: ${p.title}`}
                onClick={() => setActiveIndex(idx)}
                className="flex items-center justify-center rounded-full px-1 py-2.5 cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-200",
                    idx === activeIndex
                      ? "w-7 bg-accent"
                      : "w-2 bg-border-default hover:bg-fg-muted"
                  )}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next project"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-default bg-surface text-fg-primary transition-colors hover:border-border-strong lg:hidden cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
