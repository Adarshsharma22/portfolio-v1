import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env";
import { buildRobotsConfig, resolveProductionBaseUrl } from "@/lib/seo";
import { getPublicPortfolioData } from "@/services/public-content.service";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const data = await getPublicPortfolioData();
  const baseUrl = resolveProductionBaseUrl(
    data.seo.canonicalUrl,
    getPublicEnv().NEXT_PUBLIC_SITE_URL
  );
  return buildRobotsConfig({
    allowIndexing: data.seo.allowIndexing,
    baseUrl,
  });
}
