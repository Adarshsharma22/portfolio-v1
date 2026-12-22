import type { PublicPortfolioData } from "@/types/portfolio";
import { buildPersonJsonLd, safeJsonLdStringify } from "@/lib/seo";

interface PersonJsonLdProps {
  data: PublicPortfolioData;
  baseUrl: string | null;
}

export function PersonJsonLd({ data, baseUrl }: PersonJsonLdProps) {
  const json = safeJsonLdStringify(buildPersonJsonLd(data, baseUrl));
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
