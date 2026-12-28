import { servicesData } from "../data/staticData";
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFAQPageSchema,
  buildServiceSchema,
  buildWebApplicationSchema,
  fitMetaDescription,
} from "./seo";
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  resolveRouteOgImage,
} from "./seoConfig";
import {
  type BloggerPost,
  findBloggerPostBySlug,
  getInitialBloggerPosts,
  mergeWithFallbackPosts,
} from "../utils/bloggerFeed";

function toCanonicalUrl(canonicalPath: string): string {
  const cleaned = (canonicalPath || "/").trim().replace(/\/+$/, "");
  if (!cleaned || cleaned === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${cleaned.startsWith("/") ? cleaned : `/${cleaned}`}`;
}
import { ALL_PRICING_SCHEMA_FAQS } from "../pages/PricingPage";
import { PRICING_OFFER_CATALOG_JSONLD } from "../components/PricingSection";
import {
  ALL_DIVIDEND_SCHEMA_FAQS,
  DIFC_DTEC_FAQS,
  DUBAI_FREE_ZONE_FAQS,
  SHARJAH_SHAMS_FAQS,
  getServiceDetailFaqs,
} from "../data/pageFaqs";
import {
  DUBAI_FREE_ZONE_CANONICAL_PATH,
  DUBAI_FREE_ZONE_PAGE_DESC,
  DUBAI_FREE_ZONE_PAGE_TITLE,
  buildDubaiFreeZoneAccountingServiceSchema,
  buildDubaiFreeZoneServiceSchema,
} from "../pages/DubaiFreeZoneTaxPage";
import {
  SHARJAH_SHAMS_CANONICAL_PATH,
  SHARJAH_SHAMS_PAGE_DESC,
  SHARJAH_SHAMS_PAGE_TITLE,
  buildSharjahShamsAccountingServiceSchema,
} from "../pages/SharjahShamsTaxPage";
import { SBR_FAQS } from "../pages/SmallBusinessTaxReliefPage";
import { COMPANY_SETUP_FAQS } from "../pages/CompanySetupPage";
import { TAX_PLANNER_FAQS } from "../pages/TaxPlannerPage";
import { VAT_FAQS } from "../pages/VatPlannerPage";
import {
  FTA_DEADLINES_GRAPH_JSONLD,
  FTA_DEADLINES_PAGE_DESC,
  FTA_DEADLINES_PAGE_TITLE,
} from "../pages/FtaDeadlinesPage";
import { FAQS_PAGE_JSONLD } from "../pages/FaqsPage";

export interface SsrJsonLdBlock {
  id: string;
  data: Record<string, unknown>;
}

export interface SsrRouteHead {
  routePath: string;
  title: string;
  description: string;
  canonicalUrl: string;
  keywords: string;
  robots: string;
  ogType: "website" | "article";
  ogImage: string;
  ogImageAlt: string;
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
  articleSection?: string;
  keepHomepageFaq: boolean;
  jsonLdScripts: SsrJsonLdBlock[];
}

const DEFAULT_ROBOTS =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

const STATIC_PRERENDER_ROUTES: string[] = [
  "/",
  "/pricing",
  "/services",
  "/small-business-tax-relief",
  "/tax-planning-difc",
  "/dubai-free-zone-accounting-corporate-tax",
  "/corporate-tax-sharjah-shams",
  "/dividends-audit",
  "/company-setup",
  "/uae-tax-planner",
  "/uae-vat-calculator",
  "/fta-deadlines",
  "/blog",
  "/testimonials",
  "/faqs",
  "/contact",
  "/about",
  "/why-choose-us",
  "/partners",
  "/privacy-policy",
  "/terms",
];

function toSafeIsoDate(raw?: string): string {
  if (!raw) return "2026-01-01";
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return "2026-01-01";
  return new Date(parsed).toISOString().slice(0, 10);
}

/**
 * Returns the complete, deduplicated list of all live routes to statically pre-render
 * into standalone HTML files during `npm run build`.
 */
export function getAllPrerenderRoutes(bloggerPosts?: BloggerPost[]): string[] {
  const routes = new Set<string>(STATIC_PRERENDER_ROUTES);

  for (const service of servicesData) {
    if (service?.id) {
      routes.add(`/services/${service.id}`);
    }
  }

  const unifiedPosts = mergeWithFallbackPosts(
    bloggerPosts && bloggerPosts.length > 0 ? bloggerPosts : getInitialBloggerPosts()
  );

  for (const post of unifiedPosts) {
    if (!post?.slug) continue;
    const lowerSlug = post.slug.toLowerCase();
    if (lowerSlug.startsWith("draft-")) continue;
    const REDIRECTED_DUPLICATE_SLUGS = new Set([
      "uae-tax-residency-certificate-trc-fees-emaratax-guide-2026",
      "uae-wps-payroll-gratuity-dews-savings-scheme-ifrs-2026",
      "uae-corporate-tax-deregistration-liquidation-penalties-2026",
      "uae-connected-person-transfer-pricing-rules-director-salary-2026",
      "uae-e-invoicing-mandate-peppol-asp-erp-readiness-2026",
      "uae-mandatory-e-invoicing-2027-deadlines-asp-penalties-guide",
      "ifc-dtec-dividend-audit-rules-0-corporate-tax-compliance-guide-2026",
    ]);
    if (REDIRECTED_DUPLICATE_SLUGS.has(lowerSlug)) {
      continue;
    }
    routes.add(`/blog/${post.slug}`);
  }

  return Array.from(routes);
}

// Service detail FAQs are imported from ../data/pageFaqs (single source of truth).

/**
 * Resolves exact route-level <head> metadata, canonical URL, Open Graph tags,
 * and JSON-LD structured data for build-time static pre-rendering (1:1 parity
 * with each React page's applyPageSEO and upsertJsonLd calls).
 */
export function resolveSsrRouteHead(
  rawPath: string,
  bloggerPosts?: BloggerPost[]
): SsrRouteHead {
  const head = resolveRawSsrRouteHead(rawPath, bloggerPosts);
  const resolvedOgImage =
    !head.ogImage || head.ogImage === DEFAULT_OG_IMAGE
      ? resolveRouteOgImage(head.routePath)
      : head.ogImage;
  return {
    ...head,
    ogImage: resolvedOgImage,
    description:
      head.routePath === DUBAI_FREE_ZONE_CANONICAL_PATH
        ? head.description
        : fitMetaDescription(head.description),
  };
}

function resolveRawSsrRouteHead(
  rawPath: string,
  bloggerPosts?: BloggerPost[]
): SsrRouteHead {
  const cleanPath = (rawPath || "/").split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";

  if (cleanPath === "/") {
    const title = "UAE Accounting & Tax Consultancy | Fixed-Fee IFRS | DiasUAE";
    return {
      routePath: "/",
      title,
      description:
        "SHAMS-licensed UAE accounting & tax consultancy (3x Clutch 2026 Leader). Fixed-fee IFRS bookkeeping with unlimited transactions from AED 4,000/yr + 5% VAT.",
      canonicalUrl: `${SITE_URL}/`,
      keywords:
        "DiasUAE, diasuae.ae, UAE Corporate Tax, UAE VAT Compliance, IFRS Bookkeeping Dubai, UAE Licensed Tax Consultancy, Fixed-Fee Accounting Packages UAE, SHAMS Accounting Firm, DIFC Tax Compliance, Dias Accounting",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt:
        "DiasUAE (Dias Accounting and Tax Consulting LLC) — UAE Corporate Tax, VAT & Fixed-Fee IFRS Accounting",
      keepHomepageFaq: true,
      jsonLdScripts: [],
    };
  }

  if (cleanPath === "/pricing") {
    const title = "UAE Accounting Packages: AED 4,000/yr Unlimited | DiasUAE";
    const description =
      "Fixed-fee UAE accounting, 5% VAT & Corporate Tax retainers with unlimited transactions (AED 4k–10k/yr + VAT). Compare all 3 plans & get an instant quote.";
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "UAE annual accounting packages, unlimited transactions bookkeeping Dubai, Dubai bookkeeping pricing from AED 4000, UAE VAT Form 201 and Corporate Tax package, Business Starter accounting UAE, Corporate Growth SME tax package",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-pricing-offers-jsonld",
          data: PRICING_OFFER_CATALOG_JSONLD,
        },
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(ALL_PRICING_SCHEMA_FAQS, `${SITE_URL}/pricing#faqs`),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Pricing", path: "/pricing" },
            ],
            `${SITE_URL}/pricing#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/dividends-audit") {
    const title = "Dividends Audit Dubai & UAE: 5-Day Turnaround | DiasUAE";
    const description =
      "Need a statutory dividends audit in Dubai, DIFC or UAE Free Zones? Verify distributable profits in 5 days. Interactive checklist, English & Russian support.";
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "dividends audit dubai, interim and final dividends audit, DIFC statutory dividends audit, UAE mainland dividends audit, dividend distribution certification",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-service-jsonld",
          data: buildServiceSchema({
            name: title,
            description,
            canonicalPath: cleanPath,
          }),
        },
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(ALL_DIVIDEND_SCHEMA_FAQS, `${pageUrl}#faqs`, {
            url: pageUrl,
            name: "UAE Dividend Distribution FAQs",
            description,
          }),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Services", path: "/services" },
              { name: "Statutory Dividend Audit", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/tax-planning-difc") {
    const title = "DIFC Accounting & Tax Consultants: 0% QFZP Audit | DiasUAE";
    const description =
      "Protect your 0% DIFC Corporate Tax rate. Check 5% de minimis limits, substance & mandatory IFRS audit rules with a 3x Clutch 2026 UAE Leader. Free review.";
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "DIFC Corporate Tax Planning, DTEC Accounting & Bookkeeping, 0% Qualifying Free Zone Person (QFZP) Compliance, DIFC Dividend Audits, 5% UAE VAT Filing",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-service-jsonld",
          data: buildServiceSchema({
            name: title,
            description,
            canonicalPath: cleanPath,
          }),
        },
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(DIFC_DTEC_FAQS, `${pageUrl}#faqs`, {
            url: pageUrl,
            name: "DIFC & DTEC Tax Compliance FAQs",
            description,
          }),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Services", path: "/services" },
              { name: "DIFC & DTEC Tax Planning", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === DUBAI_FREE_ZONE_CANONICAL_PATH) {
    const title = DUBAI_FREE_ZONE_PAGE_TITLE;
    const description = DUBAI_FREE_ZONE_PAGE_DESC;
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "Dubai free zone accounting firm, free zone bookkeeping and corporate tax Dubai, 0% QFZP accounting packages UAE, DMCC accounting, IFZA bookkeeping, DIFC tax consultant, Meydan DTEC JAFZA DAFZA corporate tax",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: resolveRouteOgImage(cleanPath),
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-accounting-service-jsonld",
          data: buildDubaiFreeZoneAccountingServiceSchema(),
        },
        {
          id: "page-service-jsonld",
          data: buildDubaiFreeZoneServiceSchema(),
        },
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(DUBAI_FREE_ZONE_FAQS, `${pageUrl}#faqs`, {
            url: pageUrl,
            name: "Dubai Free Zone Accounting, Bookkeeping & 0% QFZP Tax FAQs",
            description,
          }),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Services", path: "/services" },
              { name: "Dubai Free Zone Accounting & Corporate Tax", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === SHARJAH_SHAMS_CANONICAL_PATH) {
    const title = SHARJAH_SHAMS_PAGE_TITLE;
    const description = SHARJAH_SHAMS_PAGE_DESC;
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "Corporate Tax Sharjah, SHAMS Accounting Firm, Sharjah Media City Tax Consultant, SAIF Zone Corporate Tax, Hamriyah Free Zone ISRS 4400 AUP, SRTIP Accounting Services, Sharjah Mainland VAT & IFRS Bookkeeping",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-accounting-service-jsonld",
          data: buildSharjahShamsAccountingServiceSchema(),
        },
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(SHARJAH_SHAMS_FAQS, `${pageUrl}#faqs`, {
            url: pageUrl,
            name: "Sharjah & SHAMS Corporate Tax & Accounting FAQs",
            description,
          }),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Services", path: "/services" },
              { name: "Sharjah & SHAMS Corporate Tax & Accounting", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/small-business-tax-relief") {
    const title = "UAE Small Business Relief (0% Tax to 2029) | DiasUAE";
    const description =
      "Check eligibility for 0% UAE Corporate Tax under Small Business Relief (AED 3M revenue cap extended to 2029). Fixed-fee filing & IFRS books by DiasUAE.";
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "Small Business Corporate Tax Relief Dubai, UAE small business relief 2029, 0% corporate tax UAE, Ministerial Decision 73 of 2023, EmaraTax SBR election",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(SBR_FAQS, `${pageUrl}#faqs`),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Tax Compliance Hubs", path: "/uae-tax-planner" },
              { name: "Small Business Tax Relief", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/company-setup") {
    const title = "UAE Mainland & Free Zone Company Setup | Dias Accounting";
    const description =
      "Launch your SHAMS Free Zone, IFZA, DMCC, or Dubai Mainland LLC with Day-1 EmaraTax Corporate Tax & 5% VAT setup. Fixed accounting from AED 4,000/yr.";
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "UAE Company Setup, SHAMS free zone formation, Dubai Mainland DET license, 0% QFZP structuring, EmaraTax registration",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(
            COMPANY_SETUP_FAQS.map((item) => ({ question: item.q, answer: item.a })),
            `${pageUrl}#faqs`
          ),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Company Setup", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/uae-tax-planner") {
    const title = "UAE Tax Calculator 2027: 9% Corporate Tax & 0% SBR Free";
    const description =
      "Free interactive UAE Tax 2027 calculator. Instantly test 9% Corporate Tax above AED 375k, 0% Small Business Relief (to 2029) & Free Zone QFZP in 30 seconds.";
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "UAE Corporate Tax Calculator 2026, 5% UAE VAT Calculator, Free Zone QFZP Calculator, Small Business Relief AED 3M, UAE VAT Input Recovery Tool, Dias Accounting",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-webapp-jsonld",
          data: buildWebApplicationSchema({
            name: "2026 UAE Corporate Tax & 5% VAT Calculator",
            description,
            canonicalPath: cleanPath,
          }),
        },
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(
            TAX_PLANNER_FAQS.map((item) => ({ question: item.q, answer: item.a })),
            `${pageUrl}#faqs`
          ),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "2026 UAE Tax Calculator", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/uae-vat-calculator") {
    const title = "UAE 5% VAT Calculator (Inclusive & Exclusive AED) | DiasUAE";
    const description =
      "Instant UAE 5% VAT calculator for Form 201 invoices, reverse charge & net/gross AED conversions by DiasUAE. Check AED 375,000 VAT thresholds.";
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "UAE VAT calculator, 5% VAT planner Dubai, FTA Form 201 calculator, VAT registration threshold UAE AED 375k",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(VAT_FAQS, `${pageUrl}#faqs`),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Tax Compliance Hubs", path: "/uae-tax-planner" },
              { name: "UAE VAT Compliance Hub", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/fta-deadlines") {
    const title = FTA_DEADLINES_PAGE_TITLE;
    const description = FTA_DEADLINES_PAGE_DESC;
    const pageUrl = toCanonicalUrl(cleanPath);
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: pageUrl,
      keywords:
        "UAE FTA tax deadlines 2026 2027, Dec 31 UAE VAT refund cutoff, Mar 31 UAE E-Invoicing ASP deadline, freelancer corporate tax registration 1M, AED 10000 waiver 7 months, Sep 30 corporate tax filing UAE",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-deadlines-graph-jsonld",
          data: FTA_DEADLINES_GRAPH_JSONLD,
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Tax Compliance Hubs", path: "/uae-tax-planner" },
              { name: "FTA Tax Deadlines", path: cleanPath },
            ],
            `${pageUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/services") {
    const title = "UAE Accounting, Corporate Tax & DIFC Services | DiasUAE";
    const description =
      "Fixed-fee UAE accounting, 9% Corporate Tax, 5% VAT, DIFC 0% QFZP & 5-day dividend audits. Unlimited transactions from AED 4,000/yr (+5% VAT). WhatsApp Glen.";
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "Corporate Tax UAE, VAT compliance Dubai, IFRS bookkeeping UAE, DIFC tax compliance, dividend audit Dubai, unlimited transactions accounting UAE",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Services", path: cleanPath },
            ],
            `${SITE_URL}/services#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath.startsWith("/services/")) {
    const serviceId = cleanPath.replace(/^\/services\//, "").trim();
    const currentService =
      servicesData.find((s) => s.id === serviceId || s.id.toLowerCase() === serviceId.toLowerCase()) ||
      servicesData[0];

    let title = `${currentService.title} in Dubai & UAE | Dias Accounting & Tax`;
    let desc = currentService.shortDesc;
    let keywords = `${currentService.title.toLowerCase()} dubai, ${currentService.title.toLowerCase()} uae, uae tax consultancy`;

    if (currentService.id === "corporate-tax-advisory") {
      title = "Corporate Tax Filing UAE | Tax Advisory Dubai | Dias UAE";
      desc =
        "9% UAE Corporate Tax registration, 0% Small Business Relief, EmaraTax filing & AED 10,000 penalty waiver support in Dubai & SHAMS. Fixed-fee packages.";
      keywords =
        "corporate tax filing uae, tax advisory services in dubai, tax filing services uae, tax planning services in dubai, corporate tax return emaratax, small business relief 0%, fta audit defense";
    } else if (currentService.id === "accounting-bookkeeping") {
      title = "Accounting Services UAE | Bookkeeping Dubai | Dias UAE";
      desc =
        "IFRS-compliant accounting services in the UAE. Dedicated senior accountants, monthly P&L reporting, bank reconciliations & software setup. Request a quote!";
      keywords =
        "accounting services uae, accounting consulting dubai, accounting service in uae, accounting solutions in uae, bookkeeping dubai, chartered accountants dubai, outsourced accounting uae";
    } else if (currentService.id === "vat-compliance") {
      title = "UAE 5% VAT Compliance, Form 201 & E-Invoicing | DiasUAE";
      desc =
        "UAE-licensed 5% VAT registration, quarterly Form 201 returns, Dec 31 refund claims & 2027 Peppol E-Invoicing readiness. Fixed plans from AED 6,000/yr.";
      keywords =
        "uae 5% vat compliance, vat form 201 filing dubai, uae 2027 peppol e-invoicing readiness, dec 31 vat refund claims, fta decision 13 input tax recovery, vat registration threshold aed 375000";
    } else if (currentService.id === "business-incorporation") {
      title = "UAE Business Incorporation & Setup | Dias Accounting";
      desc =
        "100% foreign ownership company formation in Dubai Mainland (DET) and UAE Free Zones (SHAMS, DMCC, IFZA, DTEC) with Day-1 Corporate Tax registration.";
      keywords =
        "business incorporation services uae, company setup dubai, free zone company formation, mainland DET incorporation, shams company setup";
    } else if (currentService.id === "auditing-assurance") {
      title = "UAE Statutory Auditing & Assurance | Dias Accounting";
      desc =
        "Approved statutory audit coordination for Dubai Mainland and Free Zones (DIFC, DMCC, SHAMS, IFZA, DTEC), QFZP 0% verification, and IFRS compliance.";
    } else if (currentService.id === "backlog-accounting") {
      title = "Backlog Accounting Cleanup Dubai | Dias Accounting";
      desc =
        "Fast multi-year backlog accounting and ledger reconstruction in Dubai & UAE. Clean IFRS financial statements for overdue Corporate Tax & VAT filings.";
    } else if (currentService.id === "transfer-pricing") {
      title = "UAE Transfer Pricing Advisory & Filing | Dias Accounting";
      desc =
        "UAE Transfer Pricing Local File, Master File, OECD benchmarking, Connected Persons reviews, and EmaraTax TP Disclosure Forms under Decree-Law No. 47.";
    } else if (currentService.id === "aml-goaml-compliance") {
      title = "UAE AML & goAML Compliance Advisory | Dias Accounting";
      desc =
        "UAE FIU goAML registration, KYC/CDD frameworks, and annual AML risk assessments for DNFBPs, real estate brokerages, and corporate service providers.";
    } else if (currentService.id === "cfo-advisory") {
      title = "Outsourced CFO Advisory Dubai & UAE | Dias Accounting";
      desc =
        "Fractional CFO advisory for UAE SMEs and corporate groups: cash flow forecasting, board reporting, QFZP tax governance, and audit-ready financials.";
    }

    const canonicalPath = `/services/${currentService.id}`;
    const canonicalUrl = toCanonicalUrl(canonicalPath);
    const serviceFaqs = getServiceDetailFaqs(currentService.id, currentService.title);

    return {
      routePath: canonicalPath,
      title,
      description: desc,
      canonicalUrl,
      keywords,
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-service-jsonld",
          data: buildServiceSchema({
            name: currentService.title,
            description: desc,
            canonicalPath,
          }),
        },
        {
          id: "page-faq-jsonld",
          data: buildFAQPageSchema(serviceFaqs, `${canonicalUrl}#faqs`, {
            url: canonicalUrl,
            name: `Questions About ${currentService.title}`,
            description: desc,
          }),
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Services", path: "/services" },
              { name: currentService.title, path: canonicalPath },
            ],
            `${canonicalUrl}#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/blog") {
    const title = "UAE Corporate Tax, VAT & IFRS Insights | Dias Accounting";
    const description =
      "Latest 2026 UAE Federal Tax Authority (FTA) briefings, 9% Corporate Tax guides, 5% VAT checklists, and IFRS accounting insights by Dias Accounting.";
    return {
      routePath: cleanPath,
      title,
      description,
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "UAE Corporate Tax Insights 2026, FTA Updates 2026, 9% Corporate Tax Guides, 5% VAT Audit Checklists, IFRS Accounting Insights Dubai",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-collection-jsonld",
          data: {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${SITE_URL}/blog#collection`,
            url: `${SITE_URL}/blog`,
            name: title,
            description,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            publisher: { "@id": `${SITE_URL}/#organization` },
          },
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "Insights", path: "/blog" },
            ],
            `${SITE_URL}/blog#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath.startsWith("/blog/")) {
    const slug = cleanPath.replace(/^\/blog\//, "").trim();
    const unifiedPosts = mergeWithFallbackPosts(
      bloggerPosts && bloggerPosts.length > 0 ? bloggerPosts : getInitialBloggerPosts()
    );
    const post = findBloggerPostBySlug(slug, unifiedPosts);
    if (post) {
      const canonicalPath = `/blog/${post.slug}`;
      const canonicalUrl = toCanonicalUrl(canonicalPath);
      const publishedIso = toSafeIsoDate(post.publishedIso || post.publishedDate);
      const modifiedIso = toSafeIsoDate(
        post.updatedIso || post.publishedIso || post.publishedDate
      );
      const resolvedPostImage =
        post.featuredImage && post.featuredImage.trim()
          ? post.featuredImage.startsWith("http")
            ? post.featuredImage
            : `${SITE_URL}${post.featuredImage.startsWith("/") ? "" : "/"}${post.featuredImage}`
          : DEFAULT_OG_IMAGE;

      const postKeywords =
        post.keywords && post.keywords.length > 0
          ? post.keywords
          : post.categories && post.categories.length > 0
            ? post.categories
            : [];

      return {
        routePath: canonicalPath,
        title: `${post.title} | DiasUAE`,
        description: fitMetaDescription(post.summary),
        canonicalUrl,
        keywords:
          postKeywords.length > 0
            ? [...postKeywords, "DiasUAE", "UAE Tax & Accounting"].join(", ")
            : `UAE tax guide, ${post.primaryCategory}, corporate tax Dubai, FTA compliance`,
        robots: DEFAULT_ROBOTS,
        ogType: "article",
        ogImage: resolvedPostImage,
        ogImageAlt: post.title,
        publishedTime: publishedIso,
        modifiedTime: modifiedIso,
        authorName: post.author?.name || "Glen Dias",
        articleSection: post.primaryCategory || "UAE Tax & Accounting",
        keepHomepageFaq: false,
        jsonLdScripts: [
          {
            id: "page-article-jsonld",
            data: buildArticleSchema({
              headline: post.title,
              description: post.summary,
              canonicalPath,
              datePublished: publishedIso,
              dateModified: modifiedIso,
              image: resolvedPostImage,
              authorName: post.author?.name,
              authorRole: post.author?.role,
              articleSection: post.primaryCategory,
              keywords: postKeywords,
            }),
          },
          {
            id: "page-breadcrumb-jsonld",
            data: buildBreadcrumbSchema(
              [
                { name: "Home", path: "/" },
                { name: "Blog", path: "/blog" },
                { name: post.title, path: canonicalPath },
              ],
              `${canonicalUrl}#breadcrumb`
            ),
          },
        ],
      };
    }
  }

  if (cleanPath === "/testimonials") {
    const title = "Verified Client Reviews & 3x Clutch 2026 Awards | DiasUAE";
    return {
      routePath: cleanPath,
      title,
      description:
        "Read verified Google reviews (4.2★) and 3x Clutch 2026 UAE Leader awards for DiasUAE — SHAMS-licensed accounting and tax consultants in Dubai & UAE.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "dias accounting reviews, diasuae google reviews, 3x clutch 2026 uae leader, uae accounting testimonials dubai sharjah",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Client Reviews", path: "/testimonials" },
          ]),
        },
      ],
    };
  }

  if (cleanPath === "/faqs") {
    const title = "UAE Corporate Tax, VAT & Accounting FAQs | Dias UAE";
    return {
      routePath: cleanPath,
      title,
      description:
        "Clear answers to top UAE tax questions: 9% Corporate Tax, AED 3M Small Business Relief, 0% QFZP Free Zone rules, VAT 201 filing, and fixed-fee pricing.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "uae tax faqs, corporate tax questions dubai, small business relief faq, vat compliance answers",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-faq-jsonld",
          data: FAQS_PAGE_JSONLD,
        },
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "FAQs", path: "/faqs" },
            ],
            `${SITE_URL}/faqs#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/contact") {
    const title = "Contact Dias Accounting | Book Free UAE Tax Consultation";
    return {
      routePath: cleanPath,
      title,
      description:
        "Schedule a free consultation with Glen Dias, Founder of DiasUAE. SHAMS-licensed Dubai & Sharjah desk for UAE Corporate Tax, 5% VAT & IFRS bookkeeping.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "contact tax consultant dubai, book tax consultation uae, uae accounting consultant phone number, dias accounting office",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        },
      ],
    };
  }

  if (cleanPath === "/about") {
    const title = "About DiasUAE | SHAMS-Licensed Tax & Accounting Consultancy";
    return {
      routePath: cleanPath,
      title,
      description:
        "Dias Accounting and Tax Consulting LLC (SHAMS Licence 2646813.01), 3x Clutch 2026 UAE Leader led by Founder Glen Dias. Fixed-fee IFRS, VAT & Corporate Tax.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "Glen Dias tax advisor, Dias Accounting LLC, certified tax consultant Dubai, tax consulting services in uae, tax advisory services in dubai",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About Us", path: "/about" },
          ]),
        },
      ],
    };
  }

  if (cleanPath === "/why-choose-us") {
    const title = "Why Choose Dias Accounting | UAE Tax Consultancy Dubai";
    return {
      routePath: cleanPath,
      title,
      description:
        "Discover why UAE founders choose DiasUAE: SHAMS-licensed tax consultancy, fixed-fee IFRS accounting, EmaraTax compliance, and direct senior advisory.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "why dias accounting, shams licensed tax consultancy, uae accounting consultant glen dias, corporate tax advisory firm dubai",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About Us", path: "/about" },
            { name: "Why Choose Dias", path: "/why-choose-us" },
          ]),
        },
      ],
    };
  }

  if (cleanPath === "/partners") {
    const title = "UAE Business Setup Partners & Free Tax Calculator Widget | Dias Accounting";
    return {
      routePath: cleanPath,
      title,
      description:
        "Partner with DiasUAE across Dubai, DIFC, DTEC & SHAMS for company setup, PRO referrals, and our free embeddable 2026 UAE Corporate Tax & VAT Calculator.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "UAE company formation partners, Dubai business setup referral partners, embed UAE corporate tax calculator, PRO agency accounting partner UAE, DIFC DTEC SHAMS tax partner",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema(
            [
              { name: "Home", path: "/" },
              { name: "UAE Business Ecosystem & Partners", path: cleanPath },
            ],
            `${SITE_URL}/partners#breadcrumb`
          ),
        },
      ],
    };
  }

  if (cleanPath === "/privacy-policy") {
    const title = "Privacy Policy & UAE PDPL Compliance | Dias Accounting";
    return {
      routePath: cleanPath,
      title,
      description:
        "Privacy Policy and UAE Federal Decree-Law No. 45 Personal Data Protection (PDPL) commitments for Dias Accounting & Tax Consulting LLC in Sharjah & Dubai.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "Dias Accounting privacy policy, UAE PDPL compliance, client confidentiality tax advisory",
      robots: "noindex, follow",
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy-policy" },
          ]),
        },
      ],
    };
  }

  if (cleanPath === "/terms") {
    const title = "Terms of Service & Engagement | Dias Accounting UAE";
    return {
      routePath: cleanPath,
      title,
      description:
        "Standard Terms of Service, professional engagement scope, confidentiality, and UAE tax compliance policies for Dias Accounting & Tax Consulting LLC.",
      canonicalUrl: toCanonicalUrl(cleanPath),
      keywords:
        "Dias Accounting terms of service, UAE tax engagement terms, UAE-Licensed Accounting & Tax Consultancy compliance",
      robots: DEFAULT_ROBOTS,
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: title,
      keepHomepageFaq: false,
      jsonLdScripts: [
        {
          id: "page-breadcrumb-jsonld",
          data: buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Terms of Engagement", path: "/terms" },
          ]),
        },
      ],
    };
  }

  // Safe fallback for any additional route
  const fallbackTitle = "UAE Accounting & Tax Consultancy | Fixed-Fee IFRS | DiasUAE";
  return {
    routePath: cleanPath,
    title: fallbackTitle,
    description:
      "SHAMS-licensed UAE accounting & tax consultancy (3x Clutch 2026 Leader). Fixed-fee IFRS bookkeeping with unlimited transactions from AED 4,000/yr + 5% VAT.",
    canonicalUrl: toCanonicalUrl(cleanPath),
    keywords:
      "DiasUAE, UAE Corporate Tax, UAE VAT Compliance, IFRS Bookkeeping Dubai, UAE Licensed Tax Consultancy",
    robots: DEFAULT_ROBOTS,
    ogType: "website",
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: fallbackTitle,
    keepHomepageFaq: false,
    jsonLdScripts: [],
  };
}
