/**
 * Server-Side Meta & Open Graph Prerendering Engine
 * Injects dynamic, high-ranking meta tags, canonical URLs, and Open Graph cards into HTML
 * before serving to social media crawlers (Meta/Facebook, WhatsApp, LinkedIn, X/Twitter, Telegram, Slack).
 */

import fs from "fs";
import path from "path";
import { blogsData } from "../src/data/blogsData.ts";
import { draftPlaceholderPosts } from "../src/data/blogDrafts.ts";
import { buildFAQPageSchema, fitMetaDescription } from "../src/lib/seo.ts";
import {
  ALL_CORPORATE_TAX_SCHEMA_FAQS,
  ALL_DIVIDEND_SCHEMA_FAQS,
  ALL_VAT_COMPLIANCE_SCHEMA_FAQS,
  DIFC_DTEC_FAQS,
  DUBAI_FREE_ZONE_FAQS,
  SHARJAH_SHAMS_FAQS,
} from "../src/data/pageFaqs.ts";

import {
  DEFAULT_OG_IMAGE,
  OG_IMAGES,
  inferOgImageType,
  isVerifiedBrandOgImage,
  resolveRouteOgImage,
} from "../src/lib/seoConfig.ts";

export interface MetaOverride {
  title?: string;
  description?: string;
  keywords?: string;
  url?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: "website" | "article";
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  isArabic?: boolean;
  schemaMarkup?: string;
  h1?: string;
  robots?: string;
}

interface SyncedBloggerPostEntry {
  slug?: string;
  id?: string;
  title?: string;
  excerpt?: string;
  published?: string;
  updated?: string;
  labels?: string[];
  image?: string | null;
}

let cachedBloggerPosts: SyncedBloggerPostEntry[] = [];
let cachedBloggerMtimeMs = 0;

function getSyncedBloggerPosts(): SyncedBloggerPostEntry[] {
  try {
    const filePath = path.join(process.cwd(), "public", "blogger-posts.json");
    if (!fs.existsSync(filePath)) return [];
    const stat = fs.statSync(filePath);
    if (stat.mtimeMs !== cachedBloggerMtimeMs || cachedBloggerPosts.length === 0) {
      const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      cachedBloggerPosts = Array.isArray(raw) ? raw : Array.isArray(raw?.posts) ? raw.posts : [];
      cachedBloggerMtimeMs = stat.mtimeMs;
    }
    return cachedBloggerPosts;
  } catch {
    return cachedBloggerPosts;
  }
}

function resolveTopicBlogOgImage(slug: string, title: string, tag: string): string {
  const haystack = `${slug} ${title} ${tag}`.toLowerCase();
  if (/difc|dtec|qfzp/.test(haystack)) return OG_IMAGES.difc;
  if (/sharjah|shams|saif|hamriyah|srtip/.test(haystack)) return OG_IMAGES.sharjah;
  if (/dividend/.test(haystack)) return OG_IMAGES.dividends;
  if (/pric|package|cost|fee/.test(haystack)) return OG_IMAGES.pricing;
  if (/calculator|planner|deadline|small-business-relief|sbr/.test(haystack)) return OG_IMAGES.calculator;
  return DEFAULT_OG_IMAGE;
}

const KNOWN_BLOGS: Record<string, { title: string; summary: string; author: string; role: string; tag: string; date: string }> = {
  "claim-small-business-relief": {
    title: "How to Claim UAE Small Business Relief (0% Corporate Tax up to AED 3M) in 2026 | Dias Accounting",
    summary: "Step-by-step 2026 guide to electing UAE Small Business Relief (SBR) under Article 21 and Ministerial Decision No. 73 of 2023. Covers the AED 3,000,000 revenue cap, EmaraTax filing steps, VAT interaction, and mandatory 7-year IFRS records.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Corporate Tax",
    date: "2026-11-12",
  },
  "free-zone-qualifying-income": {
    title: "Free Zone Qualifying Income in 2026: How to Keep Your 0% UAE Corporate Tax Status | Dias Accounting",
    summary: "Complete 2026 roadmap to Qualifying Free Zone Person (QFZP) 0% Corporate Tax status under Cabinet Decision No. 55 and Ministerial Decision No. 139. Covers economic substance, De Minimis thresholds, Transfer Pricing, and mandatory IFRS audits.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Free Zone",
    date: "2026-11-12",
  },
  "top-tax-mistakes-uae-companies-make": {
    title: "Top 7 Common Tax Mistakes UAE Companies Make in 2026 | Dias Accounting",
    summary: "Avoid costly UAE Federal Tax Authority (FTA) fines in 2026. Learn the 7 most common Corporate Tax, 5% VAT, Free Zone QFZP, Connected Person, and IFRS bookkeeping mistakes UAE companies make—and how to fix them before filing.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Compliance & Penalties",
    date: "2026-11-12",
  },
  "precision-accounting-bookkeeping-transforming-financial-operations-uae": {
    title: "Precision Accounting & Bookkeeping Services Dubai | Dias",
    summary: "Eliminate operational drag and ensure FTA compliance. Dias Consulting delivers end-to-end bookkeeping and tax-ready financials across the UAE.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Bookkeeping",
    date: "2026-11-11",
  },
  "why-spreadsheets-fail-uae-bookkeeping-compliance-statutory-shift": {
    title: "Why Spreadsheets Fail UAE Statutory Bookkeeping | Dias",
    summary: "Relying on Excel for UAE corporate accounting breaches Federal Decree-Law No. 32 and FTA rules. Discover mandatory IFRS compliance and 7-year archival laws.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Compliance & Statutory Bookkeeping",
    date: "2026-11-11",
  },
  "seamless-uae-company-formation-complete-setup-guide-2026": {
    title: "Seamless UAE Company Formation 2026: Dubai Mainland & Free Zone Setup Guide | Dias UAE",
    summary: "The definitive 2026 guide to seamless UAE company formation by Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant). Fast-track Mainland & Free Zone trade licenses, priority tier-1 corporate banking, and Day-1 EmaraTax compliance.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Company Formation & Banking",
    date: "2026-11-10",
  },
  "uae-corporate-tax-2026-sbr-relief-penalty-shield-guide": {
    title: "UAE Corporate Tax 2026: 9% Rates, Small Business Relief & Penalty Shield | Dias UAE",
    summary: "Master UAE Corporate Tax 2026. Learn 9% thresholds, Small Business Relief (0% to 2029), and avoid the AED 10,000 FTA fine with the free Dias UAE Tax Planner.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Corporate Tax 2026",
    date: "2026-11-08",
  },
  "dias-accounting-uae-financial-compliance-excellence": {
    title: "The Gold Standard in UAE Financial Compliance | Dias Accounting Dubai",
    summary: "Partner with Dias Accounting & Tax Consulting LLC, a SHAMS-Licensed UAE Accounting & Tax Consultancy in Dubai & Sharjah. Fixed-fee SME accounting, VAT & 9% Corporate Tax compliance.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Corporate Excellence & Compliance",
    date: "2026-11-06",
  },
  "fixed-fee-accounting-packages-uae-sme-pricing": {
    title: "Fixed-Fee Accounting for UAE SMEs: Complete Tax & Bookkeeping Packages from AED 4,000/Year",
    summary: "No hidden fees. Fixed-fee UAE SME accounting from AED 4,000/year. Backlog books, VAT & 9% Corporate Tax by a SHAMS-Licensed UAE Accounting & Tax Consultancy. See plans at diasuae.ae/pricing!",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Fixed-Fee Accounting & Pricing",
    date: "2026-11-06",
  },
  "uae-tax-deadlines-corporate-tax-vat-bookkeeping-guide-2026": {
    title: "UAE Tax Deadlines Approaching: The 2026 Executive Guide to 9% Corporate Tax Readiness, VAT Filing & Bookkeeping in Dubai & UAE",
    summary: "Struggling with UAE Tax Deadlines? From quarterly VAT returns to the 9% Corporate Tax, compliance is critical. Learn how to maintain audit-ready bookkeeping under IFRS, execute seamless EmaraTax registration, claim 0% Small Business Relief, and avoid severe FTA penalties with Glen Dias.",
    author: "Glen Dias",
    role: "Founder & Managing Director | Certified Tax Advisor",
    tag: "Corporate Tax & VAT Deadlines",
    date: "2026-11-04",
  },
  "accounting-services-dtec-difc-dividends-audit-dubai-guide": {
    title: "Accounting Services in DTEC & DIFC: 2026 Founder's Guide to Double-Entry Compliance, Dividends Audit & Corporate Tax in Dubai & Sharjah",
    summary: "Authoritative guide to accounting services in DTEC, tax consultant in DIFC, double-entry tax consultant offices in Dubai and Sharjah, and statutory Dividends Audit certification.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "DTEC & DIFC Accounting",
    date: "2026-10-30",
  },
  "pricing-and-tax-solutions-uae-2026-executive-guide": {
    title: "Pricing & Tax Solutions in UAE: The 2026 Executive Guide to Fixed-Fee Accounting, Corporate Tax (9%), VAT & Backlog Bookkeeping Costs in Dubai",
    summary: "The definitive 2026 executive blueprint to transparent Pricing & Tax Solutions in the United Arab Emirates. Detailed fee schedules for monthly bookkeeping from AED 4,000/year and backlog clean-ups from AED 2,500.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Pricing & Tax Solutions",
    date: "2026-10-30",
  },
  "fta-mandatory-e-invoicing-phase-1-peppol-readiness-muut": {
    title: "FTA Mandatory E-Invoicing Phase 1: Technical Readiness, Peppol Network, and UAE Business Checklist",
    summary: "Strategic action plan for UAE enterprises navigating Ministry of Finance e-invoicing mandates, Peppol decentralized exchange standards, and ERP integration requirements.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "VAT & Compliance",
    date: "2026-10-05",
  },
  "fta-mandatory-e-invoicing-phase-1-peppol-readiness": {
    title: "FTA Mandatory E-Invoicing Phase 1: Technical Readiness, Peppol Network, and UAE Business Checklist",
    summary: "Strategic action plan for UAE enterprises navigating Ministry of Finance e-invoicing mandates, Peppol decentralized exchange standards, and ERP integration requirements.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "VAT & Compliance",
    date: "2026-10-05",
  },
  "uae-2026-tax-update-latest-fta-guidelines": {
    title: "2026 Tax Update: Latest UAE Federal Tax Authority Guidelines & Strategic Roadmap",
    summary: "The definitive 2026 UAE Corporate Tax and VAT regulatory briefing from the Federal Tax Authority (FTA). Comprehensive coverage of the Small Business Relief (SBR) extension to 2029, Qualifying Free Zone Person (QFZP) de minimis compliance, Cabinet Decision No. 75 penalty mitigation, Voluntary Disclosures (Form 211), and the Phase 1 National E-Invoicing mandate.",
    author: "Glen Dias",
    role: "Managing Director & Certified Tax Advisor",
    tag: "2026 Tax Update",
    date: "2026-10-02",
  },
  "uae-corporate-tax-post-deadline-penalty-waiver-guide-2026": {
    title: "Post-Deadline UAE Corporate Tax Guide: Late Filing, Penalty Relief & Audit Readiness",
    summary: "Crucial advisory for UAE companies following the September 30 filing deadline. How to submit late returns on EmaraTax, apply for FTA penalty reconsiderations, file Voluntary Disclosures (Form 211), and maintain IFRS audit readiness for 2026–2027.",
    author: "Glen Dias",
    role: "Managing Director & Certified Tax Advisor",
    tag: "Corporate Tax Regularization",
    date: "2026-10-01",
  },
  "uae-corporate-tax-guide": {
    title: "Understanding UAE Corporate Tax: A Comprehensive Guide for SMEs",
    summary: "Learn the fundamentals of the new 9% corporate tax regime, including the AED 375,000 threshold, exemptions, and Small Business Relief eligibility.",
    author: "Glen Dias",
    role: "Managing Director & UAE Accounting & Tax Consultant",
    tag: "Corporate Tax",
    date: "2026-07-02",
  },
  "vat-compliance-checklist": {
    title: "Top Tax Advisory & VAT Compliance Checklist for UAE SMEs and Free Zone Companies",
    summary: "Authoritative tax advisory and VAT compliance checklist for UAE SMEs and Free Zones. Actionable guidance on tax invoices, input VAT recoveries, 5% return filing, and eliminating FTA fines.",
    author: "Glen Dias",
    role: "Senior Tax Consultant",
    tag: "VAT Compliance",
    date: "2026-06-18",
  },
  "choosing-uae-jurisdiction": {
    title: "Choosing the Right Business Jurisdiction: Mainland vs. Free Zone",
    summary: "Evaluating corporate tax implications, 0% Qualifying Free Zone Person (QFZP) rules, ownership structures, and commercial flexibility.",
    author: "Glen Dias",
    role: "Managing Director & Certified Tax Advisor",
    tag: "Incorporation",
    date: "2026-05-29",
  },
};

const KNOWN_SERVICES: Record<string, { title: string; desc: string; keywords?: string }> = {
  "accounting-bookkeeping": {
    title: "Accounting Services UAE | Bookkeeping Dubai | Dias UAE",
    desc: "IFRS-compliant accounting services in the UAE. Dedicated senior accountants, monthly P&L reporting, bank reconciliations & software setup. Request a quote!",
    keywords: "accounting services uae, accounting consulting dubai, accounting service in uae, accounting solutions in uae, bookkeeping dubai, chartered accountants dubai, outsourced accounting uae",
  },
  "corporate-tax-advisory": {
    title: "Corporate Tax Filing UAE | Tax Advisory Dubai | Dias UAE",
    desc: "9% UAE Corporate Tax registration, 0% Small Business Relief, EmaraTax filing & AED 10,000 penalty waiver support in Dubai & SHAMS. Fixed monthly packages.",
    keywords: "corporate tax filing uae, tax advisory services in dubai, tax filing services uae, tax planning services in dubai, corporate tax return emaratax, small business relief 0%, fta audit defense",
  },
  "vat-compliance": {
    title: "UAE 5% VAT Compliance, Form 201 & E-Invoicing | DiasUAE",
    desc: "UAE-licensed 5% VAT registration, quarterly Form 201 returns, Dec 31 refund claims & 2027 Peppol E-Invoicing readiness. Fixed plans from AED 6,000/yr.",
    keywords: "uae 5% vat compliance, vat form 201 filing dubai, uae 2027 peppol e-invoicing readiness, dec 31 vat refund claims, fta decision 13 input tax recovery, vat registration threshold aed 375000",
  },
  "auditing-assurance": {
    title: "Auditing Firms in Sharjah & Dubai | Statutory Audit UAE",
    desc: "Approved statutory audit services for Dubai Mainland and Free Zones (DMCC, SHAMS, IFZA, Meydan). IFRS financial verification and corporate tax audit defense.",
    keywords: "auditing firms in sharjah, audit services in dubai, statutory audit uae, free zone approved auditor, dmcc approved auditor",
  },
  "backlog-accounting": {
    title: "Backlog Accounting & Cleanup Dubai | Reconcile Fast | Dias UAE",
    desc: "Fast historical bookkeeping reconstruction, missing invoice reconciliations, and opening balance sheets for overdue Corporate Tax & VAT filings in the UAE.",
    keywords: "backlog accounting dubai, financial record cleanup uae, historical bookkeeping reconstruction, overdue corporate tax filing",
  },
  "transfer-pricing": {
    title: "Transfer Pricing Services UAE | Local & Master File Dubai",
    desc: "Complete transfer pricing documentation, OECD benchmark studies, and EmaraTax TP Disclosure Form filing under FTA Ministerial Decision No. 97 of 2023.",
    keywords: "transfer pricing services uae, transfer pricing local file dubai, related party benchmarking, connected persons remuneration, emaratax tp disclosure",
  },
  "business-incorporation": {
    title: "Business Incorporation Services UAE | Company Setup Dubai & Free Zones | Dias UAE",
    desc: "100% foreign ownership company setup in Dubai Mainland (DET) and top UAE Free Zones (SHAMS, DMCC, IFZA, DTEC) with trade licensing & Day-1 tax setup.",
    keywords: "business incorporation services uae, business incorporation services in uae, company setup dubai, business setup uae, commercial license dubai, professional license uae, free zone company setup, mainland DET incorporation",
  },
  "business-incorporation-services": {
    title: "Business Incorporation Services UAE | Company Setup Dubai & Free Zones | Dias UAE",
    desc: "100% foreign ownership company setup in Dubai Mainland (DET) and top UAE Free Zones (SHAMS, DMCC, IFZA, DTEC) with trade licensing & Day-1 tax setup.",
    keywords: "business incorporation services uae, business incorporation services in uae, company setup dubai, business setup uae, commercial license dubai, professional license uae, free zone company setup, mainland DET incorporation",
  },
  "cfo-advisory": {
    title: "Outsourced CFO & Strategic Financial Advisory UAE | Dias UAE",
    desc: "Strategic CFO advisory, cash flow forecasting, 0% QFZP free zone substantiation, and statutory audit file preparation for expanding UAE corporate groups.",
    keywords: "fractional cfo dubai, outsourced cfo uae, virtual cfo services, strategic financial management dubai, cfo advisory uae",
  },
};

const CRAWLER_USER_AGENTS = [
  /facebookexternalhit/i,
  /facebot/i,
  /whatsapp/i,
  /twitterbot/i,
  /linkedinbot/i,
  /telegrambot/i,
  /slackbot/i,
  /discordbot/i,
  /pinterest/i,
  /skypeuripreview/i,
  /googlebot/i,
  /bingbot/i,
  /applebot/i,
  /baiduspider/i,
  /yandex/i,
  /duckduckbot/i,
  /vkshare/i,
  /redditbot/i,
  /embedly/i,
  /gptbot/i,
  /oai-searchbot/i,
  /chatgpt-user/i,
  /claudebot/i,
  /claude-web/i,
  /perplexitybot/i,
  /google-extended/i,
  /meta-externalagent/i,
];

/**
 * Checks if incoming request is from a search engine or social media preview crawler
 */
export function isSocialOrSearchCrawler(userAgent: string = ""): boolean {
  if (!userAgent) return false;
  return CRAWLER_USER_AGENTS.some((pattern) => pattern.test(userAgent));
}

/**
 * Resolves metadata parameters for a given request path / query
 */
export function resolveMetaForRequest(reqUrl: string, host: string = "diasuae.ae"): MetaOverride {
  const safeHost = host && !host.includes("localhost") && !host.includes("127.0.0.1") ? host : "diasuae.ae";
  const urlObj = new URL(reqUrl, `https://${safeHost}`);
  const rawPathname = urlObj.pathname.toLowerCase();
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, "") : rawPathname;
  const searchParams = urlObj.searchParams;
  const isArabic = searchParams.get("lang") === "ar";
  // Enforce strict non-www canonical domain (https://diasuae.ae) across every page
  const baseUrl = "https://diasuae.ae";

  // 1. Direct Blog post match (/blog/:id, /blogs/:id, or ?blog=:id)
  let blogId = "";
  if (pathname.startsWith("/blog/")) {
    blogId = pathname.replace("/blog/", "").replace(/\.(html|php|aspx)$/, "").trim();
  } else if (pathname.startsWith("/blogs/")) {
    blogId = pathname.replace("/blogs/", "").replace(/\.(html|php|aspx)$/, "").trim();
  } else if (searchParams.has("blog")) {
    blogId = searchParams.get("blog") || "";
  }

  if (blogId) {
    let blog: {
      title: string;
      summary: string;
      author: string;
      role: string;
      tag: string;
      date: string;
      modifiedDate?: string;
      image?: string;
    } | undefined = KNOWN_BLOGS[blogId] ? { ...KNOWN_BLOGS[blogId] } : undefined;
    let dynamicSchema: string | undefined = undefined;

    // 1a. Check synced live Blogger posts first for featured image & latest metadata
    const syncedMatch = getSyncedBloggerPosts().find(
      (p) => (p.slug || p.id || "").toLowerCase() === blogId
    );
    if (syncedMatch) {
      const syncedImg =
        typeof syncedMatch.image === "string" &&
        syncedMatch.image.trim() &&
        !syncedMatch.image.includes("/api/og") &&
        !syncedMatch.image.toLowerCase().endsWith(".svg")
          ? syncedMatch.image.trim()
          : undefined;
      if (!blog) {
        blog = {
          title: syncedMatch.title || blogId,
          summary: syncedMatch.excerpt || syncedMatch.title || "",
          author: "Glen Dias",
          role: "Managing Director & UAE Accounting & Tax Consultant",
          tag: Array.isArray(syncedMatch.labels) && syncedMatch.labels[0] ? syncedMatch.labels[0] : "Corporate Tax",
          date: syncedMatch.published || "2026-11-01",
          modifiedDate: syncedMatch.updated || syncedMatch.published || "2026-11-01",
          image: syncedImg,
        };
      } else if (syncedImg && !blog.image) {
        blog.image = syncedImg;
      }
    }

    if (!blog) {
      const staticMatch =
        blogsData.find((b) => b.id.toLowerCase() === blogId) ||
        draftPlaceholderPosts.find((b) => b.id.toLowerCase() === blogId);
      if (staticMatch) {
        blog = {
          title: staticMatch.title,
          summary: staticMatch.summary,
          author: staticMatch.author?.name || "Glen Dias",
          role: staticMatch.author?.role || "Managing Director & UAE Accounting & Tax Consultant",
          tag: staticMatch.tag || "Corporate Tax",
          date: staticMatch.publishedIso || staticMatch.date || "2026-11-01",
        };
      }
    }

    if (!blog) {
      try {
        const dbFile = path.join(process.cwd(), "db_fallback.json");
        if (fs.existsSync(dbFile)) {
          const dbData = JSON.parse(fs.readFileSync(dbFile, "utf-8"));
          if (Array.isArray(dbData.blogs)) {
            const found = dbData.blogs.find((b: any) => b.id === blogId);
            if (found) {
              blog = {
                title: found.title,
                summary: found.summary,
                author: found.author?.name || "Glen Dias",
                role: found.author?.role || "Managing Director & UAE Accounting & Tax Consultant",
                tag: found.tag || "Corporate Tax",
                date: found.date,
              };
              dynamicSchema = found.schemaMarkup;
            }
          }
        }
      } catch {
        // silent fallback
      }
    }

    if (blog) {
      const ogImg = blog.image
        ? blog.image.startsWith("http")
          ? blog.image
          : `${baseUrl}${blog.image.startsWith("/") ? "" : "/"}${blog.image}`
        : resolveTopicBlogOgImage(blogId, blog.title, blog.tag);
      const canonicalPostUrl = `${baseUrl}/blog/${blogId}`;
      const publishedIso = blog.date.includes("T") ? blog.date : `${blog.date}T09:00:00+04:00`;
      const modifiedIso = blog.modifiedDate
        ? blog.modifiedDate.includes("T")
          ? blog.modifiedDate
          : `${blog.modifiedDate}T09:00:00+04:00`
        : publishedIso;
      const normalizedBlogSchema = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            "@id": `${canonicalPostUrl}#blogposting`,
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": canonicalPostUrl,
            },
            headline: blog.title,
            description: blog.summary,
            image: ogImg,
            datePublished: publishedIso,
            dateModified: modifiedIso,
            author: {
              "@type": "Person",
              name: blog.author || "Glen Dias",
              jobTitle: blog.role || "Managing Director & UAE Accounting & Tax Consultant",
              worksFor: { "@id": `${baseUrl}/#organization` },
            },
            publisher: { "@id": `${baseUrl}/#organization` },
            inLanguage: "en-AE",
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${canonicalPostUrl}#breadcrumb`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
              { "@type": "ListItem", position: 2, name: "Insights", item: `${baseUrl}/blog` },
              { "@type": "ListItem", position: 3, name: blog.title, item: canonicalPostUrl },
            ],
          },
        ],
      });

      return {
        title: /\|\s*dias/i.test(blog.title) ? blog.title : `${blog.title} | DiasUAE`,
        description: blog.summary,
        keywords: `UAE tax guide, ${blog.tag}, corporate tax Dubai, FTA compliance, ${blog.title.toLowerCase()}`,
        url: canonicalPostUrl,
        ogImage: ogImg,
        ogImageAlt: blog.title,
        ogType: "article",
        author: blog.author,
        publishedTime: publishedIso,
        modifiedTime: modifiedIso,
        section: blog.tag,
        isArabic,
        schemaMarkup: dynamicSchema || normalizedBlogSchema,
        h1: blog.title,
      };
    }
  }

  // 2. Direct Service match (/services/:id or ?service=:id)
  let serviceId = "";
  if (pathname.startsWith("/services/")) {
    serviceId = pathname.replace("/services/", "").replace(/\.(html|php|aspx)$/, "").trim();
  } else if (searchParams.has("service")) {
    serviceId = searchParams.get("service") || "";
  }

  if (serviceId && KNOWN_SERVICES[serviceId]) {
    const canonicalServiceId =
      serviceId === "business-incorporation-services" ? "business-incorporation" : serviceId;
    const s = KNOWN_SERVICES[canonicalServiceId] || KNOWN_SERVICES[serviceId];
    let serviceFaqSchema: string | undefined;

    if (canonicalServiceId === "vat-compliance") {
      const vatUrl = `${baseUrl}/services/vat-compliance`;
      serviceFaqSchema = JSON.stringify(
        buildFAQPageSchema(ALL_VAT_COMPLIANCE_SCHEMA_FAQS, `${vatUrl}#faqs`, {
          url: vatUrl,
          name: "Questions About VAT Registration and Returns",
          description: s.desc,
        })
      );
    } else if (canonicalServiceId === "corporate-tax-advisory") {
      const ctUrl = `${baseUrl}/services/corporate-tax-advisory`;
      serviceFaqSchema = JSON.stringify(
        buildFAQPageSchema(ALL_CORPORATE_TAX_SCHEMA_FAQS, `${ctUrl}#faqs`, {
          url: ctUrl,
          name: "Questions About Corporate Tax Advisory",
          description: s.desc,
        })
      );
    }

    return {
      title: s.title,
      description: s.desc,
      keywords: s.keywords || `${s.title.toLowerCase()}, accounting Dubai, corporate tax UAE, UAE Accounting & Tax Consultant`,
      url: `${baseUrl}/services/${canonicalServiceId}`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      ...(serviceFaqSchema ? { schemaMarkup: serviceFaqSchema } : {}),
    };
  }

  // 3. UAE Tax Planner & Calculator routes
  if (
    pathname === "/uae-tax-planner" ||
    pathname === "/tax-planner" ||
    pathname === "/tax-calculator" ||
    pathname === "/calculator" ||
    pathname === "/corporate-tax-calculator" ||
    pathname === "/tax-savings" ||
    pathname === "/tax-savings-assessment" ||
    searchParams.get("section") === "calculator"
  ) {
    const plannerWebAppSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          "@id": `${baseUrl}/uae-tax-planner#webapp`,
          name: "2026 UAE Corporate Tax & 5% VAT Calculator",
          applicationCategory: "FinanceApplication",
          operatingSystem: "All",
          browserRequirements: "Requires JavaScript",
          url: `${baseUrl}/uae-tax-planner`,
          description:
            "Free interactive 2026 UAE Corporate Tax Calculator (Mainland 9%, 0% Small Business Relief up to AED 3M, Free Zone 0% QFZP De Minimis) and 5% UAE VAT Input Recovery Calculator.",
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "AED",
          },
          featureList: [
            "9% UAE Corporate Tax calculation with AED 375,000 0% profit band",
            "AED 3,000,000 Small Business Relief (0% SBR) eligibility assessment",
            "0% Qualifying Free Zone Person (QFZP) De Minimis compliance check",
            "5% UAE VAT extraction, blocked input screening, and Form 201 recovery estimate",
          ],
          provider: { "@id": `${baseUrl}/#organization` },
          inLanguage: "en-AE",
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${baseUrl}/uae-tax-planner#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
            { "@type": "ListItem", position: 2, name: "2026 UAE Corporate Tax Calculator", item: `${baseUrl}/uae-tax-planner` },
          ],
        },
      ],
    });
    return {
      title: "UAE Tax Calculator 2027: 9% Corporate Tax & 0% SBR Free",
      description: "Free interactive UAE Tax 2027 calculator. Instantly test 9% Corporate Tax above AED 375k, 0% Small Business Relief (to 2029) & Free Zone QFZP in 30 seconds.",
      keywords: "UAE Corporate Tax Calculator 2027, 5% UAE VAT Calculator, Free Zone QFZP Calculator, Small Business Relief AED 3M, UAE VAT Input Recovery Tool, Dias Accounting",
      url: `${baseUrl}/uae-tax-planner`,
      ogImage: OG_IMAGES.calculator,
      ogType: "website",
      isArabic,
      schemaMarkup: plannerWebAppSchema,
      h1: "Free UAE Tax 2027 Calculator — 9% Corporate Tax, 0% SBR & Free Zone QFZP",
    };
  }

  if (pathname === "/uae-vat-calculator" || pathname === "/vat-calculator" || pathname === "/vat-planner") {
    return {
      title: "UAE 5% VAT Calculator (Inclusive & Exclusive AED) | DiasUAE",
      description: "Instant UAE 5% VAT calculator for Form 201 invoices, reverse charge & net/gross AED conversions by DiasUAE. Check AED 375,000 VAT thresholds.",
      keywords: "UAE VAT calculator, 5% VAT planner Dubai, FTA Form 201 calculator, VAT registration threshold UAE AED 375k",
      url: `${baseUrl}/uae-vat-calculator`,
      ogImage: OG_IMAGES.calculator,
      ogType: "website",
      isArabic,
    };
  }

  if (pathname === "/fta-deadlines" || pathname === "/tax-deadlines" || pathname === "/deadline-calculator") {
    return {
      title: "UAE FTA Tax Deadlines 2026–2027 (CT, VAT & TRC) | DiasUAE",
      description:
        "Complete 2026–2027 UAE FTA calendar: 9-month Corporate Tax filing, Form 201 VAT dates, 31 Dec 2026 VAT refund cut-off & AED 10,000 penalty avoidance.",
      keywords:
        "UAE FTA tax deadlines 2026 2027, Dec 31 UAE VAT refund cutoff, Mar 31 UAE E-Invoicing ASP deadline, freelancer corporate tax registration 1M, AED 10000 waiver 7 months, Sep 30 corporate tax filing UAE",
      url: `${baseUrl}/fta-deadlines`,
      ogImage: OG_IMAGES.calculator,
      ogType: "website",
      isArabic,
      h1: "UAE FTA Tax Deadlines 2026–2027: Complete Calendar",
    };
  }

  // 4. Pricing route
  if (pathname === "/pricing" || searchParams.get("section") === "pricing") {
    const pricingFaqSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${baseUrl}/pricing#faqs`,
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How much do accounting and tax services cost for a small business in Dubai & UAE in 2026?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "In 2026, fixed-fee monthly IFRS bookkeeping with unlimited transactions, 5% UAE VAT Form 201 returns, and EmaraTax Corporate Tax filings start at AED 4,000/year (Business Starter), AED 6,000/year (Corporate Growth), and AED 10,000/year (Enterprise & CFO), all + 5% VAT, managed by SHAMS-Licensed UAE Accounting & Tax Consultants with zero surprise hourly billing."
          }
        },
        {
          "@type": "Question",
          "name": "What is included in Dias Accounting's AED 4,000/year package?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Dias Accounting's AED 4,000/year (+ 5% VAT) Business Starter package includes monthly IFRS double-entry bookkeeping, unlimited bank and corporate card reconciliations, monthly Profit & Loss and Balance Sheet statements, 0% Small Business Relief (SBR) election for revenue up to AED 3,000,000, and annual Corporate Tax return filing on EmaraTax."
          }
        },
        {
          "@type": "Question",
          "name": "What is included in Dias Accounting's fixed-fee accounting packages in Dubai?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Our fixed-fee annual plans (AED 4,000/year, AED 6,000/year, and AED 10,000/year, all + 5% VAT) include unlimited transactions, dedicated senior accounting support, cloud software setup (Zoho Books, QuickBooks, Xero), monthly bank and card reconciliations, IFRS Profit & Loss and Balance Sheet statements, quarterly VAT 201 return filings on applicable tiers, and annual Corporate Tax return preparation on EmaraTax. There are zero per-entry surcharges or surprise invoices."
          }
        },
        {
          "@type": "Question",
          "name": "How much does corporate tax filing cost for UAE Mainland and Free Zone companies?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "For businesses maintaining clean monthly books with Dias Accounting, annual Corporate Tax return filing is bundled into our retainers. For standalone filings without monthly bookkeeping, our MicroBiz SBR filing is a flat AED 500 (+ 5% VAT), and our QFZP 0% Free Zone Review is AED 1,499 (+ 5% VAT)."
          }
        },
        {
          "@type": "Question",
          "name": "Are Corporate Tax returns (9%) and VAT 201 filings included in the fixed-fee retainer?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Our Corporate Growth (AED 6,000/year + 5% VAT) and Enterprise & CFO (AED 10,000/year + 5% VAT) plans include full quarterly VAT 201 return submissions and annual Corporate Tax return filing on the FTA EmaraTax portal with unlimited transactions. Business Starter (AED 4,000/year + 5% VAT) covers ongoing IFRS bookkeeping, unlimited reconciliations, and annual Corporate Tax filing with 0% SBR election."
          }
        },
        {
          "@type": "Question",
          "name": "What are the penalties if my UAE company delays historical backlog bookkeeping?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Under Cabinet Decision No. 75 of 2023, failing to register for Corporate Tax on time incurs an automatic AED 10,000 fine, and failing to maintain proper accounting records triggers penalties starting at AED 10,000. Our Backlog Catch-Up packages (from AED 2,500/year + 5% VAT) reconstruct missing ledgers within 5 to 7 business days."
          }
        },
        {
          "@type": "Question",
          "name": "Can DIFC, DTEC, and Free Zone companies use these fixed-fee packages?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Our Enterprise & CFO tier (AED 10,000/year + 5% VAT) and QFZP 0% Free Zone Review (AED 1,499 + 5% VAT) are built for Free Zone, DIFC, and DTEC entities requiring annual IFRS audited financial statements, 0% QFZP De Minimis monitoring, and Transfer Pricing compliance."
          }
        }
      ]
    });
    return {
      title: "UAE Accounting Packages: AED 4,000/yr Unlimited | DiasUAE",
      description: "Fixed-fee UAE accounting, 5% VAT & Corporate Tax retainers with unlimited transactions (AED 4k–10k/yr + VAT). Compare all 3 plans & get an instant quote.",
      keywords: "Corporate Tax, accounting packages dubai, unlimited transactions accounting uae, fixed fee bookkeeping uae, corporate tax return fee, corporate tax consultants in difc, accounting solutions in uae",
      url: `${baseUrl}/pricing`,
      ogImage: OG_IMAGES.pricing,
      ogType: "website",
      isArabic,
      schemaMarkup: pricingFaqSchema,
      h1: "Fixed-Fee UAE Accounting & Tax Packages — With Unlimited Transactions",
    };
  }

  // 5. Dedicated SEO Service Landing Pages & Consolidated Aliases
  if (pathname === "/tax-services-dubai" || pathname === "/tax-services-dubai.html") {
    return {
      title: "Corporate Tax Filing UAE | Tax Advisory Dubai | Dias UAE",
      description: "Certified Corporate Tax filing services in UAE. 9% return submission on EmaraTax, Small Business Relief (AED 3M) & 0% Free Zone advisory.",
      keywords: "tax services in dubai, corporate tax consultancy dubai, vat compliance dubai, corporate tax consultants in difc, UAE Accounting & Tax Consultant dubai",
      url: `${baseUrl}/services/corporate-tax-advisory`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  if (pathname === "/accounting-services-uae" || pathname === "/accounting-services-uae.html") {
    return {
      title: "Accounting Services UAE | Bookkeeping Dubai | Dias UAE",
      description: "IFRS-compliant accounting services in the UAE. Dedicated senior accountants, monthly P&L reporting, bank reconciliations & cloud software setup.",
      keywords: "accounting services uae, bookkeeping dubai, chartered accountants dubai, outsourced accounting uae, ifrs financial statements dubai",
      url: `${baseUrl}/services/accounting-bookkeeping`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  if (
    pathname === "/tax-planning-difc" ||
    pathname === "/tax-planning-difc.html" ||
    pathname === "/difc-dtec-accounting" ||
    pathname === "/dtec-accounting" ||
    pathname === "/accounting-services-in-dtec"
  ) {
    const difcTitle = "DIFC Accounting & Tax Consultants: 0% QFZP Audit | DiasUAE";
    const difcDesc =
      "Protect your 0% DIFC Corporate Tax rate. Check 5% de minimis limits, substance & mandatory IFRS audit rules with a 3x Clutch 2026 UAE Leader. Free review.";
    const difcSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          "@id": `${baseUrl}/tax-planning-difc#service`,
          name: "DIFC Corporate Tax Consultants: Protect Your 0% QFZP Status in 2026–2027",
          url: `${baseUrl}/tax-planning-difc`,
          description: difcDesc,
          provider: { "@id": `${baseUrl}/#organization` },
          areaServed: ["DIFC", "DTEC", "Dubai", "Sharjah", "United Arab Emirates"],
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${baseUrl}/tax-planning-difc#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
            { "@type": "ListItem", position: 2, name: "Services", item: `${baseUrl}/services` },
            {
              "@type": "ListItem",
              position: 3,
              name: "DIFC & DTEC Tax Planning",
              item: `${baseUrl}/tax-planning-difc`,
            },
          ],
        },
        buildFAQPageSchema(DIFC_DTEC_FAQS, `${baseUrl}/tax-planning-difc#faqs`, {
          url: `${baseUrl}/tax-planning-difc`,
          name: "DIFC & DTEC Tax Compliance FAQs",
          description: difcDesc,
        }),
      ],
    });
    return {
      title: difcTitle,
      description: difcDesc,
      keywords: "Accounting Services DIFC, DIFC Corporate Tax Planning, 0% Qualifying Free Zone Person (QFZP) Compliance, 5% De Minimis Tracking, DIFC Dividend Audits",
      url: `${baseUrl}/tax-planning-difc`,
      ogImage: OG_IMAGES.difc,
      ogType: "website",
      isArabic,
      schemaMarkup: difcSchema,
      h1: "DIFC Corporate Tax Consultants: Protect Your 0% QFZP Status in 2026–2027",
    };
  }

  if (pathname === "/dubai-free-zone-accounting-corporate-tax") {
    const fzTitle = "Dubai Free Zone Accounting & Corporate Tax Firm | DiasUAE";
    const fzDesc =
      "Fixed-fee bookkeeping, 0% QFZP Corporate Tax, 5% VAT & audit prep for DMCC, IFZA, DIFC, Meydan, DTEC & JAFZA companies from AED 4,000/yr + VAT (unlimited transactions).";
    const fzUrl = `${baseUrl}/dubai-free-zone-accounting-corporate-tax`;
    const fzSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "AccountingService",
          "@id": `${fzUrl}#accounting-service`,
          name: "Dias Accounting and Tax Consulting LLC (DiasUAE) — Dubai Free Zone Accounting & Corporate Tax",
          legalName: "Dias Accounting and Tax Consulting LLC",
          identifier: "SHAMS Licence 2646813.01",
          url: fzUrl,
          description: fzDesc,
          telephone: "+971529226958",
          founder: { "@type": "Person", name: "Glen Dias" },
          areaServed: [
            "DMCC",
            "IFZA",
            "DIFC",
            "Meydan Free Zone",
            "DTEC",
            "JAFZA",
            "DAFZA",
            "SHAMS",
            "SAIF Zone",
            "ADGM",
            "RAKEZ",
            "Dubai",
            "United Arab Emirates",
          ],
          award: [
            "Middle East Prestige Awards 2026/27 — New International Financial Consultancy of the Year",
            "Clutch 2026 UAE Leader — Top Accounting Company",
            "Clutch 2026 UAE Leader — Top International Tax Law Firm",
            "Clutch 2026 UAE Leader — Top Business Consulting & Financial Advisory",
          ],
          provider: { "@id": `${baseUrl}/#organization` },
        },
        {
          "@type": "Service",
          "@id": `${fzUrl}#service`,
          name: "Dubai Free Zone Accounting, Bookkeeping & 0% QFZP Corporate Tax",
          description: fzDesc,
          serviceType: "Free Zone Accounting, Bookkeeping & Corporate Tax Advisory",
          url: fzUrl,
          provider: { "@id": `${baseUrl}/#organization` },
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${fzUrl}#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
            { "@type": "ListItem", position: 2, name: "Services", item: `${baseUrl}/services` },
            {
              "@type": "ListItem",
              position: 3,
              name: "Dubai Free Zone Accounting & Corporate Tax",
              item: fzUrl,
            },
          ],
        },
        buildFAQPageSchema(DUBAI_FREE_ZONE_FAQS, `${fzUrl}#faqs`, {
          url: fzUrl,
          name: "Dubai Free Zone Accounting, Bookkeeping & 0% QFZP Tax FAQs",
          description: fzDesc,
        }),
      ],
    });
    return {
      title: fzTitle,
      description: fzDesc,
      keywords:
        "Dubai free zone accounting firm, free zone bookkeeping and corporate tax Dubai, 0% QFZP accounting packages UAE, DMCC accounting, IFZA bookkeeping, DIFC tax consultant, Meydan DTEC JAFZA DAFZA corporate tax",
      url: fzUrl,
      ogImage: OG_IMAGES.difc,
      ogType: "website",
      isArabic,
      schemaMarkup: fzSchema,
      h1: "Dubai Free Zone Accounting, Bookkeeping & 0% Corporate Tax",
    };
  }

  if (pathname === "/corporate-tax-sharjah-shams") {
    const sharjahTitle = "Corporate Tax Consultant Sharjah & SHAMS (2027) | DiasUAE";
    const sharjahDesc =
      "SHAMS-licensed tax & accounting firm in Sharjah (Licence 2646813.01). Check 0% SBR vs. 0% QFZP, SAIF/Hamriyah AUP rules & fixed fees from AED 4,000/yr.";
    const sharjahSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "AccountingService",
          "@id": `${baseUrl}/corporate-tax-sharjah-shams#accounting-service`,
          name: "Dias Accounting and Tax Consulting LLC (DiasUAE) — Sharjah & SHAMS Corporate Tax & Accounting",
          legalName: "Dias Accounting and Tax Consulting LLC",
          identifier: "SHAMS Licence 2646813.01",
          url: `${baseUrl}/corporate-tax-sharjah-shams`,
          description: sharjahDesc,
          telephone: "+971529226958",
          founder: { "@type": "Person", name: "Glen Dias" },
          areaServed: [
            "Sharjah",
            "Sharjah Media City (SHAMS)",
            "SAIF Zone",
            "Hamriyah Free Zone",
            "SRTIP",
            "Dubai",
            "United Arab Emirates",
          ],
          award: [
            "Middle East Prestige Awards 2026/27 — New International Financial Consultancy of the Year",
            "Clutch 2026 UAE Leader — Top Accounting Company",
            "Clutch 2026 UAE Leader — Top International Tax Law Firm",
            "Clutch 2026 UAE Leader — Top Business Consulting & Financial Advisory",
          ],
          provider: { "@id": `${baseUrl}/#organization` },
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${baseUrl}/corporate-tax-sharjah-shams#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
            { "@type": "ListItem", position: 2, name: "Services", item: `${baseUrl}/services` },
            {
              "@type": "ListItem",
              position: 3,
              name: "Sharjah & SHAMS Corporate Tax & Accounting",
              item: `${baseUrl}/corporate-tax-sharjah-shams`,
            },
          ],
        },
        buildFAQPageSchema(SHARJAH_SHAMS_FAQS, `${baseUrl}/corporate-tax-sharjah-shams#faqs`, {
          url: `${baseUrl}/corporate-tax-sharjah-shams`,
          name: "Sharjah & SHAMS Corporate Tax & Accounting FAQs",
          description: sharjahDesc,
        }),
      ],
    });
    return {
      title: sharjahTitle,
      description: sharjahDesc,
      keywords:
        "Corporate Tax Sharjah, SHAMS Accounting Firm, Sharjah Media City Tax Consultant, SAIF Zone Corporate Tax, Hamriyah Free Zone ISRS 4400 AUP, SRTIP Accounting Services",
      url: `${baseUrl}/corporate-tax-sharjah-shams`,
      ogImage: OG_IMAGES.sharjah,
      ogType: "website",
      isArabic,
      schemaMarkup: sharjahSchema,
      h1: "Corporate Tax & Accounting Consultants in Sharjah & SHAMS",
    };
  }

  if (pathname === "/corporate-tax-consulting-dubai" || pathname === "/corporate-tax-consulting-dubai.html") {
    return {
      title: "Corporate Tax Filing UAE | Tax Advisory Dubai | Dias UAE",
      description: "Navigate the UAE 9% corporate tax regime with confidence. From EmaraTax registration to QFZP assessments and return filing, ensure FTA compliance.",
      keywords: "corporate tax consulting dubai, corporate tax uae, qfzp assessment 0% tax, uae corporate tax registration, emaratax corporate tax filing",
      url: `${baseUrl}/services/corporate-tax-advisory`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  if (pathname === "/small-business-tax-relief") {
    return {
      title: "UAE Small Business Relief (0% Tax to 2029) | DiasUAE",
      description: "Check eligibility for 0% UAE Corporate Tax under Small Business Relief (AED 3M revenue cap extended to 2029). Fixed-fee filing & IFRS books by DiasUAE.",
      keywords: "small business tax relief dubai, UAE small business relief, SBR AED 3M revenue, 0% corporate tax dubai, EmaraTax SBR registration",
      url: `${baseUrl}/small-business-tax-relief`,
      ogImage: OG_IMAGES.calculator,
      ogType: "website",
      isArabic,
    };
  }

  if (
    pathname === "/dividends-audit" ||
    pathname === "/dividends-audit-dubai" ||
    pathname === "/dividends-audit-uae"
  ) {
    const dividendsUrl = `${baseUrl}/dividends-audit`;
    const dividendsDesc =
      "Need a statutory dividends audit in Dubai, DIFC or UAE Free Zones? Verify distributable profits in 5 days. Interactive checklist, English & Russian support.";
    const dividendsFaqSchema = JSON.stringify(
      buildFAQPageSchema(ALL_DIVIDEND_SCHEMA_FAQS, `${dividendsUrl}#faqs`, {
        url: dividendsUrl,
        name: "UAE Dividend Distribution FAQs",
        description: dividendsDesc,
      })
    );
    return {
      title: "Dividends Audit Dubai & UAE: 5-Day Turnaround | DiasUAE",
      description: dividendsDesc,
      keywords: "dividends audit dubai, interim and final dividends audit, DIFC statutory dividends audit, UAE mainland dividends audit, dividend distribution certification",
      url: `${baseUrl}/dividends-audit`,
      ogImage: OG_IMAGES.dividends,
      ogType: "website",
      isArabic,
      schemaMarkup: dividendsFaqSchema,
      h1: "5-Day Statutory Dividends Audit in Dubai, DIFC & UAE Free Zones",
    };
  }

  if (
    pathname === "/services/business-incorporation-services" ||
    pathname === "/services/business-incorporation" ||
    pathname === "/business-incorporation-services" ||
    pathname === "/business-incorporation"
  ) {
    return {
      title: "UAE Business Incorporation & Company Setup | Dias UAE",
      description: "100% foreign ownership company setup in Dubai Mainland (DET) and top UAE Free Zones (SHAMS, DMCC, IFZA, DTEC) with trade licensing & Day-1 tax setup.",
      keywords: "business incorporation services uae, company setup dubai, free zone company setup, mainland DET incorporation",
      url: `${baseUrl}/services/business-incorporation`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  if (pathname === "/services") {
    return {
      title: "UAE Accounting, Corporate Tax & DIFC Services | DiasUAE",
      description: "Fixed-fee UAE accounting, 9% Corporate Tax, 5% VAT, DIFC 0% QFZP & 5-day dividend audits. Unlimited transactions from AED 4,000/yr (+5% VAT). WhatsApp Glen.",
      keywords: "Corporate Tax, Tax Services in Dubai, DIFC Tax Compliance, tax consulting services in uae, vat returns dubai, ifrs bookkeeping uae, dividend audit dubai",
      url: `${baseUrl}/services`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      h1: "UAE Accounting, Corporate Tax & DIFC Services",
    };
  }

  if (pathname === "/company-setup") {
    return {
      title: "UAE Company Setup & Day-1 Tax Registration | Dias UAE",
      description: "Launch your SHAMS Free Zone or Dubai Mainland LLC with full EmaraTax Corporate Tax & 5% VAT registration. Fixed-fee monthly accounting from AED 4,000/year.",
      keywords: "UAE Company Setup, company setup dubai, free zone license uae, shams incorporation, dmcc company formation, ifza visa setup",
      url: `${baseUrl}/company-setup`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      h1: "UAE Mainland & Free Zone Company Formation & Tax Registration",
    };
  }

  if (pathname === "/why-choose-us") {
    return {
      title: "Why Choose Dias Accounting | UAE-Licensed Accounting & Tax Consultancy Dubai & UAE",
      description: "Discover why UAE founders choose Dias Accounting: UAE-Licensed Tax Consultants, fixed-fee IFRS accounting, EmaraTax compliance, and direct senior advisory.",
      keywords: "why dias accounting, SHAMS-Licensed UAE Accounting & Tax Consultancy, certified Glen Dias, Founder, DiasUAE, corporate tax advisory firm dubai",
      url: `${baseUrl}/why-choose-us`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  if (pathname === "/about") {
    return {
      title: "About DiasUAE | SHAMS-Licensed Tax & Accounting Consultancy",
      description: "Dias Accounting and Tax Consulting LLC (SHAMS Licence 2646813.01), 3x Clutch 2026 UAE Leader led by Founder Glen Dias. Fixed-fee IFRS, VAT & Corporate Tax.",
      keywords: "Glen Dias tax advisor, Dias Accounting LLC, certified tax consultant Dubai, tax consulting services in uae",
      url: `${baseUrl}/about`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  if (pathname === "/blog" || pathname === "/blogs" || pathname === "/insights") {
    const blogsTitle = "UAE Corporate Tax & VAT Insights 2026 | Dias Accounting";
    const blogsDesc =
      "FTA regulatory updates, 9% UAE Corporate Tax guides, 5% VAT Form 201 checklists, and IFRS accounting insights by UAE-licensed advisors at Dias.";
    const blogsSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${baseUrl}/blog#collection`,
          url: `${baseUrl}/blog`,
          name: blogsTitle,
          description: blogsDesc,
          isPartOf: { "@id": `${baseUrl}/#website` },
          publisher: { "@id": `${baseUrl}/#organization` },
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${baseUrl}/blog#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
            { "@type": "ListItem", position: 2, name: "Insights", item: `${baseUrl}/blog` },
          ],
        },
      ],
    });
    return {
      title: blogsTitle,
      description: blogsDesc,
      keywords: "UAE Corporate Tax Insights 2026, FTA Updates 2026, 9% Corporate Tax Guides, 5% VAT Audit Checklists, IFRS Accounting Insights Dubai",
      url: `${baseUrl}/blog`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      schemaMarkup: blogsSchema,
      h1: "UAE Tax & Accounting Insights",
    };
  }

  if (pathname === "/testimonials" || pathname === "/reviews") {
    return {
      title: "Verified Client Reviews & 3x Clutch 2026 Awards | DiasUAE",
      description: "Read verified Google reviews (4.2★) and 3x Clutch 2026 UAE Leader recognitions for DiasUAE — UAE-Licensed accounting and tax consultants in Dubai & Sharjah.",
      keywords: "dias accounting reviews, diasuae google reviews, 3x clutch 2026 uae leader, UAE Accounting & Tax Consultant testimonials dubai sharjah",
      url: `${baseUrl}/testimonials`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      h1: "Verified Client Reviews & 2026 Industry Recognition",
    };
  }

  if (pathname === "/faqs" || pathname === "/faq") {
    const faqsBreadcrumbSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${baseUrl}/faqs#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
        { "@type": "ListItem", position: 2, name: "FAQs", item: `${baseUrl}/faqs` },
      ],
    });
    return {
      title: "UAE Corporate Tax, VAT & Accounting FAQs | Dias UAE",
      description: "Clear answers to top UAE tax questions: 9% Corporate Tax, AED 3M Small Business Relief, 0% QFZP Free Zone rules, VAT 201 filing, and fixed-fee pricing.",
      keywords: "uae tax faqs, corporate tax questions dubai, small business relief faq, vat compliance answers",
      url: `${baseUrl}/faqs`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      schemaMarkup: faqsBreadcrumbSchema,
      h1: "UAE Corporate Tax, VAT & Bookkeeping FAQs",
    };
  }

  if (pathname === "/partners") {
    const partnersBreadcrumbSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${baseUrl}/partners#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "UAE Business Ecosystem & Partners",
          item: `${baseUrl}/partners`,
        },
      ],
    });
    return {
      title: "UAE Business Setup Partners & Free Tax Calculator Widget | Dias Accounting",
      description:
        "Partner with DiasUAE across Dubai, DIFC, DTEC & SHAMS for company setup, PRO referrals, and our free embeddable 2026 UAE Corporate Tax & VAT Calculator.",
      keywords:
        "UAE company formation partners, Dubai business setup partners, embed UAE corporate tax calculator, PRO agency accounting partner UAE, DIFC DTEC SHAMS tax partner",
      url: `${baseUrl}/partners`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      schemaMarkup: partnersBreadcrumbSchema,
      h1: "UAE Business Setup Partners & Free Tax Calculator Widget",
    };
  }

  if (pathname === "/contact" || pathname === "/book-consultation") {
    return {
      title: "Contact Dias Accounting | Book Free UAE Tax Consultation",
      description: "Schedule a free consultation with Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant). SHAMS & Dubai advisory desk for UAE Corporate Tax, 5% VAT, and IFRS bookkeeping.",
      keywords: "contact tax consultant dubai, book tax consultation uae, UAE Accounting & Tax Consultant phone number, dias accounting office",
      url: `${baseUrl}/contact`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  if (pathname === "/privacy-policy" || pathname === "/privacy") {
    return {
      title: "Privacy Policy & UAE PDPL Compliance | Dias Accounting",
      description: "Privacy Policy and UAE Federal Decree-Law No. 45 Personal Data Protection (PDPL) commitments for Dias Accounting & Tax Consulting LLC in Sharjah & Dubai.",
      keywords: "Dias Accounting privacy policy, UAE PDPL compliance, client confidentiality tax advisory",
      url: `${baseUrl}/privacy-policy`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
      robots: "noindex, follow",
    };
  }

  if (pathname === "/terms" || pathname === "/terms-of-service" || pathname === "/terms-and-conditions") {
    return {
      title: "Terms of Service & Engagement | Dias Accounting UAE",
      description: "Standard Terms of Service, professional engagement scope, confidentiality, and UAE tax compliance policies for Dias Accounting & Tax Consulting LLC.",
      keywords: "Dias Accounting terms of service, UAE tax engagement terms, UAE-Licensed Accounting & Tax Consultancy compliance",
      url: `${baseUrl}/terms`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      isArabic,
    };
  }

  // 6. Default Fallback (Optimized for Homepage)
  return {
    title: isArabic
      ? "استشارات ضريبة الشركات والمحاسبة في دبي | دياس للمحاسبة الإمارات"
      : "UAE Accounting & Tax Consultancy | Fixed-Fee IFRS | DiasUAE",
    description: isArabic
      ? "شركة محاسبة واستشارات ضريبية مرخصة في الإمارات (شمس 2646813.01). باقات محاسبة وفق معايير IFRS بمعاملات غير محدودة تبدأ من 4,000 درهم/سنوياً + 5% ضريبة القيمة المضافة."
      : "SHAMS-licensed UAE accounting & tax consultancy (3x Clutch 2026 Leader). Fixed-fee IFRS bookkeeping with unlimited transactions from AED 4,000/yr + 5% VAT.",
    keywords: isArabic
      ? "ضريبة الشركات, خدمات المحاسبة والضرائب في دبي, شركات الضرائب في الإمارات, تسجيل ضريبة القيمة المضافة"
      : "UAE Corporate Tax, Tax Services in Dubai, DIFC Tax Compliance, Accounting Services UAE, VAT Filing Dubai, UAE Accounting & Tax Consultant",
    url: `${baseUrl}/`,
    ogImage: DEFAULT_OG_IMAGE,
    ogType: "website",
    isArabic,
    h1: isArabic
      ? "المحاسبة والاستشارات الضريبية في الإمارات المصممة لنمو الأعمال"
      : "UAE Accounting & Tax Advisory Built for Growing Businesses",
  };
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlAttr(text: string): string {
  return escapeHtmlText(text).replace(/"/g, "&quot;");
}

/**
 * Injects meta tags, semantic SSR H1, and schema markup into HTML template
 */
export function injectMetaIntoHtml(html: string, meta: MetaOverride): string {
  let modified = html;

  if (meta.keywords) {
    const safeKeywords = escapeHtmlAttr(meta.keywords);
    modified = modified.replace(/<meta name="keywords" content="[\s\S]*?" \/>/i, `<meta name="keywords" content="${safeKeywords}" />`);
  }

  if (meta.robots) {
    const safeRobots = escapeHtmlAttr(meta.robots);
    modified = modified.replace(/<meta name="robots" content="[\s\S]*?" \/>/i, `<meta name="robots" content="${safeRobots}" />`);
  }

  if (meta.title) {
    const safeTitleText = escapeHtmlText(meta.title);
    const safeTitleAttr = escapeHtmlAttr(meta.title);
    // Replace <title>
    modified = modified.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitleText}</title>`);
    // Replace meta title
    modified = modified.replace(/<meta name="title" content="[\s\S]*?" \/>/i, `<meta name="title" content="${safeTitleAttr}" />`);
    // Replace og:title
    modified = modified.replace(/<meta property="og:title" content="[\s\S]*?" \/>/i, `<meta property="og:title" content="${safeTitleAttr}" />`);
    // Replace twitter:title
    modified = modified.replace(/<meta name="twitter:title" content="[\s\S]*?" \/>/i, `<meta name="twitter:title" content="${safeTitleAttr}" />`);
  }

  if (meta.description) {
    const normalizedDesc = meta.isArabic
      ? meta.description
      : fitMetaDescription(meta.description);
    const safeDescText = escapeHtmlText(normalizedDesc);
    const safeDescAttr = escapeHtmlAttr(normalizedDesc);

    // Replace meta description (deduplicating any stray duplicate tags)
    let descReplaced = false;
    modified = modified.replace(/<meta\s+name="description"[^>]*\/?>/gi, () => {
      if (descReplaced) return "";
      descReplaced = true;
      return `<meta name="description" content="${safeDescAttr}" />`;
    });
    if (!descReplaced) {
      modified = modified.replace("</head>", `  <meta name="description" content="${safeDescAttr}" />\n  </head>`);
    }

    // Replace og:description (deduplicating any stray duplicate tags)
    let ogDescReplaced = false;
    modified = modified.replace(/<meta\s+property="og:description"[^>]*\/?>/gi, () => {
      if (ogDescReplaced) return "";
      ogDescReplaced = true;
      return `<meta property="og:description" content="${safeDescAttr}" />`;
    });

    // Replace twitter:description (deduplicating any stray duplicate tags)
    let twDescReplaced = false;
    modified = modified.replace(/<meta\s+name="twitter:description"[^>]*\/?>/gi, () => {
      if (twDescReplaced) return "";
      twDescReplaced = true;
      return `<meta name="twitter:description" content="${safeDescAttr}" />`;
    });

    // Sync SSR preloader subtitle
    modified = modified.replace(
      /(<p id="ssr-page-subtitle"[^>]*>)[\s\S]*?(<\/p>)/i,
      `$1${safeDescText}$2`
    );
  }

  const resolvedH1 = meta.h1 || meta.title;
  if (resolvedH1) {
    modified = modified.replace(
      /(<h1 id="ssr-page-h1"[^>]*>)[\s\S]*?(<\/h1>)/i,
      `$1${escapeHtmlText(resolvedH1)}$2`
    );
  }

  if (meta.url) {
    // Replace canonical & hreflang
    modified = modified.replace(/<link rel="canonical" href="[\s\S]*?" \/>/i, `<link rel="canonical" href="${meta.url}" />`);
    modified = modified.replace(/<link rel="alternate" hreflang="en" href="[\s\S]*?" \/>/i, `<link rel="alternate" hreflang="en" href="${meta.url}" />`);
    modified = modified.replace(/<link rel="alternate" hreflang="x-default" href="[\s\S]*?" \/>/i, `<link rel="alternate" hreflang="x-default" href="${meta.url}" />`);
    // Replace og:url
    modified = modified.replace(/<meta property="og:url" content="[\s\S]*?" \/>/i, `<meta property="og:url" content="${meta.url}" />`);
    // Replace twitter:url
    modified = modified.replace(/<meta name="twitter:url" content="[\s\S]*?" \/>/i, `<meta name="twitter:url" content="${meta.url}" />`);
  }

  const resolvedOgImage =
    meta.ogImage && !meta.ogImage.includes("/api/og") && !meta.ogImage.toLowerCase().endsWith(".svg")
      ? meta.ogImage
      : resolveRouteOgImage(meta.url ? new URL(meta.url).pathname : "/");
  const safeOgImage = escapeHtmlAttr(resolvedOgImage);
  const safeOgImageType = escapeHtmlAttr(inferOgImageType(resolvedOgImage));
  const safeOgAlt = escapeHtmlAttr(meta.ogImageAlt || meta.title || "DiasUAE — UAE Corporate Tax, VAT & Fixed-Fee IFRS Accounting");

  // Replace og:image, og:image:secure_url, og:image:type, og:image:alt, twitter:image, twitter:image:alt
  modified = modified.replace(/<meta property="og:image" content="[\s\S]*?" \/>/i, `<meta property="og:image" content="${safeOgImage}" />`);
  modified = modified.replace(/<meta property="og:image:secure_url" content="[\s\S]*?" \/>/i, `<meta property="og:image:secure_url" content="${safeOgImage}" />`);
  if (/<meta property="og:image:type" content="[\s\S]*?" \/>/i.test(modified)) {
    modified = modified.replace(/<meta property="og:image:type" content="[\s\S]*?" \/>/i, `<meta property="og:image:type" content="${safeOgImageType}" />`);
  } else {
    modified = modified.replace(
      /(<meta property="og:image:secure_url"[^>]*\/>)/i,
      `$1\n    <meta property="og:image:type" content="${safeOgImageType}" />`
    );
  }
  if (!isVerifiedBrandOgImage(resolvedOgImage)) {
    // External blog featured images may not be 1200x630; omit fixed dimensions so social crawlers inspect natural dimensions cleanly
    modified = modified.replace(/\s*<meta property="og:image:width" content="[\s\S]*?" \/>/gi, "");
    modified = modified.replace(/\s*<meta property="og:image:height" content="[\s\S]*?" \/>/gi, "");
  }
  modified = modified.replace(/<meta property="og:image:alt" content="[\s\S]*?" \/>/i, `<meta property="og:image:alt" content="${safeOgAlt}" />`);
  modified = modified.replace(/<meta name="twitter:image" content="[\s\S]*?" \/>/i, `<meta name="twitter:image" content="${safeOgImage}" />`);
  modified = modified.replace(/<meta name="twitter:image:alt" content="[\s\S]*?" \/>/i, `<meta name="twitter:image:alt" content="${safeOgAlt}" />`);
  if (/<meta name="twitter:site"/i.test(modified)) {
    modified = modified.replace(/<meta name="twitter:site" content="[\s\S]*?" \/>/i, `<meta name="twitter:site" content="@DiasUAE" />`);
  } else {
    modified = modified.replace(/<meta name="twitter:card" content="[\s\S]*?" \/>/i, `<meta name="twitter:card" content="summary_large_image" />\n    <meta name="twitter:site" content="@DiasUAE" />`);
  }
  if (/<meta name="twitter:creator"/i.test(modified)) {
    modified = modified.replace(/<meta name="twitter:creator" content="[\s\S]*?" \/>/i, `<meta name="twitter:creator" content="@DiasUAE" />`);
  } else {
    modified = modified.replace(/<meta name="twitter:site" content="[\s\S]*?" \/>/i, `<meta name="twitter:site" content="@DiasUAE" />\n    <meta name="twitter:creator" content="@DiasUAE" />`);
  }

  if (meta.isArabic) {
    modified = modified.replace(/<meta property="og:locale" content="[\s\S]*?" \/>/i, `<meta property="og:locale" content="ar_AE" />`);
  }

  if (meta.ogType) {
    modified = modified.replace(/<meta property="og:type" content="[\s\S]*?" \/>/i, `<meta property="og:type" content="${meta.ogType}" />`);
  }

  if (meta.author && meta.ogType === "article") {
    const safeAuthor = escapeHtmlAttr(meta.author);
    const safeSection = escapeHtmlAttr(meta.section || "Tax Regulations");
    const articleTags = [
      `    <meta property="article:author" content="${safeAuthor}" />`,
      `    <meta property="article:section" content="${safeSection}" />`,
      meta.publishedTime ? `    <meta property="article:published_time" content="${escapeHtmlAttr(meta.publishedTime)}" />` : "",
      meta.modifiedTime || meta.publishedTime
        ? `    <meta property="article:modified_time" content="${escapeHtmlAttr(meta.modifiedTime || meta.publishedTime || "")}" />`
        : "",
      `    <meta property="article:publisher" content="https://ae.linkedin.com/company/diasaccounting" />`,
    ]
      .filter(Boolean)
      .join("\n");
    modified = modified.replace("</head>", `${articleTags}\n  </head>`);
  }

  const isHomepage = meta.url === "https://diasuae.ae/" || meta.url === "https://diasuae.ae";

  // Strip homepage-only JSON-LD blocks on subpages so schemas never leak onto unrelated routes
  if (!isHomepage) {
    modified = modified.replace(/<script[^>]*id=["']homepage-faq-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, "");
    modified = modified.replace(/<script[^>]*id=["']homepage-howto-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, "");
    modified = modified.replace(/<script[^>]*id=["']page-breadcrumb-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, "");
    modified = modified.replace(/<script[^>]*id=["']homepage-webpage-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, "");
    modified = modified.replace(/<script[^>]*id=["']calculator-software-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, "");
  }

  if (meta.schemaMarkup) {
    const jsonLd = `\n  <script type="application/ld+json" id="ssr-route-jsonld">\n${meta.schemaMarkup}\n  </script>\n`;
    modified = modified.replace("</head>", `${jsonLd}</head>`);
  }

  return modified;
}
