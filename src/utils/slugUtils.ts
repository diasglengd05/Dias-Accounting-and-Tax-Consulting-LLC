/**
 * Lightweight, zero-dependency URL slug normalizer shared by the router (`App.tsx`)
 * and Blogger feed utilities so the initial Homepage bundle never needs to import
 * the full `bloggerFeed.ts` sanitizer/parser module.
 */
export function normalizeSlugParam(raw: string): string {
  let value = String(raw || "").trim();
  if (!value) return "";

  try {
    value = decodeURIComponent(value);
  } catch {
    // Keep original value if URI decoding fails on malformed escape sequences
  }

  // Strip protocol/domain if a full URL was passed
  value = value.replace(/^https?:\/\/[^/]+/i, "");
  // Strip query string and hash fragment (e.g. ?m=1 from Blogger mobile redirects)
  value = value.split("?")[0].split("#")[0];
  // Trim leading/trailing slashes
  value = value.replace(/^\/+|\/+$/g, "");
  // Strip optional /blog/ or /blogs/ prefix
  value = value.replace(/^blogs?\//i, "");
  // Strip Blogger /YYYY/MM/ archive prefix if preserved in a redirect
  value = value.replace(/^\d{4}\/\d{2}\//, "");
  // Strip trailing slashes again and .html/.htm suffix
  value = value.replace(/\/+$/g, "").replace(/\.html?$/i, "");
  // Keep only the final path segment if extra slashes remain
  if (value.includes("/")) {
    const segments = value.split("/").filter(Boolean);
    value = segments[segments.length - 1] || "";
  }

  return value
    .toLowerCase()
    .replace(/\.html?$/i, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}
