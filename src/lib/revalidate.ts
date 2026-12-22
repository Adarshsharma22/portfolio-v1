import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "./constants";

export type PortfolioCacheTagKey = keyof typeof CACHE_TAGS;

/**
 * Invalidates Next.js 16 cache tags immediately (`{ expire: 0 }`) so public
 * portfolio pages reflect admin CMS edits on the very next request.
 */
export function revalidatePortfolioTags(
  keys: PortfolioCacheTagKey[],
  paths: string[] = ["/"]
) {
  for (const key of keys) {
    revalidateTag(CACHE_TAGS[key], { expire: 0 });
  }
  for (const p of paths) {
    if (p.includes("[")) {
      revalidatePath(p, "page");
    } else {
      revalidatePath(p);
    }
  }
}

export function revalidateAllPortfolio() {
  revalidatePortfolioTags(Object.keys(CACHE_TAGS) as PortfolioCacheTagKey[], [
    "/",
    "/projects/[slug]",
  ]);
}
