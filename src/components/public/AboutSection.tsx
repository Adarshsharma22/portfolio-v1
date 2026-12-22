import Image from "next/image";
import { MapPin } from "lucide-react";
import { Section, SectionLabel } from "@/components/ui";
import type { PublicAboutDTO, PublicProfileDTO } from "@/types/portfolio";

interface AboutSectionProps {
  profile: PublicProfileDTO;
  about: PublicAboutDTO;
}

export function AboutSection({ profile, about }: AboutSectionProps) {
  return (
    <Section id="about" spacing="default">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7">
          <SectionLabel label="About me" />

          <h2 className="mt-4 font-mono text-xl font-medium leading-snug tracking-[-0.02em] text-fg-primary sm:text-2xl lg:text-[1.75rem]">
            {about.greeting}
          </h2>

          <div className="mt-6 space-y-4 text-sm leading-[1.75] text-fg-secondary sm:text-base">
            {about.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {about.highlights.length > 0 && (
            <dl className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {about.highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[1.25rem] border border-border-default bg-surface p-4 theme-transition"
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 text-xs font-medium text-fg-primary sm:text-sm">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Right Portrait Column */}
        {about.showPortrait && profile.photo.url && (
          <div className="lg:col-span-5">
            <div
              className="group relative mx-auto aspect-[4/4.3] w-full max-w-[420px] overflow-hidden rounded-[1.5rem] border border-border-default bg-surface lg:ml-auto lg:mr-0"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <Image
                src={profile.photo.url}
                alt={profile.photo.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 420px"
                className="portrait-tone object-cover group-hover:scale-[1.02]"
                style={{
                  objectPosition: `${profile.photo.focalX}% ${profile.photo.focalY}%`,
                }}
              />
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>{profile.location}</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
