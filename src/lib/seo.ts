import type { MetadataRoute } from "next";
import type { PublicPortfolioData } from "@/types/portfolio";

/**
 * Resolves a real production base URL strictly from configured SEO canonical URL
 * or NEXT_PUBLIC_SITE_URL. Rejects localhost/empty values so no fake domain is ever published.
 */
export function resolveProductionBaseUrl(
  seoCanonicalUrl?: string,
  envSiteUrl?: string
): string | null {
  const candidates = [seoCanonicalUrl, envSiteUrl];
  for (const raw of candidates) {
    const trimmed = (raw ?? "").trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
      if (
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1"
      ) {
        continue;
      }
      return parsed.origin.replace(/\/+$/, "");
    } catch {
      continue;
    }
  }
  return null;
}

export function buildRobotsConfig(params: {
  allowIndexing: boolean;
  baseUrl: string | null;
}): MetadataRoute.Robots {
  if (!params.allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/api", "/api/"],
    },
    ...(params.baseUrl ? { sitemap: `${params.baseUrl}/sitemap.xml` } : {}),
  };
}

export function buildSitemapEntries(params: {
  baseUrl: string | null;
  projects: { slug: string; status?: "draft" | "published" }[];
}): MetadataRoute.Sitemap {
  if (!params.baseUrl) {
    return [];
  }

  const publishedProjects = params.projects.filter(
    (p) => p.status !== "draft" && Boolean(p.slug)
  );

  return [
    {
      url: `${params.baseUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...publishedProjects.map((project) => ({
      url: `${params.baseUrl}/projects/${encodeURIComponent(project.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

export function buildPersonJsonLd(
  data: PublicPortfolioData,
  baseUrl: string | null
): Record<string, unknown> {
  const sameAs = data.socialLinks
    .map((s) => s.url.trim())
    .filter((u) => u.startsWith("https://") || u.startsWith("http://"));

  const latestEdu = data.education[0];
  const currentExp = data.experience.find((e) => e.isCurrent) ?? data.experience[0];

  const payload: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.profile.fullName,
    jobTitle: data.profile.headline,
    email: `mailto:${data.profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: data.profile.location,
    },
  };

  if (baseUrl) {
    payload.url = `${baseUrl}/`;
  }

  if (sameAs.length > 0) {
    payload.sameAs = sameAs;
  }

  if (latestEdu) {
    payload.alumniOf = {
      "@type": "CollegeOrUniversity",
      name: latestEdu.institution,
    };
  }

  if (currentExp) {
    payload.worksFor = {
      "@type": "Organization",
      name: currentExp.company,
    };
  }

  if (data.profile.showPhonePublicly && data.profile.phone) {
    payload.telephone = data.profile.phone;
  }

  return payload;
}

export function safeJsonLdStringify(obj: Record<string, unknown>): string {
  // Prevent closing </script> injection inside JSON-LD blocks
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}
