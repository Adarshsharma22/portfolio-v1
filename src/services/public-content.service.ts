import "server-only";
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/constants";
import { connectDB, isMongoConfigured } from "@/lib/db";
import {
  AboutContent,
  Education,
  Experience,
  Project,
  ResumeAsset,
  SeoSettings,
  SiteProfile,
  SiteSettings,
  SkillCategory,
  SocialLink,
  ThemeSettings,
} from "@/models";
import {
  ABOUT_SEED,
  EDUCATION_SEED,
  EXPERIENCE_SEED,
  PROFILE_SEED,
  PROJECTS_SEED,
  SEO_SETTINGS_SEED,
  SITE_SETTINGS_SEED,
  SKILL_CATEGORIES_SEED,
  SOCIAL_LINKS_SEED,
  THEME_SETTINGS_SEED,
} from "@/data/resume-seed";
import type {
  PublicPortfolioData,
  PublicProjectDTO,
  PublicSocialLinkDTO,
} from "@/types/portfolio";

/**
 * Accepts only safe, verified absolute http(s) or mailto: URLs.
 * Empty or placeholder strings are filtered out so incomplete links are never published.
 */
function sanitizePublicUrl(raw: string | undefined | null): string {
  const value = (raw ?? "").trim();
  if (!value || value === "#") return "";
  if (value.startsWith("mailto:")) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function buildSeedPortfolioData(): PublicPortfolioData {
  return {
    dataSource: "verified-resume-seed",
    profile: {
      fullName: PROFILE_SEED.fullName,
      firstName: PROFILE_SEED.firstName,
      lastName: PROFILE_SEED.lastName,
      headline: PROFILE_SEED.headline,
      email: PROFILE_SEED.email,
      // Respect phone privacy setting by default
      phone: PROFILE_SEED.showPhonePublicly ? PROFILE_SEED.phone : null,
      showPhonePublicly: PROFILE_SEED.showPhonePublicly,
      location: PROFILE_SEED.location,
      availabilityLabel: PROFILE_SEED.availabilityLabel,
      isAvailable: PROFILE_SEED.isAvailable,
      photo: {
        url: PROFILE_SEED.photo.url,
        alt: PROFILE_SEED.photo.alt,
        focalX: PROFILE_SEED.photo.focalX,
        focalY: PROFILE_SEED.photo.focalY,
      },
    },
    about: {
      greeting: ABOUT_SEED.greeting,
      paragraphs: ABOUT_SEED.paragraphs,
      objective: ABOUT_SEED.objective,
      objectiveHighlights: ABOUT_SEED.objectiveHighlights,
      highlights: ABOUT_SEED.highlights,
      showPortrait: ABOUT_SEED.showPortrait,
    },
    skills: SKILL_CATEGORIES_SEED.filter((c) => c.isVisible)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat, idx) => ({
        id: `skill-${idx}`,
        title: cat.title,
        kind: cat.kind,
        items: cat.items,
        isHighlighted: cat.isHighlighted,
      })),
    projects: PROJECTS_SEED.filter((p) => p.status === "published")
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((p) => ({
        id: p.slug,
        slug: p.slug,
        title: p.title,
        shortDescription: p.shortDescription,
        bullets: p.bullets,
        techStack: p.techStack,
        category: p.category,
        githubUrl: sanitizePublicUrl(p.githubUrl),
        liveUrl: sanitizePublicUrl(p.liveUrl),
        coverImage: {
          url: "",
          alt: `${p.title} project preview`,
          focalX: 50,
          focalY: 50,
        },
        isFeatured: p.isFeatured,
      })),
    experience: EXPERIENCE_SEED.filter((e) => e.isVisible)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((e, idx) => ({
        id: `exp-${idx}`,
        company: e.company,
        role: e.role,
        stackFocus: e.stackFocus,
        location: e.location,
        startDate: e.startDate.toISOString(),
        endDate: e.endDate ? new Date(e.endDate).toISOString() : null,
        isCurrent: e.isCurrent,
        bullets: e.bullets,
      })),
    education: EDUCATION_SEED.filter((ed) => ed.isVisible)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((ed, idx) => ({
        id: `edu-${idx}`,
        degree: ed.degree,
        institution: ed.institution,
        location: ed.location,
        startDate: ed.startDate.toISOString(),
        endDate: ed.endDate ? ed.endDate.toISOString() : null,
        isCurrent: ed.isCurrent,
        gradeOrNote: ed.gradeOrNote,
      })),
    socialLinks: SOCIAL_LINKS_SEED.filter((s) => s.isVisible)
      .map((s, idx) => ({
        id: `social-${idx}`,
        platform: s.platform,
        label: s.label,
        iconKey: s.iconKey,
        url: sanitizePublicUrl(s.url),
        showInHero: s.showInHero,
        showInFooter: s.showInFooter,
      }))
      .filter((s) => Boolean(s.url)),
    resume: null,
    settings: {
      siteName: SITE_SETTINGS_SEED.siteName,
      copyrightText: SITE_SETTINGS_SEED.copyrightText,
      contactFormEnabled: SITE_SETTINGS_SEED.contactFormEnabled,
      sectionVisibility: { ...SITE_SETTINGS_SEED.sectionVisibility },
    },
    themeSettings: {
      defaultTheme: THEME_SETTINGS_SEED.defaultTheme,
      enabledThemes: [...THEME_SETTINGS_SEED.enabledThemes],
      allowUserSwitching: THEME_SETTINGS_SEED.allowUserSwitching,
    },
    seo: {
      titleTemplate: SEO_SETTINGS_SEED.titleTemplate,
      defaultTitle: SEO_SETTINGS_SEED.defaultTitle,
      metaDescription: SEO_SETTINGS_SEED.metaDescription,
      keywords: [...SEO_SETTINGS_SEED.keywords],
      canonicalUrl: sanitizePublicUrl(SEO_SETTINGS_SEED.canonicalUrl),
      ogImage: {
        url: sanitizePublicUrl(SEO_SETTINGS_SEED.ogImage.url),
        alt: SEO_SETTINGS_SEED.ogImage.alt,
      },
      twitterCard: SEO_SETTINGS_SEED.twitterCard,
      allowIndexing: SEO_SETTINGS_SEED.allowIndexing,
    },
  };
}

/**
 * Read-only public portfolio content loader.
 * - Uses MongoDB strictly with sanitized public projections when MONGODB_URI is configured.
 * - Never exposes admin accounts, sessions, contact messages, audit logs, or hidden phone numbers.
 * - When MONGODB_URI is not configured yet, serves Adarsh's verified resume inventory cleanly
 *   (zero fake projects, zero placeholder external links).
 */
async function fetchCachedPortfolioData(): Promise<PublicPortfolioData> {
  "use cache";
  cacheLife("hours");
  cacheTag(...Object.values(CACHE_TAGS));

  if (!isMongoConfigured()) {
    return buildSeedPortfolioData();
  }

  try {
      await connectDB();

      const [
        profileDoc,
        aboutDoc,
        skillDocs,
        projectDocs,
        expDocs,
        eduDocs,
        socialDocs,
        resumeDoc,
        settingsDoc,
        themeDoc,
        seoDoc,
      ] = await Promise.all([
        SiteProfile.findOne({ key: "singleton" })
          .select(
            "fullName firstName lastName headline email phone showPhonePublicly location availabilityLabel isAvailable photo"
          )
          .lean(),
        AboutContent.findOne({ key: "singleton" })
          .select(
            "greeting paragraphs objective objectiveHighlights highlights showPortrait"
          )
          .lean(),
        SkillCategory.find({ isVisible: true })
          .sort({ displayOrder: 1 })
          .select("title kind items isHighlighted")
          .lean(),
        Project.find({ status: "published" })
          .sort({ isFeatured: -1, displayOrder: 1 })
          .select(
            "slug title shortDescription bullets techStack category githubUrl liveUrl coverImage isFeatured"
          )
          .lean(),
        Experience.find({ isVisible: true })
          .sort({ displayOrder: 1, startDate: -1 })
          .select(
            "company role stackFocus location startDate endDate isCurrent bullets"
          )
          .lean(),
        Education.find({ isVisible: true })
          .sort({ displayOrder: 1, startDate: -1 })
          .select(
            "degree institution location startDate endDate isCurrent gradeOrNote"
          )
          .lean(),
        SocialLink.find({ isVisible: true })
          .sort({ displayOrder: 1 })
          .select("platform label iconKey url showInHero showInFooter")
          .lean(),
        ResumeAsset.findOne({ isActive: true })
          .select("label versionTag secureUrl originalFilename fileSizeBytes uploadedAt")
          .lean(),
        SiteSettings.findOne({ key: "singleton" })
          .select("siteName copyrightText contactFormEnabled sectionVisibility")
          .lean(),
        ThemeSettings.findOne({ key: "singleton" })
          .select("defaultTheme enabledThemes allowUserSwitching")
          .lean(),
        SeoSettings.findOne({ key: "singleton" })
          .select(
            "titleTemplate defaultTitle metaDescription keywords canonicalUrl ogImage twitterCard allowIndexing"
          )
          .lean(),
      ]);

      const fallback = buildSeedPortfolioData();

      const socialLinks: PublicSocialLinkDTO[] = socialDocs
        .map((s) => ({
          id: String(s._id),
          platform: s.platform,
          label: s.label,
          iconKey: s.iconKey,
          url: sanitizePublicUrl(s.url),
          showInHero: Boolean(s.showInHero),
          showInFooter: Boolean(s.showInFooter),
        }))
        .filter((s) => Boolean(s.url));

      const projects: PublicProjectDTO[] = projectDocs.map((p) => ({
        id: String(p._id),
        slug: p.slug,
        title: p.title,
        shortDescription: p.shortDescription,
        bullets: p.bullets ?? [],
        techStack: p.techStack ?? [],
        category: p.category || "Full-Stack",
        githubUrl: sanitizePublicUrl(p.githubUrl),
        liveUrl: sanitizePublicUrl(p.liveUrl),
        coverImage: {
          url: sanitizePublicUrl(p.coverImage?.url),
          alt: p.coverImage?.alt || `${p.title} preview`,
          focalX: p.coverImage?.focalX ?? 50,
          focalY: p.coverImage?.focalY ?? 50,
        },
        isFeatured: Boolean(p.isFeatured),
      }));

      return {
        dataSource: "mongodb",
        profile: profileDoc
          ? {
              fullName: profileDoc.fullName,
              firstName: profileDoc.firstName,
              lastName: profileDoc.lastName,
              headline: profileDoc.headline,
              email: profileDoc.email,
              phone: profileDoc.showPhonePublicly ? profileDoc.phone : null,
              showPhonePublicly: Boolean(profileDoc.showPhonePublicly),
              location: profileDoc.location,
              availabilityLabel: profileDoc.availabilityLabel,
              isAvailable: Boolean(profileDoc.isAvailable),
              photo: {
                url:
                  profileDoc.photo?.url ||
                  fallback.profile.photo.url,
                alt: profileDoc.photo?.alt || fallback.profile.photo.alt,
                focalX: profileDoc.photo?.focalX ?? 56,
                focalY: profileDoc.photo?.focalY ?? 26,
              },
            }
          : fallback.profile,
        about: aboutDoc
          ? {
              greeting: aboutDoc.greeting,
              paragraphs: aboutDoc.paragraphs ?? [],
              objective: aboutDoc.objective ?? "",
              objectiveHighlights: aboutDoc.objectiveHighlights ?? [],
              highlights: aboutDoc.highlights ?? [],
              showPortrait: Boolean(aboutDoc.showPortrait),
            }
          : fallback.about,
        skills: skillDocs.map((s) => ({
          id: String(s._id),
          title: s.title,
          kind: s.kind,
          items: s.items ?? [],
          isHighlighted: Boolean(s.isHighlighted),
        })),
        projects,
        experience: expDocs.map((e) => ({
          id: String(e._id),
          company: e.company,
          role: e.role,
          stackFocus: e.stackFocus ?? "",
          location: e.location ?? "",
          startDate: new Date(e.startDate).toISOString(),
          endDate: e.endDate ? new Date(e.endDate).toISOString() : null,
          isCurrent: Boolean(e.isCurrent),
          bullets: e.bullets ?? [],
        })),
        education: eduDocs.map((ed) => ({
          id: String(ed._id),
          degree: ed.degree,
          institution: ed.institution,
          location: ed.location ?? "",
          startDate: new Date(ed.startDate).toISOString(),
          endDate: ed.endDate ? new Date(ed.endDate).toISOString() : null,
          isCurrent: Boolean(ed.isCurrent),
          gradeOrNote: ed.gradeOrNote ?? "",
        })),
        socialLinks,
        resume: resumeDoc
          ? {
              label: resumeDoc.label,
              versionTag: resumeDoc.versionTag,
              secureUrl: sanitizePublicUrl(resumeDoc.secureUrl),
              originalFilename: resumeDoc.originalFilename,
              fileSizeBytes: resumeDoc.fileSizeBytes,
              uploadedAt: new Date(resumeDoc.uploadedAt).toISOString(),
            }
          : null,
        settings: settingsDoc
          ? {
              siteName: settingsDoc.siteName,
              copyrightText: settingsDoc.copyrightText,
              contactFormEnabled: Boolean(settingsDoc.contactFormEnabled),
              sectionVisibility: {
                hero: settingsDoc.sectionVisibility?.hero ?? true,
                about: settingsDoc.sectionVisibility?.about ?? true,
                skills: settingsDoc.sectionVisibility?.skills ?? true,
                projects: settingsDoc.sectionVisibility?.projects ?? true,
                experience: settingsDoc.sectionVisibility?.experience ?? true,
                education: settingsDoc.sectionVisibility?.education ?? true,
                resume: settingsDoc.sectionVisibility?.resume ?? true,
                contact: settingsDoc.sectionVisibility?.contact ?? true,
              },
            }
          : fallback.settings,
        themeSettings: themeDoc
          ? {
              defaultTheme: themeDoc.defaultTheme,
              enabledThemes: themeDoc.enabledThemes,
              allowUserSwitching: Boolean(themeDoc.allowUserSwitching),
            }
          : fallback.themeSettings,
        seo: seoDoc
          ? {
              titleTemplate: seoDoc.titleTemplate,
              defaultTitle: seoDoc.defaultTitle,
              metaDescription: seoDoc.metaDescription,
              keywords: seoDoc.keywords ?? [],
              canonicalUrl: sanitizePublicUrl(seoDoc.canonicalUrl),
              ogImage: {
                url: sanitizePublicUrl(seoDoc.ogImage?.url),
                alt: seoDoc.ogImage?.alt || seoDoc.defaultTitle,
              },
              twitterCard: seoDoc.twitterCard,
              allowIndexing: Boolean(seoDoc.allowIndexing),
            }
          : fallback.seo,
      };
    } catch {
      // Fail safely back to verified static resume inventory when MongoDB is unreachable
      return buildSeedPortfolioData();
    }
}

export const getPublicPortfolioData = cache(fetchCachedPortfolioData);

export const getPublicProjectBySlug = cache(
  async (slug: string): Promise<{
    project: PublicProjectDTO | null;
    allProjects: PublicProjectDTO[];
    data: PublicPortfolioData;
  }> => {
    const data = await getPublicPortfolioData();
    const project = data.projects.find((p) => p.slug === slug) ?? null;
    return { project, allProjects: data.projects, data };
  }
);
