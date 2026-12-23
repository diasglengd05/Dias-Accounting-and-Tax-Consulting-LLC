#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

/**
 * Standalone Blogger Feed Sync Script (Node 20+ native fetch, zero external dependencies)
 *
 * Fetches the latest posts from `https://insights.diasuae.ae/feeds/posts/default?alt=json&max-results=100`,
 * sanitizes HTML & harmonizes legacy dark inline styles to the light DiasUAE theme, extracts clean
 * normalized slugs, sorts newest-first deterministically, and writes `public/blogger-posts.json`.
 *
 * Deterministic output: no random timestamps or volatile fields so `git diff --quiet public/blogger-posts.json`
 * reports zero changes when no Blogger posts have been added or updated.
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_SNAPSHOT_PATH = path.join(ROOT_DIR, "public", "blogger-posts.json");

export const BLOGGER_JSON_FEED_URL =
  "https://insights.diasuae.ae/feeds/posts/default?alt=json&max-results=100";

export const EXCLUDED_REDIRECTED_SLUGS = new Set([
  "uae-tax-residency-certificate-trc-fees-emaratax-guide-2026",
  "uae-wps-payroll-gratuity-dews-savings-scheme-ifrs-2026",
  "uae-corporate-tax-deregistration-liquidation-penalties-2026",
  "uae-connected-person-transfer-pricing-rules-director-salary-2026",
  "uae-e-invoicing-mandate-peppol-asp-erp-readiness-2026",
  "uae-mandatory-e-invoicing-2027-deadlines-asp-penalties-guide",
  "ifc-dtec-dividend-audit-rules-0-corporate-tax-compliance-guide-2026",
]);

const CANONICAL_INTERNAL_LINK_REWRITES = new Map([
  [
    "/blog/uae-tax-residency-certificate-trc-fees-emaratax-guide-2026",
    "/blog/uae-tax-residency-certificate-trc-corporate-individual-guide-2026-2027",
  ],
  [
    "/blog/uae-wps-payroll-gratuity-dews-savings-scheme-ifrs-2026",
    "/blog/uae-wps-payroll-gratuity-dews-savings-scheme-ifrs-2026-2027",
  ],
  [
    "/blog/uae-corporate-tax-deregistration-liquidation-penalties-2026",
    "/blog/uae-corporate-tax-deregistration-guide-deadline-liquidation-penalties-2026-2027",
  ],
  [
    "/blog/uae-connected-person-transfer-pricing-rules-director-salary-2026",
    "/blog/uae-transfer-pricing-related-party-connected-persons-guide-2026-2027",
  ],
  [
    "/blog/uae-e-invoicing-mandate-peppol-asp-erp-readiness-2026",
    "/blog/uae-mandatory-e-invoicing-2027-guide-peppol-asp-deadlines-cabinet-decision-173-penalties",
  ],
  [
    "/blog/uae-mandatory-e-invoicing-2027-deadlines-asp-penalties-guide",
    "/blog/uae-mandatory-e-invoicing-2027-guide-peppol-asp-deadlines-cabinet-decision-173-penalties",
  ],
  [
    "/blog/ifc-dtec-dividend-audit-rules-0-corporate-tax-compliance-guide-2026",
    "/dividends-audit",
  ],
]);

export function optimizeBloggerImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return rawUrl;
  const trimmed = rawUrl.trim();
  if (!/blogger\.googleusercontent\.com/i.test(trimmed)) return trimmed;
  return trimmed
    .replace(/\/s(?:2720|1600)(?=[/-]|$)/gi, "/s1280")
    .replace(/=s(?:2720|1600)(?=(?:-[a-z0-9]+)*$|[&#])/gi, "=s1280");
}

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/&rarr;/gi, "→")
    .replace(/&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&rdquo;/gi, '"')
    .replace(/&ldquo;/gi, '"');
}

export function scrubComplianceCopy(input) {
  if (!input) return "";
  return String(input)
    .replace(
      /\ban\s+FTA[\s-]*Registered\s+Tax\s+Agenc(?:y|ies)\b/gi,
      "a SHAMS-Licensed UAE Accounting & Tax Consultancy"
    )
    .replace(
      /\bFTA[\s-]*Registered\s+Tax\s+Agenc(?:y|ies)\b/gi,
      "SHAMS-Licensed UAE Accounting & Tax Consultancy"
    )
    .replace(
      /\ban\s+(<[^>]+>)?FTA[\s-]*Registered\s+Tax\s+Agents?\b/gi,
      (_m, tag) => `a ${tag || ""}UAE Accounting & Tax Consultant`
    )
    .replace(
      /\bFTA[\s-]*Registered\s+Tax\s+Agents?\b/gi,
      "UAE Accounting & Tax Consultant"
    )
    .replace(/\b2x\s+Clutch\b/gi, "3x Clutch")
    .replace(
      /AED\s*400\s*(?:to|[-–—])\s*AED\s*1,?000\s*\/\s*(?:month|mo)\b/gi,
      "AED 4,000 to AED 10,000/year (+ 5% VAT)"
    )
    .replace(/AED\s*400\s*\/\s*(?:month|mo)\b/gi, "AED 4,000/year (+ 5% VAT)")
    .replace(/AED\s*400\s+per\s+month\b/gi, "AED 4,000/year (+ 5% VAT)")
    .replace(
      /\(up\s+to\s+\d+\s+transactions(?:\s+per\s+month|\/month|\/mo)\)/gi,
      "(unlimited monthly transactions)"
    )
    .replace(
      /\bup\s+to\s+\d+\s+transactions(?:\s+per\s+month|\/month|\/mo)?\b/gi,
      "unlimited transactions"
    );
}

export function normalizeSlug(raw) {
  let value = String(raw || "").trim();
  if (!value) return "";

  try {
    value = decodeURIComponent(value);
  } catch {
    // Keep original if malformed URI encoding
  }

  value = value
    .replace(/^https?:\/\/[^/]+/i, "")
    .split("?")[0]
    .split("#")[0]
    .replace(/^\/+|\/+$/g, "")
    .replace(/^blogs?\//i, "")
    .replace(/^\d{4}\/\d{2}\//, "")
    .replace(/\/+$/g, "")
    .replace(/\.html?$/i, "");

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

export function extractBloggerSlug(altUrl, fallbackTitle) {
  if (altUrl && typeof altUrl === "string" && altUrl.trim()) {
    try {
      const parsed = new URL(altUrl.trim());
      const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, "");
      if (/\.html?$/i.test(cleanPath) || /^\d{4}\/\d{2}\//.test(cleanPath)) {
        const stripped = cleanPath
          .replace(/^\d{4}\/\d{2}\//, "")
          .replace(/\.html?$/i, "")
          .replace(/\/+$/g, "");
        const fromUrl = normalizeSlug(stripped);
        if (fromUrl) return fromUrl;
      }
    } catch {
      const noQuery = altUrl.split("?")[0].split("#")[0].replace(/\/+$/g, "");
      if (/\.html?$/i.test(noQuery) || /\/\d{4}\/\d{2}\//.test(noQuery)) {
        const fromFallback = normalizeSlug(noQuery);
        if (fromFallback) return fromFallback;
      }
    }
  }
  return normalizeSlug(fallbackTitle || "uae-tax-briefing");
}

function buildCleanExcerpt(rawHtml, maxLength = 165) {
  if (!rawHtml) return "";

  const plainText = scrubComplianceCopy(
    decodeHtmlEntities(
      String(rawHtml)
        .replace(/<!--[\s\S]*?-->/g, " ")
        .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
        .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
        .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ")
        .replace(/<[^>]+>/g, " ")
    )
  )
    .replace(/\s+/g, " ")
    .trim();

  if (!plainText) return "";
  if (plainText.length <= maxLength) return plainText;

  const sliced = plainText.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  const cleanCut = lastSpace > maxLength - 35 ? sliced.slice(0, lastSpace) : sliced;
  return `${cleanCut.replace(/[.,;:!?\-–—]+$/, "").trim()}...`;
}

function validateSafeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (!/^https:\/\//i.test(trimmed)) return null;
  const normalized = trimmed
    .replace(/\/s\d+-c\//i, "/s1280/")
    .replace(/\/w\d+-h\d+[^/]*\//i, "/s1280/")
    .replace(/=s\d+-c$/i, "=s1280");
  return optimizeBloggerImageUrl(normalized);
}

function extractFirstImageFromHtml(rawHtml) {
  const match = String(rawHtml || "").match(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/i);
  if (!match?.[1]) return null;
  return validateSafeImageUrl(match[1]);
}

function harmonizeInlineStyleToLightTheme(rawStyle) {
  let style = String(rawStyle || "");

  const isGoldButton =
    /background(?:-color)?\s*:\s*(?:linear-gradient\([^)]*#c5a059[^)]*\)|#c5a059|#dec18c)/i.test(
      style
    ) && /padding\s*:/i.test(style);

  const isGhostGoldButton =
    /background(?:-color)?\s*:\s*transparent/i.test(style) &&
    /border[^;]*#c5a059/i.test(style);

  if (isGoldButton) {
    return style
      .replace(/background(?:-color)?\s*:\s*[^;]+/gi, "background: #1b4332")
      .replace(/(?:^|;)\s*color\s*:\s*[^;]+/gi, (m) =>
        m.startsWith(";") ? "; color: #ffffff" : "color: #ffffff"
      )
      .replace(/border(?:-color)?\s*:\s*[^;]+/gi, "border: 1px solid #1b4332")
      .trim();
  }

  if (isGhostGoldButton) {
    return style
      .replace(/background(?:-color)?\s*:\s*transparent/gi, "background: #ffffff")
      .replace(/(?:^|;)\s*color\s*:\s*[^;]+/gi, (m) =>
        m.startsWith(";") ? "; color: #0d1b2a" : "color: #0d1b2a"
      )
      .replace(/border\s*:\s*[^;]+/gi, "border: 1px solid #cbd5e1")
      .trim();
  }

  style = style
    .replace(
      /background(?:-color)?\s*:\s*(?:linear-gradient\([^;]*?(?:#070d19|#0d1b2a|#0f172a|#0a1526|#111827|#1e293b)[^;]*?\)|#070d19|#0d1b2a|#0f172a|#0a1526|#111827|#1e293b|#0b132b)/gi,
      "background: #f8fafc"
    )
    .replace(
      /border(?:-color)?\s*:\s*([^;]*?)(?:#334155|#1e293b|#0f172a)/gi,
      "border: $1#e2e8f0"
    )
    .replace(
      /(^|;)\s*color\s*:\s*(?:#ffffff|#fff|#f8fafc|#f1f5f9|white)\b/gi,
      "$1 color: #0d1b2a"
    )
    .replace(
      /(^|;)\s*color\s*:\s*(?:#cbd5e1|#e2e8f0|#94a3b8|#d1d5db)\b/gi,
      "$1 color: #475569"
    )
    .replace(
      /(^|;)\s*color\s*:\s*(?:#dec18c|#c5a059|#d4af37|#eab308)\b/gi,
      "$1 color: #856422"
    )
    .replace(/max-width\s*:\s*\d+px\s*;?/gi, "");

  return style.trim();
}

export function sanitizeBloggerHtml(rawHtml) {
  if (!rawHtml) return "";

  let html = String(rawHtml);

  html = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, "")
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object\b[\s\S]*?<\/object>/gi, "")
    .replace(/<embed\b[^>]*>/gi, "")
    .replace(/<form\b[\s\S]*?<\/form>/gi, "")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, "")
    .replace(/<(?:meta|link|base)\b[^>]*>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /\b(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi,
      '$1="#"'
    )
    .replace(/<(\/?)h1\b/gi, "<$1h2")
    .replace(
      /href=(["'])https?:\/\/insights\.diasuae\.ae\/\d{4}\/\d{2}\/([^"'/?#]+)\.html(?:[?#][^"']*)?\1/gi,
      (_m, quote, rawSlug) => `href=${quote}/blog/${normalizeSlug(rawSlug)}${quote}`
    )
    .replace(
      /href=(["'])https?:\/\/insights\.diasuae\.ae\/?(?:[?#][^"']*)?\1/gi,
      (_m, quote) => `href=${quote}/blog${quote}`
    )
    .replace(
      /href=(["'])https?:\/\/(?:www\.)?diasuae\.ae(\/[^"']*)?\1/gi,
      (_m, quote, p) => `href=${quote}${p || "/"}${quote}`
    )
    .replace(
      /href=(["'])(\/blog\/[^"'?#]+)([?#][^"']*)?\1/gi,
      (_m, quote, cleanPath, suffix = "") => {
        const rewritten = CANONICAL_INTERNAL_LINK_REWRITES.get(cleanPath.toLowerCase());
        return `href=${quote}${rewritten || cleanPath}${suffix}${quote}`;
      }
    )
    .replace(
      /https?:\/\/blogger\.googleusercontent\.com\/[^"'\s<>)]+/gi,
      (matchedUrl) => optimizeBloggerImageUrl(matchedUrl)
    )
    .replace(/<img\b([^>]*?)(\s*\/?)>/gi, (_m, attrs, selfClose) => {
      let nextAttrs = attrs.replace(/\bloading\s*=\s*(["'])eager\1/gi, 'loading="lazy"');
      if (!/\bloading\s*=/i.test(nextAttrs)) {
        nextAttrs += ' loading="lazy"';
      }
      if (!/\bdecoding\s*=/i.test(nextAttrs)) {
        nextAttrs += ' decoding="async"';
      }
      return `<img${nextAttrs}${selfClose}>`;
    })
    .replace(
      /\bstyle=(["'])([^"']*)\1/gi,
      (_m, quote, cssText) => `style=${quote}${harmonizeInlineStyleToLightTheme(cssText)}${quote}`
    );

  return scrubComplianceCopy(html).trim();
}

function normalizeImageMatchKey(url) {
  if (!url) return "";
  return String(url)
    .trim()
    .toLowerCase()
    .replace(/[?#].*$/, "")
    .replace(/\/(?:s\d+(?:-[a-z0-9-]+)?|w\d+(?:-h\d+)?(?:-[a-z0-9-]+)?)\//g, "/");
}

function extractImageFilename(url) {
  const key = normalizeImageMatchKey(url);
  const last = key.split("/").pop() || "";
  return /\.(png|jpe?g|webp|gif|avif)$/i.test(last) && last.length > 10 ? last : "";
}

function isSameImageUrl(a, b) {
  const normA = normalizeImageMatchKey(a);
  const normB = normalizeImageMatchKey(b);
  if (!normA || !normB) return false;
  if (normA === normB) return true;
  const fileA = extractImageFilename(normA);
  const fileB = extractImageFilename(normB);
  return Boolean(fileA && fileB && fileA === fileB);
}

export function dedupeArticleHeroImage(html, featuredImage) {
  if (!featuredImage || !String(featuredImage).trim()) {
    return { html: html || "", showHeroFigure: false };
  }
  if (!html) {
    return { html: "", showHeroFigure: true };
  }

  const firstImgMatch = html.match(/<img\b[^>]*\bsrc\s*=\s*(["'])([^"']+)\1[^>]*>/i);
  if (!firstImgMatch || firstImgMatch.index === undefined) {
    return { html, showHeroFigure: true };
  }

  if (!isSameImageUrl(firstImgMatch[2], featuredImage)) {
    return { html, showHeroFigure: true };
  }

  const textBefore = html
    .slice(0, firstImgMatch.index)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (textBefore.length >= 80) {
    return { html, showHeroFigure: false };
  }

  const figurePattern =
    /<figure\b[^>]*>[\s\S]*?<img\b[^>]*\bsrc\s*=\s*(["'])([^"']+)\1[^>]*>[\s\S]*?<\/figure>/i;
  const figMatch = html.match(figurePattern);
  if (figMatch && figMatch.index !== undefined && isSameImageUrl(figMatch[2], featuredImage)) {
    const textBeforeFig = html
      .slice(0, figMatch.index)
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (textBeforeFig.length < 80) {
      const cleaned = (
        html.slice(0, figMatch.index) + html.slice(figMatch.index + figMatch[0].length)
      ).trim();
      return { html: cleaned, showHeroFigure: true };
    }
  }

  const pPattern =
    /<p\b[^>]*>\s*(?:<a\b[^>]*>\s*)?<img\b[^>]*\bsrc\s*=\s*(["'])([^"']+)\1[^>]*>(?:\s*<\/a>)?\s*<\/p>/i;
  const pMatch = html.match(pPattern);
  if (pMatch && pMatch.index !== undefined && isSameImageUrl(pMatch[2], featuredImage)) {
    const textBeforeP = html
      .slice(0, pMatch.index)
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (textBeforeP.length < 80) {
      const cleaned = (
        html.slice(0, pMatch.index) + html.slice(pMatch.index + pMatch[0].length)
      ).trim();
      return { html: cleaned, showHeroFigure: true };
    }
  }

  const cleaned = (
    html.slice(0, firstImgMatch.index) +
    html.slice(firstImgMatch.index + firstImgMatch[0].length)
  ).trim();
  return { html: cleaned, showHeroFigure: true };
}

export function parseBloggerFeed(payload) {
  const entries = Array.isArray(payload?.feed?.entry) ? payload.feed.entry : [];
  const posts = [];
  const seenSlugs = new Set();

  for (const entry of entries) {
    const title = scrubComplianceCopy(
      decodeHtmlEntities(String(entry?.title?.$t || "").trim())
    );
    if (!title) continue;

    const links = Array.isArray(entry?.link) ? entry.link : [];
    const altLink = links.find(
      (l) => l?.rel === "alternate" && typeof l?.href === "string"
    );
    const slug = extractBloggerSlug(altLink?.href, title);
    if (
      !slug ||
      slug.startsWith("draft-") ||
      EXCLUDED_REDIRECTED_SLUGS.has(slug) ||
      seenSlugs.has(slug)
    ) {
      continue;
    }
    seenSlugs.add(slug);

    const published = String(entry?.published?.$t || "").trim();
    const updated = String(entry?.updated?.$t || published).trim();
    const rawHtml = String(entry?.content?.$t || entry?.summary?.$t || "");
    const contentHtml = sanitizeBloggerHtml(rawHtml);

    const labels = Array.isArray(entry?.category)
      ? Array.from(
          new Set(
            entry.category
              .map((c) => String(c?.term || "").trim())
              .filter(Boolean)
          )
        )
      : [];

    const excerpt =
      buildCleanExcerpt(rawHtml, 165) ||
      `${title} — UAE Corporate Tax, 5% VAT & IFRS compliance briefing by DiasUAE, a UAE-Licensed Accounting & Tax Consultancy.`;

    const image =
      validateSafeImageUrl(entry?.media$thumbnail?.url) ||
      extractFirstImageFromHtml(rawHtml);

    const rawId = String(entry?.id?.$t || "").trim();
    const postIdMatch = rawId.match(/post-(\d+)$/);
    const id = postIdMatch?.[1] || slug;

    posts.push({
      id,
      slug,
      title,
      published,
      updated,
      labels,
      excerpt,
      image,
      contentHtml,
    });
  }

  // Deterministic newest-first sort with alphabetical slug tie-breaker
  posts.sort((a, b) => {
    const timeDiff = (Date.parse(b.published) || 0) - (Date.parse(a.published) || 0);
    if (timeDiff !== 0) return timeDiff;
    return a.slug.localeCompare(b.slug);
  });

  return posts;
}

export async function syncBloggerToPublicJson({
  outputPath = PUBLIC_SNAPSHOT_PATH,
  timeoutMs = 15000,
  allowOfflineFallback = false,
} = {}) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(BLOGGER_JSON_FEED_URL, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache",
        "User-Agent": "DiasUAE-Auto-Sync/2026 (+https://diasuae.ae)",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching Blogger feed`);
    }

    const payload = await res.json();
    const posts = parseBloggerFeed(payload);

    if (posts.length === 0) {
      throw new Error("Blogger feed returned zero valid posts");
    }

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    const formatted = `${JSON.stringify(posts, null, 2)}\n`;
    fs.writeFileSync(outputPath, formatted, "utf-8");

    console.log(
      `\n[Sync Blogger] Synced ${posts.length} live Blogger posts to ${path.relative(ROOT_DIR, outputPath)}:`
    );
    posts.forEach((post, idx) => {
      console.log(`  [${String(idx + 1).padStart(2, "0")}] /blog/${post.slug}`);
    });
    console.log("");

    return posts;
  } catch (err) {
    if (allowOfflineFallback && fs.existsSync(outputPath)) {
      console.warn(
        `[Sync Blogger] Live fetch unavailable (${err instanceof Error ? err.message : String(err)}). Using existing ${path.relative(ROOT_DIR, outputPath)}.`
      );
      try {
        const cached = JSON.parse(fs.readFileSync(outputPath, "utf-8"));
        if (Array.isArray(cached)) {
          return cached
            .filter((post) => {
              const cleanSlug = normalizeSlug(post?.slug || post?.id || "");
              return (
                Boolean(cleanSlug) &&
                !cleanSlug.startsWith("draft-") &&
                !EXCLUDED_REDIRECTED_SLUGS.has(cleanSlug)
              );
            })
            .map((post) => ({
              ...post,
              title: scrubComplianceCopy(post?.title || ""),
              excerpt: scrubComplianceCopy(post?.excerpt || ""),
              image: post?.image ? validateSafeImageUrl(post.image) : null,
              contentHtml: sanitizeBloggerHtml(post?.contentHtml || ""),
            }));
        }
      } catch {
        // Ignore malformed cache
      }
    }
    throw err;
  }
}

const isDirectCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectCli) {
  syncBloggerToPublicJson().catch((err) => {
    console.error("[Sync Blogger] Fatal error:", err);
    process.exit(1);
  });
}
