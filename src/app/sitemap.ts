import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env";
import { buildSitemapEntries, resolveProductionBaseUrl } from "@/lib/seo";
import { getPublicPortfolioData } from "@/services/public-content.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPublicPortfolioData();
  const baseUrl = resolveProductionBaseUrl(
    data.seo.canonicalUrl,
    getPublicEnv().NEXT_PUBLIC_SITE_URL
  );
  return buildSitemapEntries({
    baseUrl,
    projects: data.projects,
  });
}
