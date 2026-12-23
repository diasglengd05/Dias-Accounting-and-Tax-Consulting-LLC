import React, { useEffect } from "react";
import {
  ArrowRight,
  Building2,
  Calculator,
  Check,
  ChevronRight,
  FileCheck2,
  MapPin,
  MessageCircle,
  Scale,
  ShieldCheck,
} from "lucide-react";
import PageNavigation from "../components/PageNavigation";
import PageFooter from "../components/PageFooter";
import PageMainTransition from "../components/PageMainTransition";
import QuickSummaryBox from "../components/QuickSummaryBox";
import SharjahZoneTaxChecker from "../components/SharjahZoneTaxChecker";
import TaxAgentReviewStrip from "../components/TaxAgentReviewStrip";
import { ClutchAwardBadge, CLUTCH_AWARD_CAPTION } from "../components/ClutchBadges";
import { AwardTrustBar, PrestigeBadgeThumbnail } from "../components/PrestigeAwards";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  buildFAQPageSchema,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";
import { SITE_URL } from "../lib/seoConfig";
import { SHARJAH_SHAMS_FAQS } from "../data/pageFaqs";

interface SharjahShamsTaxPageProps {
  onNavigate?: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

export const SHARJAH_SHAMS_CANONICAL_PATH = "/corporate-tax-sharjah-shams";
export const SHARJAH_SHAMS_PAGE_URL = `${SITE_URL}${SHARJAH_SHAMS_CANONICAL_PATH}`;
export const SHARJAH_SHAMS_PAGE_TITLE =
  "Corporate Tax Consultant Sharjah & SHAMS (2027) | DiasUAE";
export const SHARJAH_SHAMS_PAGE_DESC =
  "SHAMS-licensed tax & accounting firm in Sharjah (Licence 2646813.01). Check 0% SBR vs. 0% QFZP, SAIF/Hamriyah AUP rules & fixed fees from AED 4,000/yr.";

export function buildSharjahShamsAccountingServiceSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "AccountingService",
    "@id": `${SHARJAH_SHAMS_PAGE_URL}#accounting-service`,
    name: "Dias Accounting and Tax Consulting LLC (DiasUAE) — Sharjah & SHAMS Corporate Tax & Accounting",
    legalName: "Dias Accounting and Tax Consulting LLC",
    alternateName: "DiasUAE",
    url: SHARJAH_SHAMS_PAGE_URL,
    description: SHARJAH_SHAMS_PAGE_DESC,
    identifier: "SHAMS Licence 2646813.01",
    telephone: "+971529226958",
    email: "info@diasuae.ae",
    priceRange: "AED 4,000 - AED 10,000/year (+ 5% VAT)",
    founder: {
      "@type": "Person",
      name: "Glen Dias",
      jobTitle: "Founder & Managing Director",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Sharjah Media City (SHAMS), Al Messaned, P.O. Box 515000",
      addressLocality: "Sharjah",
      addressRegion: "Sharjah",
      addressCountry: "AE",
    },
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
    provider: { "@id": `${SITE_URL}/#organization` },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Fixed-Fee Sharjah & SHAMS Accounting & Corporate Tax Packages (Unlimited Transactions)",
      itemListElement: [
        {
          "@type": "Offer",
          name: "Business Starter — Unlimited Transactions",
          price: "4000",
          priceCurrency: "AED",
          description:
            "AED 4,000/year (+ 5% VAT) — Unlimited Transactions, monthly IFRS bookkeeping in Zoho Books, Wafeq, Xero, or QuickBooks, monthly P&L and Balance Sheet, and annual Corporate Tax filing.",
        },
        {
          "@type": "Offer",
          name: "Corporate Growth — Unlimited Transactions",
          price: "6000",
          priceCurrency: "AED",
          description:
            "AED 6,000/year (+ 5% VAT) — Unlimited Transactions, monthly IFRS bookkeeping, quarterly 5% VAT Form 201 returns, and annual UAE Corporate Tax filing.",
        },
        {
          "@type": "Offer",
          name: "Enterprise & CFO — Unlimited Transactions",
          price: "10000",
          priceCurrency: "AED",
          description:
            "AED 10,000/year (+ 5% VAT) — Unlimited Transactions, QFZP and Designated Zone ISRS 4400 AUP audit readiness, financial forecasting, and senior advisory.",
        },
      ],
    },
  };
}

export const SHARJAH_SHAMS_FAQ_JSONLD = buildFAQPageSchema(
  SHARJAH_SHAMS_FAQS,
  `${SHARJAH_SHAMS_PAGE_URL}#faqs`,
  {
    url: SHARJAH_SHAMS_PAGE_URL,
    name: "Sharjah & SHAMS Corporate Tax & Accounting FAQs",
    description: SHARJAH_SHAMS_PAGE_DESC,
  }
);

const WHATSAPP_SHARJAH_URL =
  "https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20am%20looking%20for%20Corporate%20Tax%20and%20fixed-fee%20IFRS%20accounting%20services%20in%20Sharjah%20%2F%20SHAMS.";

export const SharjahShamsTaxPage: React.FC<SharjahShamsTaxPageProps> = ({
  onNavigate,
  onOpenAudit,
  onOpenPrivacy,
  onOpenGooglePreferred,
}) => {
  const navigate = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== "undefined") {
      window.location.href = path;
    }
  };

  useEffect(() => {
    applyPageSEO({
      title: SHARJAH_SHAMS_PAGE_TITLE,
      description: SHARJAH_SHAMS_PAGE_DESC,
      canonicalPath: SHARJAH_SHAMS_CANONICAL_PATH,
      keywords:
        "Corporate Tax Sharjah, SHAMS Accounting Firm, Sharjah Media City Tax Consultant, SAIF Zone Corporate Tax, Hamriyah Free Zone ISRS 4400 AUP, SRTIP Accounting Services, Sharjah Mainland VAT & IFRS Bookkeeping",
      ogType: "website",
    });

    upsertJsonLd(
      "page-accounting-service-jsonld",
      buildSharjahShamsAccountingServiceSchema()
    );
    upsertJsonLd("page-faq-jsonld", SHARJAH_SHAMS_FAQ_JSONLD);
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          {
            name: "Sharjah & SHAMS Corporate Tax & Accounting",
            path: SHARJAH_SHAMS_CANONICAL_PATH,
          },
        ],
        `${SHARJAH_SHAMS_PAGE_URL}#breadcrumb`
      )
    );

    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      removeJsonLd("page-accounting-service-jsonld");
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
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] font-sans text-[#070D19] antialiased">
      <PageNavigation
        currentPath={SHARJAH_SHAMS_CANONICAL_PATH}
        onNavigate={navigate}
        onOpenAudit={onOpenAudit}
      />

      <PageMainTransition id="main-content">
        {/* Hero & Above-the-Fold AI-Extractable Quick Answer */}
        <section className="bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] border-b border-[#E2E8F0] pt-10 pb-14 lg:pt-14 lg:pb-18">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#475569]"
            >
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, "/")}
                className="hover:text-[#070D19] transition-colors"
              >
                Home
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <a
                href="/services"
                onClick={(e) => handleLinkClick(e, "/services")}
                className="hover:text-[#070D19] transition-colors"
              >
                Services
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span className="text-[#070D19] font-semibold">
                Sharjah &amp; SHAMS Corporate Tax &amp; Accounting
              </span>
            </nav>

            <div className="max-w-4xl space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0" aria-hidden="true" />
                <span>Sharjah Media City (SHAMS) · SAIF Zone · Hamriyah · SRTIP · Mainland</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#070D19] tracking-tight leading-[1.12]"
                style={{ textWrap: "balance" } as React.CSSProperties}
              >
                SHAMS-Licensed Corporate Tax &amp; Accounting Consultants in Sharjah
              </h1>

              <p className="text-[#475569] text-base sm:text-lg leading-[1.65] max-w-[68ch]">
                Built locally for SHAMS, SAIF Zone, Hamriyah Free Zone, SRTIP, and Sharjah Mainland businesses. Select your Sharjah zone below to check 0% Small Business Relief, 0% QFZP audit rules, and 2026 ISRS 4400 AUP requirements.
              </p>

              {/* Trust Strip */}
              <p className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] px-4 py-3 text-xs sm:text-sm font-semibold text-[#1B4332] leading-relaxed shadow-xs">
                SHAMS Licence 2646813.01 · Local Sharjah &amp; Dubai Team · Unlimited Transactions from AED 4,000/yr (+ 5% VAT) · 2027 Peppol E-Invoicing Ready
              </p>

              {/* Dual CTA Buttons */}
              <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <a
                  href="#sharjah-zone-tax-checker"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById("sharjah-zone-tax-checker")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm sm:text-base font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Check Your Sharjah Zone Tax Rules</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href={WHATSAPP_SHARJAH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#070D19] text-[#070D19] hover:text-[#1B4332] text-sm sm:text-base font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#C5A059]" aria-hidden="true" />
                  <span>WhatsApp Our Sharjah Team</span>
                </a>
              </div>

              <AwardTrustBar eager onNavigate={navigate} />

              {/* Quick Answer Box (50-60 words directly under hero) */}
              <QuickSummaryBox label="Quick Answer: Sharjah & SHAMS Corporate Tax Compliance (2026–2027)">
                Sharjah Mainland LLCs and Free Zone entities in{" "}
                <strong className="text-[#070D19] font-semibold">SHAMS (Sharjah Media City)</strong>,{" "}
                <strong className="text-[#070D19] font-semibold">SAIF Zone</strong>,{" "}
                <strong className="text-[#070D19] font-semibold">Hamriyah Free Zone</strong>, and{" "}
                <strong className="text-[#070D19] font-semibold">SRTIP</strong> must register on EmaraTax and file annual Corporate Tax returns within 9 months of year-end. SMEs up to AED 3M revenue may elect{" "}
                <strong className="text-[#1B4332] font-semibold">0% Small Business Relief</strong> (extended to 2029), while 0% QFZPs must maintain substance, stay within the 5% / AED 5M de minimis cap, and prepare audited statements under{" "}
                <strong className="text-[#070D19] font-semibold">Ministerial Decision No. 84 of 2025</strong>.
              </QuickSummaryBox>

              {/* Interactive Above-the-Fold Sharjah Zone Tax Checker */}
              <SharjahZoneTaxChecker />
            </div>
          </div>
        </section>

        {/* Section 1: Sharjah Jurisdiction Comparison Table */}
        <section
          aria-labelledby="sharjah-jurisdiction-heading"
          className="bg-[#FFFFFF] py-14 lg:py-20 border-b border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="max-w-3xl space-y-2.5">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                Sharjah Emirate Regulatory Matrix · 2026–2027
              </span>
              <h2
                id="sharjah-jurisdiction-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight"
              >
                Sharjah Jurisdiction Comparison: SHAMS, SRTIP, SAIF Zone, Hamriyah &amp; Mainland
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
                Sharjah&apos;s licensing authorities span creative and research Free Zones, customs-controlled Designated Zones for distribution and logistics, and Sharjah Economic Development Department (SEDD) Mainland LLCs. Each zone carries distinct Corporate Tax, VAT, and statutory audit obligations.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                    <th scope="col" className="px-5 py-4 font-semibold text-[#070D19] w-[26%]">
                      Sharjah Jurisdiction / Scope
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#1B4332] w-[37%]">
                      Corporate Tax &amp; 5% VAT Regime (2026–2027)
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#070D19] w-[37%]">
                      Audit, Substance &amp; Statutory Filings
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                    <th scope="row" className="px-5 py-4 font-bold text-[#070D19]">
                      SHAMS &amp; SRTIP
                      <span className="block text-xs font-medium text-[#475569] mt-1">
                        Media, Creative, Consulting &amp; Tech Free Zones
                      </span>
                    </th>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Standard <strong className="text-[#070D19]">9% above AED 375,000</strong> taxable profit,{" "}
                      <strong className="text-[#1B4332]">0% Small Business Relief</strong> (≤ AED 3M annual revenue, extended to 2029), or{" "}
                      <strong className="text-[#1B4332]">0% QFZP</strong> for eligible B2B Free Zone / Qualifying Activity income within the 5% / AED 5M de minimis cap.
                    </td>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Mandatory <strong className="text-[#070D19]">audited IFRS financial statements under Ministerial Decision No. 84 of 2025</strong> if claiming 0% QFZP status (regardless of turnover); simplified IFRS records and annual EmaraTax election if claiming 0% SBR.
                    </td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                    <th scope="row" className="px-5 py-4 font-bold text-[#070D19]">
                      SAIF Zone &amp; Hamriyah Free Zone
                      <span className="block text-xs font-medium text-[#475569] mt-1">
                        Designated Zones — Trading, Logistics &amp; Distribution
                      </span>
                    </th>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Eligible for <strong className="text-[#1B4332]">0% QFZP</strong> on Qualifying Distribution, manufacturing, and logistics activities conducted in or from a UAE Designated Zone, alongside Designated Zone VAT rules for goods moving outside UAE customs territory.
                    </td>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Mandatory audited IFRS accounts under MD 84/2025 plus <strong className="text-[#070D19]">FTA Decision No. 6 of 2026</strong> requiring an independent auditor&apos;s <strong className="text-[#1B4332]">Agreed-Upon Procedures (AUP) report under ISRS 4400</strong> for Designated Zone distributors for tax periods starting on or after 1 January 2026.
                    </td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                    <th scope="row" className="px-5 py-4 font-bold text-[#070D19]">
                      Sharjah Mainland LLCs &amp; Sole Establishments
                      <span className="block text-xs font-medium text-[#475569] mt-1">
                        SEDD Commercial &amp; Professional Licences
                      </span>
                    </th>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      <strong className="text-[#070D19]">0% up to AED 375,000 profit / 9% above AED 375,000</strong> (or 0% Small Business Relief if revenue ≤ AED 3M through 2029), plus quarterly <strong className="text-[#070D19]">5% VAT Form 201</strong> returns once taxable supplies exceed AED 375,000.
                    </td>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Mandatory statutory IFRS audit under MD 84/2025 when annual revenue exceeds <strong className="text-[#070D19]">AED 50,000,000</strong>, or when requested by UAE corporate banks or for dividend distributions.
                    </td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                    <th scope="row" className="px-5 py-4 font-bold text-[#070D19]">
                      Record Retention &amp; EmaraTax Filings
                      <span className="block text-xs font-medium text-[#475569] mt-1">
                        Applies Across All Sharjah Zones
                      </span>
                    </th>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Mandatory <strong className="text-[#070D19]">EmaraTax Corporate Tax registration</strong> (avoiding the AED 10,000 late-registration fine) and annual Corporate Tax return submission within the <strong className="text-[#1B4332]">9-month filing window</strong> after financial year-end.
                    </td>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Statutory <strong className="text-[#070D19]">7-year accounting &amp; tax record retention</strong> under Article 56 of Federal Decree-Law No. 47 of 2022, backed by clean monthly double-entry IFRS ledgers.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Key Local Differentiator Highlight */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#1B4332]">
                  <Building2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#070D19]">
                  Headquartered Inside SHAMS
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Dias Accounting and Tax Consulting LLC operates under{" "}
                  <strong className="text-[#070D19]">SHAMS Licence 2646813.01</strong> at Sharjah Media City, led directly by Founder Glen Dias—giving Sharjah founders local desk familiarity without Big-4 hourly fees.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#1B4332]">
                  <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#070D19]">
                  ISRS 4400 AUP Readiness
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  For SAIF Zone and Hamriyah Free Zone distributors subject to{" "}
                  <strong className="text-[#070D19]">FTA Decision No. 6 of 2026</strong>, we structure inventory, customs bills of entry, and Designated Zone schedules ready for your independent auditor&apos;s ISRS 4400 AUP sign-off.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#1B4332]">
                  <Scale className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#070D19]">
                  SBR vs. 0% QFZP Modeling
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  We compare 0% Small Business Relief (extended to 2029) against 0% QFZP and standard 9% Corporate Tax before filing so SHAMS, SRTIP, and Mainland companies avoid unnecessary audit costs or 5-year disqualifications.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Fixed-Fee Sharjah Accounting & Tax Packages Table */}
        <section
          aria-labelledby="sharjah-packages-heading"
          className="bg-[#F8FAFC] py-14 lg:py-20 border-b border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-3xl space-y-2">
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                  Transparent Annual Retainers · Zero Per-Transaction Caps
                </span>
                <h2
                  id="sharjah-packages-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight"
                >
                  Fixed-Fee Sharjah Accounting &amp; Tax Packages
                </h2>
                <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
                  Every fixed-fee package for Sharjah Mainland, SHAMS, SAIF Zone, Hamriyah Free Zone, and SRTIP businesses includes{" "}
                  <strong className="text-[#070D19] font-semibold">Unlimited Transactions</strong>—no invoice tier surcharges or surprise hourly billing.
                </p>
              </div>
              <a
                href="/pricing"
                onClick={(e) => handleLinkClick(e, "/pricing")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#070D19] transition-colors shrink-0"
              >
                <span>View full pricing &amp; monthly options</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                    <th scope="col" className="px-5 py-4 font-semibold text-[#070D19]">
                      Package Tier
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#1B4332]">
                      Fixed Annual Fee
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#070D19]">
                      Transaction Volume
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#070D19]">
                      Included Sharjah Bookkeeping, VAT &amp; Corporate Tax Scope
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                    <th scope="row" className="px-5 py-4 font-bold text-[#070D19] whitespace-nowrap">
                      Business Starter
                    </th>
                    <td className="px-5 py-4 font-bold text-[#070D19] tabular-nums whitespace-nowrap">
                      AED 4,000/year (+ 5% VAT)
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                      Unlimited Transactions
                    </td>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Monthly IFRS bookkeeping in <strong className="text-[#070D19]">Zoho Books / Wafeq / Xero / QuickBooks</strong>, unlimited bank &amp; corporate card reconciliations, monthly P&amp;L &amp; Balance Sheet, and annual EmaraTax Corporate Tax filing with 0% Small Business Relief election.
                    </td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors align-top bg-[#1B4332]/[0.02]">
                    <th scope="row" className="px-5 py-4 font-bold text-[#1B4332] whitespace-nowrap">
                      Corporate Growth
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422] mt-0.5">
                        Most Popular for Sharjah SMEs
                      </span>
                    </th>
                    <td className="px-5 py-4 font-bold text-[#1B4332] tabular-nums whitespace-nowrap">
                      AED 6,000/year (+ 5% VAT)
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                      Unlimited Transactions
                    </td>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      Full monthly IFRS bookkeeping + <strong className="text-[#070D19]">quarterly 5% VAT Form 201</strong> preparation &amp; EmaraTax filing + <strong className="text-[#070D19]">annual UAE Corporate Tax filing</strong> (0% / 9%), input VAT recovery reviews, and 2027 UAE E-Invoicing readiness.
                    </td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                    <th scope="row" className="px-5 py-4 font-bold text-[#070D19] whitespace-nowrap">
                      Enterprise &amp; CFO
                    </th>
                    <td className="px-5 py-4 font-bold text-[#070D19] tabular-nums whitespace-nowrap">
                      AED 10,000/year (+ 5% VAT)
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                      Unlimited Transactions
                    </td>
                    <td className="px-5 py-4 text-[#334155] leading-relaxed">
                      <strong className="text-[#070D19]">QFZP &amp; Designated Zone audit readiness</strong> (MD 84/2025 audited IFRS working papers &amp; FTA Decision No. 6 of 2026 ISRS 4400 AUP coordination), 5% de minimis tracking, financial forecasting, and direct senior advisory.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 3x Clutch 2026 UAE Leader Accreditation Strip */}
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xs">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                  <ShieldCheck className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
                  <span>SHAMS Licence 2646813.01 · 3x Clutch 2026 UAE Leader</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#070D19] tracking-tight">
                  Award-Winning Sharjah &amp; UAE Accounting Consultancy Led by Glen Dias
                </h3>
                <p className="text-sm text-[#475569] leading-[1.65]">
                  {CLUTCH_AWARD_CAPTION} Every Sharjah Mainland, SHAMS, SAIF Zone, Hamriyah Free Zone, and SRTIP engagement is overseen by Founder Glen Dias at Dias Accounting and Tax Consulting LLC.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <PrestigeBadgeThumbnail onNavigate={navigate} />
                <ClutchAwardBadge size="md" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: 4 Visible Sharjah & SHAMS FAQs (Plain-Text HTML synced 1:1 with FAQPage JSON-LD) */}
        <section
          id="faqs"
          aria-labelledby="sharjah-faqs-heading"
          className="bg-[#FFFFFF] py-14 lg:py-20 border-b border-[#E2E8F0]"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-2">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                Sharjah &amp; SHAMS Tax Compliance FAQs
              </span>
              <h2
                id="sharjah-faqs-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight"
              >
                Frequently Asked Questions: Corporate Tax &amp; Accounting in Sharjah
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
                Direct answers for founders and finance teams operating in SHAMS, SAIF Zone, Hamriyah Free Zone, SRTIP, and Sharjah Mainland.
              </p>
            </div>

            <div className="space-y-5">
              {SHARJAH_SHAMS_FAQS.map((faq) => (
                <article
                  key={faq.question}
                  className="rounded-2xl bg-[#F8FAFC] text-[#070D19] border border-[#E2E8F0] p-6 sm:p-8"
                >
                  <div className="w-10 h-[2px] bg-[#C5A059] mb-4" aria-hidden="true" />
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#070D19] tracking-tight leading-snug mb-3">
                    {faq.question}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
                    {faq.answer}
                  </p>
                </article>
              ))}
            </div>

            {/* Related Internal Links */}
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-7 space-y-4">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#070D19]">
                Related UAE Tax &amp; Advisory Resources
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  {
                    href: "/pricing",
                    label: "Fixed-Fee UAE Accounting Packages (From AED 4,000/yr)",
                  },
                  {
                    href: "/small-business-tax-relief",
                    label: "0% Small Business Relief Guide (Extended to 2029)",
                  },
                  {
                    href: "/uae-tax-planner",
                    label: "2026–2027 UAE Corporate Tax Calculator",
                  },
                  {
                    href: "/uae-vat-calculator",
                    label: "UAE 5% VAT Calculator (Form 201)",
                  },
                  {
                    href: "/dividends-audit",
                    label: "5-Day Statutory Dividends Audit in Dubai & UAE",
                  },
                  {
                    href: "/tax-planning-difc",
                    label: "DIFC & DTEC Tax Planning (Dubai Entities)",
                  },
                ].map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href)}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1B4332] px-4 py-3 font-semibold text-[#070D19] hover:text-[#1B4332] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
                        <span>{link.label}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#C5A059] shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Closing Dual CTA Section */}
        <section className="bg-[#070D19] text-white py-14 lg:py-18">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#C5A059]">
              Dias Accounting and Tax Consulting LLC · SHAMS Licence 2646813.01
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Get Fixed-Fee Sharjah &amp; SHAMS Tax Compliance Without Hourly Surprises
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Speak directly with Founder Glen Dias on WhatsApp to confirm your EmaraTax registration, 0% Small Business Relief or QFZP eligibility, ISRS 4400 AUP readiness, and annual fixed-fee plan.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
              <a
                href={WHATSAPP_SHARJAH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[50px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] border border-[#C5A059]/40 text-white text-sm sm:text-base font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp +971 52 922 6958</span>
              </a>
              <a
                href="/uae-tax-planner"
                onClick={(e) => handleLinkClick(e, "/uae-tax-planner")}
                className="min-h-[50px] px-6 py-3 rounded-xl bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#070D19] text-sm sm:text-base font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Calculate Your 2026–2027 Tax</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <TaxAgentReviewStrip />
      </PageMainTransition>

      <PageFooter
        onNavigate={navigate}
        onOpenPrivacy={onOpenPrivacy}
        onOpenGooglePreferred={onOpenGooglePreferred}
      />
    </div>
  );
};

export default SharjahShamsTaxPage;
