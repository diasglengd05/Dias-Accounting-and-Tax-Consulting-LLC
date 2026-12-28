/**
 * Single Source of Truth for Dias Accounting & Tax Consulting LLC SEO Entity Data.
 * All business facts here match verified visible content on diasuae.ae.
 */

export const SITE_URL = "https://diasuae.ae";
export const SITE_NAME = "DiasUAE";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_TYPE = "image/jpeg";
export const DEFAULT_OG_IMAGE_WIDTH = "1200";
export const DEFAULT_OG_IMAGE_HEIGHT = "630";
export const DEFAULT_OG_IMAGE_ALT =
  "DiasUAE (Dias Accounting and Tax Consulting LLC) — UAE Corporate Tax, VAT & Fixed-Fee IFRS Accounting";

export const OG_IMAGES = {
  home: `${SITE_URL}/og-image.jpg`,
  pricing: `${SITE_URL}/og/pricing.jpg`,
  difc: `${SITE_URL}/og/difc-tax.jpg`,
  sharjah: `${SITE_URL}/og/sharjah-shams.jpg`,
  dividends: `${SITE_URL}/og/dividends-audit.jpg`,
  calculator: `${SITE_URL}/og/tax-calculator.jpg`,
} as const;

export function resolveRouteOgImage(routePath: string): string {
  const clean = (routePath || "/").split("?")[0].split("#")[0].toLowerCase().replace(/\/+$/, "") || "/";
  if (clean === "/pricing") return OG_IMAGES.pricing;
  if (
    clean === "/tax-planning-difc" ||
    clean === "/difc-dtec-accounting" ||
    clean === "/dtec-accounting" ||
    clean === "/accounting-services-in-dtec" ||
    clean === "/dubai-free-zone-accounting-corporate-tax"
  ) {
    return OG_IMAGES.difc;
  }
  if (clean === "/corporate-tax-sharjah-shams") return OG_IMAGES.sharjah;
  if (
    clean === "/dividends-audit" ||
    clean === "/dividends-audit-dubai" ||
    clean === "/dividends-audit-uae"
  ) {
    return OG_IMAGES.dividends;
  }
  if (
    clean === "/uae-tax-planner" ||
    clean === "/tax-planner" ||
    clean === "/tax-calculator" ||
    clean === "/calculator" ||
    clean === "/corporate-tax-calculator" ||
    clean === "/tax-savings" ||
    clean === "/tax-savings-assessment" ||
    clean === "/uae-vat-calculator" ||
    clean === "/vat-calculator" ||
    clean === "/vat-planner" ||
    clean === "/fta-deadlines" ||
    clean === "/tax-deadlines" ||
    clean === "/deadline-calculator" ||
    clean === "/small-business-tax-relief"
  ) {
    return OG_IMAGES.calculator;
  }
  return OG_IMAGES.home;
}

export function inferOgImageType(imageUrl: string): string {
  const clean = (imageUrl || "").split("?")[0].split("#")[0].toLowerCase();
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
}

export function isVerifiedBrandOgImage(imageUrl: string): boolean {
  const clean = (imageUrl || "").split("?")[0].split("#")[0].toLowerCase();
  return (
    clean === `${SITE_URL}/og-image.jpg` ||
    clean === `${SITE_URL}/og-image.png` ||
    clean.startsWith(`${SITE_URL}/og/`)
  );
}

export const BUSINESS_ENTITY = {
  id: `${SITE_URL}/#organization`,
  websiteId: `${SITE_URL}/#website`,
  founderId: `${SITE_URL}/#glendias`,
  name: "DiasUAE — Dias Accounting and Tax Consulting LLC",
  legalName: "Dias Accounting and Tax Consulting LLC",
  licenceNumber: "2646813.01",
  licenceAuthority: "Sharjah Media City (SHAMS)",
  alternateName: ["DiasUAE", "diasuae.ae", "Dias Accounting"],
  shortName: "DiasUAE",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.png`,
  image: DEFAULT_OG_IMAGE,
  description:
    "SHAMS-Licensed UAE Accounting & Tax Consultancy (Licence 2646813.01), 3x Clutch 2026 UAE Leader led by Founder Glen Dias. Fixed-fee IFRS bookkeeping with unlimited transactions, 5% UAE VAT Form 201 returns, 9% Corporate Tax filings, 0% Small Business Relief (SBR) & 0% QFZP compliance, and 5-day statutory dividend audits from AED 4,000/year (+ 5% VAT).",
  telephone: "+971-52-922-6958",
  email: "info@diasuae.ae",
  priceRange: "AED 4,000 - AED 10,000 / year (+ 5% VAT)",
  currenciesAccepted: "AED",
  address: {
    streetAddress: "Sharjah Media City (SHAMS), Al Messaned",
    addressLocality: "Sharjah",
    addressRegion: "Sharjah",
    postalCode: "515000",
    postOfficeBoxNumber: "P.O. Box 515000",
    addressCountry: "AE",
  },
  hasMap: "https://www.google.com/maps/place/?q=place_id:ChIJlyGuqVdDXz4R2AwMpM1O1SE",
  geo: {
    latitude: 25.2784375,
    longitude: 55.6783125,
  },
  openingHours: [
    {
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
    {
      dayOfWeek: ["Saturday"],
      opens: "10:00",
      closes: "14:00",
    },
  ],
  areaServed: [
    { "@type": "City", name: "Dubai" },
    { "@type": "City", name: "Sharjah" },
    { "@type": "Place", name: "DIFC (Dubai International Financial Centre)" },
    { "@type": "Place", name: "DTEC (Dubai Technology Entrepreneur Campus)" },
    { "@type": "Place", name: "Sharjah Media City (SHAMS)" },
    { "@type": "Country", name: "United Arab Emirates" },
  ],
  aggregateRating: {
    ratingValue: "4.2",
    ratingCount: "5",
    reviewCount: "5",
    bestRating: "5",
    worstRating: "1",
  },
  founder: {
    name: "Glen Dias",
    jobTitle: "Founder, DiasUAE (UAE Accounting & Tax Consultant)",
    sameAs: ["https://ae.linkedin.com/company/diasaccounting"],
  },
  award: [
    "Middle East Prestige Awards 2026/27 — New International Financial Consultancy of the Year",
    "3x Clutch 2026 UAE Leader",
    "Top Clutch International Tax Law Firm United Arab Emirates 2026",
    "Top Financial Risk Advisory Consultants Company - United Arab Emirates 2026 (Clutch)",
    "Top Financial Forecast Consultants Company - United Arab Emirates 2026 (Clutch)",
  ],
  sameAs: [
    "https://www.instagram.com/diasuae.ae/",
    "https://www.youtube.com/@diasuae",
    "https://ae.linkedin.com/company/diasaccounting",
    "https://www.facebook.com/diasuae",
    "https://x.com/DiasUAE",
    "https://www.threads.com/@diasuae.ae",
    "https://clutch.co/profile/dias-accounting-tax-consulting",
    "https://wa.me/971529226958",
  ],
  offerCatalog: [
    {
      name: "UAE Corporate Tax Advisory & EmaraTax Filing",
      description:
        "Corporate Tax registration, 9% return preparation, 0% Small Business Relief elections up to AED 3M, and Free Zone QFZP compliance.",
      url: `${SITE_URL}/services/corporate-tax-advisory`,
    },
    {
      name: "UAE 5% VAT Compliance & Form 201 Filing",
      description:
        "VAT TRN registration, quarterly Form 201 submissions, input VAT recovery audits, Voluntary Disclosures (Form 211), and FTA audit support.",
      url: `${SITE_URL}/services/vat-compliance`,
    },
    {
      name: "Fixed-Fee IFRS Accounting & Bookkeeping",
      description:
        "Monthly double-entry IFRS bookkeeping on Zoho Books, Xero, QuickBooks, and Wafeq starting from AED 4,000/year.",
      url: `${SITE_URL}/services/accounting-bookkeeping`,
    },
    {
      name: "DIFC & DTEC Accounting and 0% QFZP Tax",
      description:
        "Common-law IFRS financial reporting, QFZP economic substance verification, and de minimis compliance for DIFC and DTEC entities.",
      url: `${SITE_URL}/tax-planning-difc`,
    },
    {
      name: "Statutory Dividend Audit & Assurance",
      description:
        "Interim and final distributable profit verification and statutory financial audits for UAE Mainland and Free Zone companies.",
      url: `${SITE_URL}/dividends-audit`,
    },
    {
      name: "Backlog Accounting & Ledger Reconstruction",
      description:
        "Multi-year historical bookkeeping cleanup, bank reconciliations, and IFRS opening balances for overdue UAE tax filings.",
      url: `${SITE_URL}/services/backlog-accounting`,
    },
    {
      name: "UAE Company Setup & Day-1 Tax Registration",
      description:
        "Mainland DET and Free Zone (SHAMS, IFZA, DMCC, DTEC) company incorporation with EmaraTax Corporate Tax registration.",
      url: `${SITE_URL}/company-setup`,
    },
  ],
} as const;
