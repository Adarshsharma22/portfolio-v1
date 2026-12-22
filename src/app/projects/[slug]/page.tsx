import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Code2, ExternalLink } from "lucide-react";
import { Badge, LoadingIndicator, OrbitalRings, Section, SectionLabel } from "@/components/ui";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { ProjectVisual } from "@/components/public/ProjectVisual";
import { Footer } from "@/components/public/Footer";
import {
  getPublicPortfolioData,
  getPublicProjectBySlug,
} from "@/services/public-content.service";
import { getPublicEnv } from "@/lib/env";
import { resolveProductionBaseUrl } from "@/lib/seo";

export async function generateStaticParams() {
  const data = await getPublicPortfolioData();
  return data.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { project, data } = await getPublicProjectBySlug(slug);
  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }
  const baseUrl = resolveProductionBaseUrl(
    data.seo.canonicalUrl,
    getPublicEnv().NEXT_PUBLIC_SITE_URL
  );
  const canonical = baseUrl
    ? `${baseUrl}/projects/${encodeURIComponent(project.slug)}`
    : undefined;
  const images = project.coverImage.url
    ? [{ url: project.coverImage.url, alt: project.coverImage.alt || project.title }]
    : data.seo.ogImage.url
      ? [{ url: data.seo.ogImage.url, alt: data.seo.ogImage.alt || project.title }]
      : undefined;

  return {
    title: project.title,
    description: project.shortDescription,
    keywords: project.techStack,
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      title: project.title,
      description: project.shortDescription,
      type: "article",
      ...(canonical ? { url: canonical } : {}),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: project.title,
      description: project.shortDescription,
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  };
}

async function ProjectDetailsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { project, allProjects, data } = await getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    allProjects.length > 1
      ? allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    allProjects.length > 1
      ? allProjects[(currentIdx + 1) % allProjects.length]
      : null;

  const navItems = [
    { id: "about", label: "About", href: "/#about" },
    { id: "skills", label: "Skills", href: "/#skills" },
    { id: "projects", label: "Projects", href: "/#projects" },
    { id: "experience", label: "Experience", href: "/#experience" },
    { id: "education", label: "Education", href: "/#education" },
    { id: "contact", label: "Contact", href: "/#contact" },
  ];

  const footerSocials = data.socialLinks.filter((s) => s.showInFooter);

  return (
    <div className="min-h-screen bg-canvas px-0 py-0 sm:px-4 sm:py-5 lg:px-8 lg:py-7 theme-transition">
      <div className="editorial-frame mx-auto max-w-[1280px] theme-transition">
        <OrbitalRings />

        {/* Simple focused header */}
        <header className="relative z-20 flex items-center justify-between gap-2 border-b border-border-subtle px-4 py-3.5 sm:px-8 sm:py-4 lg:px-12">
          <Link
            href="/#projects"
            className="inline-flex min-w-0 items-center gap-2 rounded-full border border-border-default bg-surface px-3.5 py-2 font-mono text-xs text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary sm:px-4"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Back to portfolio</span>
          </Link>

          {data.themeSettings.allowUserSwitching && (
            <ThemeSwitcher variant="editorial" />
          )}
        </header>

        <main>
          <Section spacing="default" divider={false}>
            <div className="flex flex-wrap items-center gap-3">
              <SectionLabel label="Project details" />
              <Badge variant="default">{project.category}</Badge>
            </div>

            <h1 className="mt-4 max-w-4xl break-words font-mono text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] text-fg-primary sm:text-[2.75rem] lg:text-[3.5rem]">
              {project.title}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-fg-secondary sm:text-lg">
              {project.shortDescription}
            </p>

            {/* Conditional Verified Links */}
            {(project.githubUrl || project.liveUrl) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-border-default bg-surface px-6 text-sm font-medium text-fg-primary transition-colors hover:border-border-strong"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    <span>Source Code</span>
                  </a>
                )}
              </div>
            )}

            {/* Cover Visual */}
            <div
              className="mt-10 overflow-hidden rounded-[1.5rem] border border-border-default bg-surface"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <ProjectVisual
                project={project}
                priority
                sizes="(max-width: 1280px) 100vw, 1180px"
                className="aspect-[16/8] min-h-[220px] w-full"
              />
            </div>

            {/* Key Implementation Highlights + Stack */}
            <div className="mt-10 grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h2 className="font-mono text-lg font-semibold text-fg-primary">
                  Key Highlights
                </h2>
                {project.bullets.length > 0 ? (
                  <ul className="mt-4 space-y-3 rounded-[1.5rem] border border-border-default bg-surface p-6 sm:p-8">
                    {project.bullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm leading-relaxed text-fg-secondary sm:text-base"
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-fg-muted">
                    Detailed highlights will be added through the admin CMS.
                  </p>
                )}
              </div>

              <aside className="space-y-5 lg:col-span-4">
                <div className="rounded-[1.5rem] border border-border-default bg-surface p-6">
                  <h2 className="font-mono text-sm font-semibold text-fg-primary">
                    Technology Stack
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <Badge key={tech} variant="default">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                {!project.githubUrl && !project.liveUrl && (
                  <div className="rounded-[1.5rem] border border-border-subtle bg-surface/60 p-5 text-xs leading-relaxed text-fg-muted">
                    Repository and live demo links have not been published yet
                    and will appear automatically once verified URLs are added.
                  </div>
                )}
              </aside>
            </div>

            {/* Prev / Next Project Navigation */}
            {(prevProject || nextProject) && (
              <nav
                aria-label="Other projects"
                className="mt-12 grid gap-4 border-t border-border-subtle pt-8 sm:grid-cols-2"
              >
                {prevProject ? (
                  <Link
                    href={`/projects/${prevProject.slug}`}
                    className="group flex flex-col gap-1 rounded-[1.25rem] border border-border-default bg-surface p-5 transition-colors hover:border-border-strong"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-muted">
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      Previous project
                    </span>
                    <span className="font-mono text-sm font-semibold text-fg-primary group-hover:text-accent">
                      {prevProject.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextProject && (
                  <Link
                    href={`/projects/${nextProject.slug}`}
                    className="group flex flex-col items-end gap-1 rounded-[1.25rem] border border-border-default bg-surface p-5 text-right transition-colors hover:border-border-strong"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-muted">
                      Next project
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-semibold text-fg-primary group-hover:text-accent">
                      {nextProject.title}
                    </span>
                  </Link>
                )}
              </nav>
            )}
          </Section>
        </main>

        <Footer
          profile={data.profile}
          settings={data.settings}
          navItems={navItems}
          footerSocials={footerSocials}
        />
      </div>
    </div>
  );
}

export default function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
          <LoadingIndicator label="Loading project details..." />
        </div>
      }
    >
      <ProjectDetailsContent params={params} />
    </Suspense>
  );
}
