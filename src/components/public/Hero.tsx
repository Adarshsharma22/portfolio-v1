import Image from "next/image";
import { FileText, Mail } from "lucide-react";
import { PillCTA } from "@/components/ui";
import type {
  PublicAboutDTO,
  PublicProfileDTO,
  PublicProjectDTO,
  PublicResumeDTO,
  PublicSocialLinkDTO,
} from "@/types/portfolio";
import { ProjectCarousel } from "./ProjectCarousel";
import { SocialIcon } from "./SocialIcon";

interface HeroProps {
  profile: PublicProfileDTO;
  about: PublicAboutDTO;
  featuredProjects: PublicProjectDTO[];
  heroSocials: PublicSocialLinkDTO[];
  resume: PublicResumeDTO | null;
  showProjectsLink: boolean;
  showContactLink: boolean;
  showResumeLink: boolean;
}

export function Hero({
  profile,
  about,
  featuredProjects,
  heroSocials,
  resume,
  showProjectsLink,
  showContactLink,
  showResumeLink,
}: HeroProps) {
  return (
    <section
      id="top"
      className="relative z-10 px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-16 lg:px-12 lg:pt-16 lg:pb-20"
    >
      <div className="ambient-glow-backdrop pointer-events-none absolute top-1/3 left-1/2 h-[420px] w-full max-w-[760px] -translate-x-1/2 -translate-y-1/2" />

      <div className="relative">
        {/* Identity eyebrow */}
        <div className="mb-5 flex flex-wrap items-center gap-3">
          {about.showPortrait && profile.photo.url && (
            <div className="relative h-10 w-10 overflow-hidden rounded-full border border-border-default bg-surface">
              <Image
                src={profile.photo.url}
                alt={profile.photo.alt}
                fill
                sizes="40px"
                priority
                className="portrait-tone object-cover"
                style={{
                  objectPosition: `${profile.photo.focalX}% ${profile.photo.focalY}%`,
                }}
              />
            </div>
          )}
          <div className="leading-tight">
            <p className="font-mono text-xs font-medium text-fg-primary">
              {profile.fullName}
            </p>
            <p className="text-[11px] text-fg-muted">
              {profile.headline} · {profile.location}
            </p>
          </div>
          {profile.isAvailable && profile.availabilityLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-surface/80 px-3 py-1 font-mono text-[11px] text-fg-secondary">
              <span
                className="h-1.5 w-1.5 rounded-full bg-status-success"
                aria-hidden="true"
              />
              {profile.availabilityLabel}
            </span>
          )}
        </div>

        {/* Monumental asymmetric reference headline row 1 */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="font-mono text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.04em] text-fg-primary sm:text-[4.25rem] xl:text-[5.75rem]">
            Full-stack<span className="sr-only"> Developer</span>
          </h1>

          {showProjectsLink && (
            <div className="self-start lg:self-auto">
              <PillCTA
                label="View Projects"
                href="#projects"
                size="hero"
                arrow="right"
              />
            </div>
          )}
        </div>

        {/* Row 2: intro + secondary CTAs + "Developer" */}
        <div className="mt-6 flex flex-col-reverse gap-6 lg:mt-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md space-y-5">
            <p className="text-sm leading-relaxed text-fg-secondary sm:text-base">
              {profile.fullName} — building{" "}
              <em className="font-medium text-fg-primary">
                responsive, maintainable web applications
              </em>{" "}
              with React.js, Next.js, Node.js, Express.js, FastAPI, MongoDB, and
              PostgreSQL.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              {showContactLink && (
                <a
                  href="#contact"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-border-default bg-surface px-5 text-xs font-medium text-fg-primary transition-colors hover:border-border-strong hover:bg-surface-elevated sm:text-sm"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Contact Me</span>
                </a>
              )}
              {showResumeLink && (
                <a
                  href={resume?.secureUrl ? "#resume" : "#resume"}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-border-subtle bg-transparent px-5 text-xs font-medium text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary sm:text-sm"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{resume ? "Download Resume" : "Resume"}</span>
                </a>
              )}
            </div>
          </div>

          <p
            aria-hidden="true"
            className="font-mono text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.04em] text-fg-primary sm:text-[4.25rem] xl:text-[5.75rem] lg:text-right"
          >
            Developer
          </p>
        </div>

        {/* Verified Social Links Row (only renders real configured URLs) */}
        {heroSocials.length > 0 && (
          <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
            {heroSocials.map((link) => {
              const isExternal = !link.url.startsWith("mailto:");
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-border-default bg-surface/70 px-4 font-mono text-xs text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary theme-transition"
                >
                  <SocialIcon iconKey={link.iconKey} className="h-3.5 w-3.5" />
                  <span>{link.label}</span>
                </a>
              );
            })}
          </div>
        )}

        {/* Featured Projects Showcase Carousel */}
        {featuredProjects.length > 0 && (
          <ProjectCarousel projects={featuredProjects} />
        )}
      </div>
    </section>
  );
}
