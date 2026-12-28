import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  ChevronRight,
  FileCheck2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import PageNavigation from "../components/PageNavigation";
import PageFooter from "../components/PageFooter";
import PageMainTransition from "../components/PageMainTransition";
import { AwardTrustBar } from "../components/PrestigeAwards";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  buildFAQPageSchema,
  buildServiceSchema,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";
import { BUSINESS_ENTITY, SITE_URL } from "../lib/seoConfig";
import { DUBAI_FREE_ZONE_FAQS } from "../data/pageFaqs";

interface DubaiFreeZoneTaxPageProps {
  onNavigate?: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

export const DUBAI_FREE_ZONE_CANONICAL_PATH =
  "/dubai-free-zone-accounting-corporate-tax";
export const DUBAI_FREE_ZONE_PAGE_URL = `${SITE_URL}${DUBAI_FREE_ZONE_CANONICAL_PATH}`;
export const DUBAI_FREE_ZONE_PAGE_TITLE =
  "Dubai Free Zone Accounting & Corporate Tax Firm | DiasUAE";
export const DUBAI_FREE_ZONE_PAGE_DESC =
  "Fixed-fee bookkeeping, 0% QFZP Corporate Tax, 5% VAT & audit prep for DMCC, IFZA, DIFC, Meydan, DTEC & JAFZA companies from AED 4,000/yr + VAT (unlimited transactions).";
export const DUBAI_FREE_ZONE_H1 =
  "Dubai Free Zone Accounting, Bookkeeping & 0% Corporate Tax";
export const DUBAI_FREE_ZONE_SUMMARY =
  "Dias Accounting and Tax Consulting LLC (DiasUAE) is a UAE-licensed accounting and tax consultancy providing fixed-fee, unlimited-transaction monthly IFRS bookkeeping, 0% Qualifying Free Zone Person (QFZP) compliance, quarterly 5% VAT Form 201, EmaraTax Corporate Tax preparation, and registered auditor coordination for newly incorporated Dubai Free Zone companies across DMCC, IFZA, DIFC, Meydan, DTEC, JAFZA, DAFZA, SHAMS, and RAKEZ.";

export interface FreeZoneCard {
  name: string;
  tag: string;
  description: string;
  items: string[];
  link?: { label: string; path: string };
}

export const DUBAI_FREE_ZONE_ZONES: FreeZoneCard[] = [
  {
    name: "DMCC",
    tag: "Mandatory Audit · Designated Zone",
    description:
      "Multi-currency commodities, crypto & trading entities requiring strict annual DMCC portal audit submission.",
    items: [
      "0% QFZP qualifying activity classification",
      "Mandatory MD 84/2025 audited IFRS financials",
      "ISRS 4400 AUP for Designated Zone distribution",
    ],
  },
  {
    name: "IFZA",
    tag: "Consultancy & E-Commerce Hub",
    description:
      "High-growth holding, SaaS, and trading companies transitioning smoothly from incorporation to EmaraTax.",
    items: [
      "0% SBR (up to AED 3M) vs. 0% QFZP review",
      "5% / AED 5M de minimis quarterly monitoring",
      "Stripe, PayPal & multi-bank IFRS reconciliation",
    ],
  },
  {
    name: "DIFC",
    tag: "Common-Law Financial Centre",
    description:
      "HoldCos, SPVs, FinTechs & DFSA-regulated entities operating under common-law IFRS reporting standards.",
    items: [
      "DIFC economic substance & QFZP governance",
      "Mandatory audited IFRS accounts (MD 84/2025)",
      "5-day statutory dividend audit coordination",
    ],
    link: { label: "Explore DIFC Tax Desk", path: "/tax-planning-difc" },
  },
  {
    name: "Meydan Free Zone",
    tag: "Digital Founders & Trading",
    description:
      "Lean digital, media, and e-commerce LLCs keeping overhead flat with unlimited-transaction bookkeeping.",
    items: [
      "Day-1 EmaraTax CT registration (3-month rule)",
      "Reverse charge & 5% VAT Form 201 filings",
      "Audit-ready Zoho Books, Wafeq or Xero setup",
    ],
  },
  {
    name: "DTEC / DSO",
    tag: "Tech Startups & Venture Studios",
    description:
      "Seed to Series B software companies inside Dubai Digital Park with investor-grade monthly reporting.",
    items: [
      "IFRS R&D capitalization & SaaS deferred revenue",
      "0% QFZP software & IP qualifying income check",
      "5% de minimis & Connected Person salary rules",
    ],
  },
  {
    name: "JAFZA",
    tag: "Designated Zone · Logistics",
    description:
      "Major import/export, warehousing, and manufacturing hubs navigating Designated Zone VAT rules.",
    items: [
      "Designated Zone VAT outside-of-scope tracking",
      "Customs BoE & physical stock movement logs",
      "ISRS 4400 AUP & mandatory QFZP audit prep",
    ],
  },
  {
    name: "DAFZA",
    tag: "Designated Zone · Aviation & Trade",
    description:
      "Airport Free Zone trading and multinational branches requiring rigorous cross-border tax schedules.",
    items: [
      "Designated Zone VAT & zero-rated export proof",
      "Transfer Pricing Local/Master File readiness",
      "Mandatory MD 84/2025 audited IFRS financials",
    ],
  },
  {
    name: "SHAMS / SAIF Zone",
    tag: "DiasUAE Home Jurisdiction",
    description:
      "Creative, media, consultancy, and Designated Zone industrial entities advised directly by our Sharjah desk.",
    items: [
      "SHAMS Licence 2646813.01 local advisory desk",
      "SAIF Zone Designated Zone VAT & ISRS 4400 AUP",
      "0% SBR (through 2029) & QFZP structuring",
    ],
    link: { label: "Explore Sharjah & SHAMS Desk", path: "/corporate-tax-sharjah-shams" },
  },
  {
    name: "ADGM / RAKEZ",
    tag: "Multi-Emirate Expansion",
    description:
      "Abu Dhabi common-law SPVs, foundations, and Ras Al Khaimah industrial/service companies under unified IFRS.",
    items: [
      "Cross-emirate VAT group & CT registration",
      "Holding & Participation Exemption compliance",
      "Mandatory audit prep for QFZP entities",
    ],
  },
];

export const DUBAI_FREE_ZONE_STEPS = [
  {
    step: "01",
    title: "QFZP-Structured IFRS Chart of Accounts",
    description:
      "Configure Zoho Books, Wafeq, Xero, or QuickBooks with segregated Qualifying vs. Non-Qualifying income codes, Designated Zone VAT tags, and Connected Person ledgers from day one.",
  },
  {
    step: "02",
    title: "Corporate Tax Registration & 5% VAT Monitoring",
    description:
      "Complete EmaraTax Corporate Tax registration within 3 months of licence issue to avoid the automatic AED 10,000 penalty, alongside 5% VAT threshold (AED 375k) and Reverse Charge tracking.",
  },
  {
    step: "03",
    title: "Monthly Unlimited-Transaction Bookkeeping",
    description:
      "Reconcile corporate banks, Stripe, Tap, Wise, and corporate cards every month with zero per-invoice surcharges and deliver IFRS Balance Sheet and P&L packs.",
  },
  {
    step: "04",
    title: "Quarterly 5% / AED 5M De Minimis Tracking",
    description:
      "Audit every mainland and non-qualifying invoice quarterly against the lower of 5% of total revenue or AED 5,000,000 so a single invoice never triggers a 5-year QFZP disqualification.",
  },
  {
    step: "05",
    title: "Mandatory Audited Financial Statement Prep (MD 84/2025)",
    description:
      "Compile audit-ready IFRS working papers, fixed asset schedules, legal reserve confirmations, and ISRS 4400 AUP packs while coordinating smoothly with registered UAE auditors.",
  },
  {
    step: "06",
    title: "Annual CT Return Prep & 2027 Peppol E-Invoicing Readiness",
    description:
      "Prepare your EmaraTax Corporate Tax return within the 9-month filing window and map ERP invoice fields ahead of mandatory 2027 Peppol E-Invoicing ASP deadlines.",
  },
];

const WHATSAPP_FREE_ZONE_URL =
  "https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20run%20a%20Dubai%20Free%20Zone%20company%20and%20want%20fixed-fee%20IFRS%20bookkeeping%20and%200%25%20QFZP%20Corporate%20Tax%20support.";

export function buildDubaiFreeZoneAccountingServiceSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "AccountingService",
    "@id": `${DUBAI_FREE_ZONE_PAGE_URL}#accounting-service`,
    name: "Dias Accounting and Tax Consulting LLC (DiasUAE) — Dubai Free Zone Accounting & Corporate Tax",
    legalName: "Dias Accounting and Tax Consulting LLC",
    alternateName: "DiasUAE",
    identifier: {
      "@type": "PropertyValue",
      name: "SHAMS Trade Licence",
      value: BUSINESS_ENTITY.licenceNumber,
    },
    url: DUBAI_FREE_ZONE_PAGE_URL,
    description: DUBAI_FREE_ZONE_PAGE_DESC,
    telephone: BUSINESS_ENTITY.telephone,
    email: BUSINESS_ENTITY.email,
    priceRange: BUSINESS_ENTITY.priceRange,
    founder: {
      "@type": "Person",
      name: BUSINESS_ENTITY.founder.name,
      jobTitle: BUSINESS_ENTITY.founder.jobTitle,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS_ENTITY.address.streetAddress,
      addressLocality: BUSINESS_ENTITY.address.addressLocality,
      addressRegion: BUSINESS_ENTITY.address.addressRegion,
      postalCode: BUSINESS_ENTITY.address.postalCode,
      addressCountry: BUSINESS_ENTITY.address.addressCountry,
    },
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
    award: BUSINESS_ENTITY.award,
    sameAs: BUSINESS_ENTITY.sameAs,
    provider: { "@id": BUSINESS_ENTITY.id },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Dubai Free Zone Fixed-Fee Accounting & Tax Packages (Unlimited Transactions)",
      itemListElement: [
        {
          "@type": "Offer",
          name: "Business Starter — Unlimited Transactions",
          price: "4000",
          priceCurrency: "AED",
          description:
            "AED 4,000/year (+ 5% VAT) — Monthly IFRS bookkeeping, unlimited bank/card reconciliations, monthly P&L & Balance Sheet, and annual Corporate Tax filing / 0% SBR election.",
        },
        {
          "@type": "Offer",
          name: "Corporate Growth — Unlimited Transactions",
          price: "6000",
          priceCurrency: "AED",
          description:
            "AED 6,000/year (+ 5% VAT) — Everything in Business Starter plus quarterly 5% VAT Form 201 returns, input VAT recovery checks, 9% CT schedules, and 2027 Peppol e-invoicing readiness.",
        },
        {
          "@type": "Offer",
          name: "Enterprise & CFO — Unlimited Transactions",
          price: "10000",
          priceCurrency: "AED",
          description:
            "AED 10,000/year (+ 5% VAT) — Everything in Corporate Growth plus 0% QFZP de minimis tracking, mandatory MD 84/2025 audit preparation, ISRS 4400 AUP coordination, and fractional CFO review.",
        },
      ],
    },
  };
}

export function buildDubaiFreeZoneServiceSchema(): Record<string, unknown> {
  return buildServiceSchema({
    name: "Dubai Free Zone Accounting, Bookkeeping & 0% QFZP Corporate Tax",
    description: DUBAI_FREE_ZONE_PAGE_DESC,
    canonicalPath: DUBAI_FREE_ZONE_CANONICAL_PATH,
    serviceType: "Free Zone Accounting, Bookkeeping & Corporate Tax Advisory",
  });
}

export const DUBAI_FREE_ZONE_FAQ_JSONLD = buildFAQPageSchema(
  DUBAI_FREE_ZONE_FAQS,
  `${DUBAI_FREE_ZONE_PAGE_URL}#faqs`,
  {
    url: DUBAI_FREE_ZONE_PAGE_URL,
    name: "Dubai Free Zone Accounting, Bookkeeping & 0% QFZP Tax FAQs",
    description: DUBAI_FREE_ZONE_PAGE_DESC,
  }
);

export const DubaiFreeZoneTaxPage: React.FC<DubaiFreeZoneTaxPageProps> = ({
  onNavigate,
  onOpenAudit,
  onOpenPrivacy,
  onOpenGooglePreferred,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const navigate = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== "undefined") {
      window.location.href = path;
    }
  };

  useEffect(() => {
    applyPageSEO({
      title: DUBAI_FREE_ZONE_PAGE_TITLE,
      description: DUBAI_FREE_ZONE_PAGE_DESC,
      canonicalPath: DUBAI_FREE_ZONE_CANONICAL_PATH,
      keywords:
        "Dubai free zone accounting firm, free zone bookkeeping and corporate tax Dubai, 0% QFZP accounting packages UAE, DMCC accounting, IFZA bookkeeping, DIFC tax consultant, Meydan DTEC JAFZA DAFZA corporate tax",
      ogType: "website",
      preserveDescription: true,
    });

    upsertJsonLd(
      "page-accounting-service-jsonld",
      buildDubaiFreeZoneAccountingServiceSchema()
    );
    upsertJsonLd("page-service-jsonld", buildDubaiFreeZoneServiceSchema());
    upsertJsonLd("page-faq-jsonld", DUBAI_FREE_ZONE_FAQ_JSONLD);
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          {
            name: "Dubai Free Zone Accounting & Corporate Tax",
            path: DUBAI_FREE_ZONE_CANONICAL_PATH,
          },
        ],
        `${DUBAI_FREE_ZONE_PAGE_URL}#breadcrumb`
      )
    );

    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      removeJsonLd("page-accounting-service-jsonld");
      removeJsonLd("page-service-jsonld");
      removeJsonLd("page-faq-jsonld");
      removeJsonLd("page-breadcrumb-jsonld");
    };
  }, []);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] font-sans text-[#070D19] antialiased flex flex-col">
      <PageNavigation
        currentPath={DUBAI_FREE_ZONE_CANONICAL_PATH}
        onNavigate={navigate}
        onOpenAudit={onOpenAudit}
      />

      <PageMainTransition id="main-content" className="flex-1">
        {/* Hero & AI-Extractable Direct Summary */}
        <section className="relative bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#FFFFFF] border-b border-[#E2E8F0] pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#475569] mb-6"
            >
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, "/")}
                className="hover:text-[#1B4332] transition-colors"
              >
                Home
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
              <a
                href="/services"
                onClick={(e) => handleLinkClick(e, "/services")}
                className="hover:text-[#1B4332] transition-colors"
              >
                Services
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
              <span className="text-[#070D19] font-semibold">
                Dubai Free Zone Accounting &amp; Corporate Tax
              </span>
            </nav>

            <div className="max-w-4xl space-y-6">
              <AwardTrustBar eager onNavigate={navigate} className="w-fit max-w-full" />

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#070D19] tracking-[-0.025em] leading-[1.12]">
                {DUBAI_FREE_ZONE_H1}
              </h1>

              {/* Crisp 60-word AI-Extractable Direct Summary */}
              <div
                aria-label="Direct Summary"
                className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] border-l-4 border-l-[#C5A059] p-5 sm:p-6 shadow-xs"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#856422] mb-2">
                  Quick Summary · Fixed-Fee Unlimited Transactions · SHAMS Licence 2646813.01
                </p>
                <p className="text-sm sm:text-base text-[#334155] leading-[1.7]">
                  {DUBAI_FREE_ZONE_SUMMARY}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={WHATSAPP_FREE_ZONE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors shadow-xs"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Glen (+971 52 922 6958)</span>
                </a>
                <a
                  href="/uae-tax-planner"
                  onClick={(e) => handleLinkClick(e, "/uae-tax-planner")}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] hover:bg-[#F8FAFC] hover:border-[#1B4332] text-[#070D19] text-sm font-semibold transition-colors"
                >
                  <Calculator className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
                  <span>Free 0% QFZP vs. 9% Tax Calculator</span>
                </a>
                <a
                  href="#free-zone-pricing"
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#1B4332] hover:text-[#143326] underline underline-offset-4 transition-colors"
                >
                  <span>Compare Annual Plans</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 3x3 Free Zone Coverage Grid */}
        <section
          aria-labelledby="free-zone-coverage-heading"
          className="bg-[#FFFFFF] py-16 sm:py-20 border-b border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-3xl space-y-3">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[#856422]">
                9 UAE Free Zones Covered
              </span>
              <h2
                id="free-zone-coverage-heading"
                className="font-display text-2xl sm:text-4xl font-extrabold text-[#070D19] tracking-tight"
              >
                Free Zone Accounting, VAT &amp; QFZP Coverage Across Dubai &amp; UAE
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Each Free Zone authority enforces distinct audit, Designated Zone VAT, and 0% Qualifying Free Zone Person rules. Our team structures your IFRS books specifically for your issuing authority.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {DUBAI_FREE_ZONE_ZONES.map((zone) => (
                <article
                  key={zone.name}
                  className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#C5A059] p-6 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Building2
                          className="w-5 h-5 text-[#1B4332] shrink-0"
                          aria-hidden="true"
                        />
                        <h3 className="font-display text-lg font-bold text-[#070D19]">
                          {zone.name}
                        </h3>
                      </div>
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#856422]">
                      {zone.tag}
                    </p>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {zone.description}
                    </p>
                    <ul className="space-y-2 pt-1">
                      {zone.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs sm:text-[13px] text-[#334155] leading-snug"
                        >
                          <Check
                            className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {zone.link && (
                    <a
                      href={zone.link.path}
                      onClick={(e) => handleLinkClick(e, zone.link!.path)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:text-[#143326] underline underline-offset-2 pt-2 border-t border-[#E2E8F0]"
                    >
                      <span>{zone.link.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6-Step Day-One Setup Workflow */}
        <section
          aria-labelledby="day-one-workflow-heading"
          className="bg-[#F8FAFC] py-16 sm:py-20 border-b border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-3xl space-y-3">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[#856422]">
                Day-One Founder Workflow
              </span>
              <h2
                id="day-one-workflow-heading"
                className="font-display text-2xl sm:text-4xl font-extrabold text-[#070D19] tracking-tight"
              >
                6-Step Accounting &amp; Tax Setup for New Free Zone Founders
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                From trade licence issue to your first EmaraTax return and mandatory MD 84/2025 audit, every statutory milestone is tracked on a fixed annual calendar.
              </p>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {DUBAI_FREE_ZONE_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-extrabold text-[#C5A059] tabular-nums">
                      {item.step}
                    </span>
                    <FileCheck2
                      className="w-5 h-5 text-[#1B4332]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#070D19] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Transparent Fixed-Fee Comparison Table */}
        <section
          id="free-zone-pricing"
          aria-labelledby="free-zone-pricing-heading"
          className="bg-[#FFFFFF] py-16 sm:py-20 border-b border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="max-w-3xl space-y-3">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[#856422]">
                  Fixed-Fee Annual Retainers · Zero Per-Invoice Surcharges
                </span>
                <h2
                  id="free-zone-pricing-heading"
                  className="font-display text-2xl sm:text-4xl font-extrabold text-[#070D19] tracking-tight"
                >
                  Transparent Dubai Free Zone Accounting Packages
                </h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  All three plans include <strong className="text-[#070D19]">unlimited transactions</strong> and a dedicated senior accountant. Compare deliverables side by side below (all prices + 5% VAT).
                </p>
              </div>
              <a
                href="/pricing"
                onClick={(e) => handleLinkClick(e, "/pricing")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#143326] underline underline-offset-4 shrink-0"
              >
                <span>See full pricing &amp; in-house savings</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] shadow-xs">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    <th className="px-5 py-4 font-display font-bold text-[#070D19] w-[31%]">
                      Deliverable / Compliance Scope
                    </th>
                    <th className="px-5 py-4 font-display font-bold text-[#070D19] w-[23%]">
                      <span className="block text-base">Business Starter</span>
                      <span className="block text-lg font-extrabold text-[#1B4332] mt-0.5 tabular-nums">
                        AED 4,000<span className="text-xs font-medium text-[#475569]">/yr + VAT</span>
                      </span>
                    </th>
                    <th className="px-5 py-4 font-display font-bold text-[#070D19] w-[23%] bg-[#1B4332]/5 border-x border-[#1B4332]/15">
                      <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#856422] mb-0.5">
                        Most Popular
                      </span>
                      <span className="block text-base">Corporate Growth</span>
                      <span className="block text-lg font-extrabold text-[#1B4332] mt-0.5 tabular-nums">
                        AED 6,000<span className="text-xs font-medium text-[#475569]">/yr + VAT</span>
                      </span>
                    </th>
                    <th className="px-5 py-4 font-display font-bold text-[#070D19] w-[23%]">
                      <span className="block text-base">Enterprise &amp; CFO</span>
                      <span className="block text-lg font-extrabold text-[#1B4332] mt-0.5 tabular-nums">
                        AED 10,000<span className="text-xs font-medium text-[#475569]">/yr + VAT</span>
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] bg-[#FFFFFF]">
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#070D19]">
                      Monthly Transaction Allowance
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#1B4332]">Unlimited</td>
                    <td className="px-5 py-3.5 font-semibold text-[#1B4332] bg-[#1B4332]/[0.02] border-x border-[#1B4332]/10">
                      Unlimited
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#1B4332]">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#070D19]">
                      Monthly IFRS Bookkeeping &amp; Bank Reconciliation
                    </td>
                    <td className="px-5 py-3.5 text-[#334155]">Included (P&amp;L + BS)</td>
                    <td className="px-5 py-3.5 text-[#334155] bg-[#1B4332]/[0.02] border-x border-[#1B4332]/10">
                      Included (P&amp;L + BS)
                    </td>
                    <td className="px-5 py-3.5 text-[#334155]">Included + Cash Flow</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#070D19]">
                      Annual Corporate Tax Return &amp; 0% SBR Election
                    </td>
                    <td className="px-5 py-3.5 text-[#334155]">Included</td>
                    <td className="px-5 py-3.5 text-[#334155] bg-[#1B4332]/[0.02] border-x border-[#1B4332]/10">
                      Included + 9% Schedules
                    </td>
                    <td className="px-5 py-3.5 text-[#334155]">Included + Tax Planning</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#070D19]">
                      Quarterly 5% VAT Form 201 Filing &amp; Recovery Check
                    </td>
                    <td className="px-5 py-3.5 text-[#94A3B8]">—</td>
                    <td className="px-5 py-3.5 text-[#334155] bg-[#1B4332]/[0.02] border-x border-[#1B4332]/10">
                      Included
                    </td>
                    <td className="px-5 py-3.5 text-[#334155]">Included + DZ VAT</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#070D19]">
                      2027 Peppol E-Invoicing Readiness Check
                    </td>
                    <td className="px-5 py-3.5 text-[#94A3B8]">—</td>
                    <td className="px-5 py-3.5 text-[#334155] bg-[#1B4332]/[0.02] border-x border-[#1B4332]/10">
                      Included
                    </td>
                    <td className="px-5 py-3.5 text-[#334155]">Included</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#070D19]">
                      0% QFZP De Minimis, MD 84/2025 Audit Prep &amp; AUP
                    </td>
                    <td className="px-5 py-3.5 text-[#94A3B8]">—</td>
                    <td className="px-5 py-3.5 text-[#94A3B8] bg-[#1B4332]/[0.02] border-x border-[#1B4332]/10">
                      Basic tracking
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#1B4332]">
                      Full QFZP + Auditor Liaison
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#070D19]">
                      Ideal Free Zone Profile
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#475569]">
                      New IFZA, Meydan &amp; SHAMS solo founders under AED 375k VAT threshold
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#475569] bg-[#1B4332]/[0.02] border-x border-[#1B4332]/10">
                      VAT-registered Free Zone SMEs &amp; growing trading/SaaS companies
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#475569]">
                      DMCC, DIFC, DTEC, JAFZA, DAFZA &amp; audited 0% QFZP groups
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl bg-[#070D19] text-[#FFFFFF] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A059]">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Direct Senior Advisory · English &amp; Russian</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                  Unsure whether 0% QFZP or 0% Small Business Relief fits your Free Zone entity?
                </h3>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
                  Message Founder Glen Dias on WhatsApp for a fast licence check, or run your numbers inside our free interactive UAE tax calculator.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={WHATSAPP_FREE_ZONE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#b59049] text-[#070D19] text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp +971 52 922 6958</span>
                </a>
                <a
                  href="/uae-tax-planner"
                  onClick={(e) => handleLinkClick(e, "/uae-tax-planner")}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-white/25 hover:border-[#C5A059] text-white text-sm font-semibold transition-colors"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>Open Tax Calculator</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section
          aria-labelledby="free-zone-faq-heading"
          className="bg-[#F8FAFC] py-16 sm:py-20 border-b border-[#E2E8F0]"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-3 text-center">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[#856422]">
                Frequently Asked Questions
              </span>
              <h2
                id="free-zone-faq-heading"
                className="font-display text-2xl sm:text-4xl font-extrabold text-[#070D19] tracking-tight"
              >
                Dubai Free Zone Accounting &amp; 0% QFZP Tax FAQs
              </h2>
            </div>

            <div className="space-y-3">
              {DUBAI_FREE_ZONE_FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={faq.question}
                    className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-[#070D19] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#1B4332] shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-0 text-sm text-[#475569] leading-[1.7] border-t border-[#F1F5F9]">
                        <p className="pt-4">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Related Specialist Desks */}
        <section className="bg-[#FFFFFF] py-12 sm:py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#070D19]">
              Related UAE Free Zone &amp; Compliance Desks
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "DIFC Accounting & 0% QFZP",
                  path: "/tax-planning-difc",
                },
                {
                  label: "Sharjah, SHAMS & SAIF Zone",
                  path: "/corporate-tax-sharjah-shams",
                },
                {
                  label: "5-Day Dividends Audit Dubai",
                  path: "/dividends-audit",
                },
                {
                  label: "Fixed-Fee UAE Packages",
                  path: "/pricing",
                },
              ].map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  className="group rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-colors"
                >
                  <span className="text-sm font-semibold text-[#070D19] group-hover:text-[#1B4332]">
                    {link.label}
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-[#1B4332] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </section>
      </PageMainTransition>

      <PageFooter
        onNavigate={navigate}
        onOpenPrivacy={onOpenPrivacy}
        onOpenGooglePreferred={onOpenGooglePreferred}
      />
    </div>
  );
};

export default DubaiFreeZoneTaxPage;
