/**
 * Dynamic Open Graph (OG) Image & Meta Tags Utility
 * Generates on-the-fly customized social sharing previews for blog articles & pages.
 */

import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  inferOgImageType,
  resolveRouteOgImage,
} from "./seoConfig";

export interface OgImageOptions {
  id?: string;
  title: string;
  authorName?: string;
  authorRole?: string;
  tag?: string;
  date?: string;
  readTime?: string;
  summary?: string;
  featuredImage?: string;
  routePath?: string;
}

/**
 * Returns a crawler-safe raster 1200x630 HTTPS OG image URL (JPEG/PNG) compatible with
 * Twitter/X, LinkedIn, and WhatsApp (never image/svg+xml).
 */
export function getBlogOgImageUrl(options: OgImageOptions, baseUrl?: string): string {
  const origin = (baseUrl || SITE_URL).replace(/\/+$/, "");
  if (
    options.featuredImage &&
    !options.featuredImage.includes("/api/og") &&
    !options.featuredImage.toLowerCase().endsWith(".svg")
  ) {
    return options.featuredImage.startsWith("http")
      ? options.featuredImage
      : `${origin}${options.featuredImage.startsWith("/") ? "" : "/"}${options.featuredImage}`;
  }
  if (options.routePath) {
    return resolveRouteOgImage(options.routePath);
  }
  const haystack = `${options.id || ""} ${options.title || ""} ${options.tag || ""}`.toLowerCase();
  if (/difc|dtec|qfzp/.test(haystack)) return `${origin}/og/difc-tax.jpg`;
  if (/sharjah|shams|saif|hamriyah|srtip/.test(haystack)) return `${origin}/og/sharjah-shams.jpg`;
  if (/dividend/.test(haystack)) return `${origin}/og/dividends-audit.jpg`;
  if (/pric|package|cost|fee/.test(haystack)) return `${origin}/og/pricing.jpg`;
  if (/calculator|planner|deadline|small-business-relief|sbr/.test(haystack)) {
    return `${origin}/og/tax-calculator.jpg`;
  }
  return `${origin}/og-image.jpg`;
}

/**
 * Returns the default primary brand OG image URL (1200x630 raster JPEG < 150 KB).
 */
export function getDefaultOgImageUrl(baseUrl?: string): string {
  const origin = (baseUrl || SITE_URL).replace(/\/+$/, "");
  return `${origin}/og-image.jpg`;
}

/**
 * Dynamically updates document metadata & Open Graph tags in the DOM
 * This ensures dynamic previews when links are copied or shared
 */
export function updateDocumentOgMeta(meta: {
  title: string;
  description: string;
  ogImage: string;
  url?: string;
  author?: string;
  type?: string;
}): () => void {
  if (typeof document === "undefined") return () => {};

  // Store previous attributes to allow clean restoration
  const previousTitle = document.title;
  const previousTags: Record<string, string | null> = {};

  const setMetaTag = (selector: string, attribute: "content" | "href", value: string) => {
    let el = document.querySelector(selector);
    if (el) {
      previousTags[selector] = el.getAttribute(attribute);
      el.setAttribute(attribute, value);
    } else {
      previousTags[selector] = null;
      const isProperty = selector.includes("property=");
      const isName = selector.includes("name=");
      const isRel = selector.includes("rel=");

      const newEl = document.createElement(isRel ? "link" : "meta");
      if (isProperty) {
        const prop = selector.match(/property="([^"]+)"/)?.[1];
        if (prop) newEl.setAttribute("property", prop);
      } else if (isName) {
        const name = selector.match(/name="([^"]+)"/)?.[1];
        if (name) newEl.setAttribute("name", name);
      } else if (isRel) {
        const rel = selector.match(/rel="([^"]+)"/)?.[1];
        if (rel) newEl.setAttribute("rel", rel);
      }
      newEl.setAttribute(attribute, value);
      document.head.appendChild(newEl);
    }
  };

  const safeImage =
    meta.ogImage && !meta.ogImage.includes("/api/og") && !meta.ogImage.toLowerCase().endsWith(".svg")
      ? meta.ogImage
      : DEFAULT_OG_IMAGE;

  // Update Page Title
  document.title = /\|\s*dias/i.test(meta.title) ? meta.title : `${meta.title} | DiasUAE`;

  // Standard Meta Tags
  setMetaTag('meta[name="title"]', "content", document.title);
  setMetaTag('meta[name="description"]', "content", meta.description);
  if (meta.author) {
    setMetaTag('meta[name="author"]', "content", meta.author);
  }

  // Open Graph
  setMetaTag('meta[property="og:title"]', "content", meta.title);
  setMetaTag('meta[property="og:description"]', "content", meta.description);
  setMetaTag('meta[property="og:image"]', "content", safeImage);
  setMetaTag('meta[property="og:image:secure_url"]', "content", safeImage);
  setMetaTag('meta[property="og:image:type"]', "content", inferOgImageType(safeImage));
  setMetaTag('meta[property="og:image:width"]', "content", "1200");
  setMetaTag('meta[property="og:image:height"]', "content", "630");
  setMetaTag('meta[property="og:image:alt"]', "content", meta.title);
  setMetaTag('meta[property="og:type"]', "content", meta.type || "article");
  if (meta.url) {
    setMetaTag('meta[property="og:url"]', "content", meta.url);
    setMetaTag('link[rel="canonical"]', "href", meta.url);
  }

  // Twitter Cards
  setMetaTag('meta[name="twitter:card"]', "content", "summary_large_image");
  setMetaTag('meta[name="twitter:site"]', "content", "@DiasUAE");
  setMetaTag('meta[name="twitter:creator"]', "content", "@DiasUAE");
  setMetaTag('meta[name="twitter:domain"]', "content", "diasuae.ae");
  setMetaTag('meta[name="twitter:title"]', "content", meta.title);
  setMetaTag('meta[name="twitter:description"]', "content", meta.description);
  setMetaTag('meta[name="twitter:image"]', "content", safeImage);
  setMetaTag('meta[name="twitter:image:alt"]', "content", meta.title);
  if (meta.url) {
    setMetaTag('meta[name="twitter:url"]', "content", meta.url);
  }

  // Return cleanup function to restore default site metadata
  return () => {
    document.title = previousTitle;
    Object.entries(previousTags).forEach(([selector, prevVal]) => {
      const el = document.querySelector(selector);
      if (el) {
        if (prevVal !== null) {
          const attribute = selector.startsWith("link") ? "href" : "content";
          el.setAttribute(attribute, prevVal);
        }
      }
    });
  };
}

/**
 * Generate Share URLs for social media platforms
 */
export function getSocialShareUrls(url: string, title: string, summary?: string) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedSummary = encodeURIComponent(summary || title);

  return {
    whatsapp: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}&hashtags=UAETax,CorporateTax,DubaiAccounting,DiasAccounting`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedSummary}%0A%0ARead%20more%20here:%20${encodedUrl}`,
  };
}
