/**
 * Lightweight blog preview metadata ONLY (title, slug, date, category, excerpt, cover image).
 * Contains ZERO full article HTML or markdown bodies so the Homepage never bundles
 * or fetches heavy blog payloads.
 */
export interface BloggerPostPreview {
  slug: string;
  title: string;
  publishedIso: string;
  publishedDate: string;
  primaryCategory: string;
  summary: string;
  featuredImage?: string;
}

declare global {
  interface Window {
    __DIAS_BLOGGER_PREVIEWS__?: BloggerPostPreview[];
  }
}

export const FALLBACK_HOMEPAGE_PREVIEW: BloggerPostPreview = {
  slug: "top-tax-mistakes-uae-companies-make",
  title:
    "Top 7 Common Tax Mistakes UAE Companies Make in 2026 (And How to Avoid FTA Penalties)",
  publishedIso: "2026-11-12T08:00:00.000Z",
  publishedDate: "Nov 12, 2026",
  primaryCategory: "Compliance & Penalties",
  summary:
    "Avoid costly UAE Federal Tax Authority (FTA) fines in 2026. Learn the 7 most common Corporate Tax, 5% VAT, Free Zone QFZP, Connected Person, and IFRS bookkeeping mistakes UAE companies make.",
};

let cachedPreviews: BloggerPostPreview[] | null = null;

export function toBloggerPostPreview(post: {
  slug: string;
  title: string;
  publishedIso?: string;
  publishedDate?: string;
  primaryCategory?: string;
  summary?: string;
  featuredImage?: string;
}): BloggerPostPreview {
  return {
    slug: post.slug,
    title: post.title,
    publishedIso: post.publishedIso || "",
    publishedDate: post.publishedDate || "Recent",
    primaryCategory: post.primaryCategory || "UAE Corporate Tax",
    summary: post.summary || "",
    ...(post.featuredImage ? { featuredImage: post.featuredImage } : {}),
  };
}

export function getInitialHomepagePreviews(
  initialPreviews?: BloggerPostPreview[]
): BloggerPostPreview[] {
  if (initialPreviews && initialPreviews.length > 0) {
    return initialPreviews.slice(0, 3);
  }
  if (cachedPreviews && cachedPreviews.length > 0) {
    return cachedPreviews.slice(0, 3);
  }
  if (
    typeof window !== "undefined" &&
    Array.isArray(window.__DIAS_BLOGGER_PREVIEWS__) &&
    window.__DIAS_BLOGGER_PREVIEWS__.length > 0
  ) {
    cachedPreviews = window.__DIAS_BLOGGER_PREVIEWS__;
    return cachedPreviews.slice(0, 3);
  }
  return [FALLBACK_HOMEPAGE_PREVIEW];
}

/**
 * Fetches only the tiny `/blogger-previews.json` (~2 KB metadata-only file)
 * instead of the full `/blogger-posts.json` HTML bundle or live 100-post JSONP feed.
 */
export async function loadHomepageBloggerPreviews(): Promise<BloggerPostPreview[]> {
  if (cachedPreviews && cachedPreviews.length > 0) {
    return cachedPreviews;
  }
  if (typeof window === "undefined") {
    return [FALLBACK_HOMEPAGE_PREVIEW];
  }
  try {
    const res = await fetch("/blogger-previews.json", { cache: "no-cache" });
    if (!res.ok) return [FALLBACK_HOMEPAGE_PREVIEW];
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      cachedPreviews = data as BloggerPostPreview[];
      return cachedPreviews;
    }
  } catch {
    // Graceful offline fallback
  }
  return [FALLBACK_HOMEPAGE_PREVIEW];
}
