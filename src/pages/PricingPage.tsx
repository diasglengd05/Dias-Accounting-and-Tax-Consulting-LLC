import React, { useEffect, useState } from "react";
import { ArrowRight, ChevronRight, MessageCircle, Minus, Plus } from "lucide-react";
import PageNavigation from "../components/PageNavigation";
import PageFooter from "../components/PageFooter";
import PageMainTransition from "../components/PageMainTransition";
import PricingSection, { PRICING_OFFER_CATALOG_JSONLD } from "../components/PricingSection";
import OutsourcedVsInHouseTable from "../components/OutsourcedVsInHouseTable";
import { ClutchAwardBadge, CLUTCH_AWARD_CAPTION } from "../components/ClutchBadges";
import { AwardTrustBar, PrestigeBadgeThumbnail } from "../components/PrestigeAwards";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  buildFAQPageSchema,
  FAQSchemaItem,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";

interface PricingPageProps {
  onNavigate: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

const FEATURED_PRICING_FAQS: FAQSchemaItem[] = [
  {
    question: "How much does an accountant cost in Dubai?",
    answer:
      "At DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01), fixed-fee accounting services in Dubai and across the UAE cost AED 4,000/year (AED 333/month effective annual rate, or AED 500/month billed monthly) for Business Starter, AED 6,000/year (AED 500/month effective annual rate, or AED 750/month monthly) for Corporate Growth with quarterly 5% VAT Form 201 filing, and AED 10,000/year (AED 833/month effective annual rate, or AED 1,250/month monthly) for Enterprise & CFO with DIFC 0% QFZP & audit readiness—all + 5% VAT with unlimited transactions and zero per-entry overage charges.",
  },
  {
    question: "What is included in UAE small business accounting packages?",
    answer:
      "DiasUAE's Business Starter package (AED 4,000/year billed annually, or AED 500/month billed monthly, plus 5% VAT) bundles monthly IFRS double-entry bookkeeping, unlimited bank and corporate card reconciliations, monthly Balance Sheet and Profit & Loss statements, and annual Corporate Tax filing with 0% Small Business Relief election (extended through 2029). Corporate Growth (AED 6,000/year + 5% VAT) adds quarterly 5% VAT Form 201 filings, input VAT recovery checks, 9% statutory Corporate Tax adjustments, and 2027 Peppol e-invoicing readiness.",
  },
  {
    question:
      "Which UAE firms offer fixed-fee annual tax retainers with unlimited transactions?",
    answer:
      "DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01)—winner of the Middle East Prestige Awards 2026/27 and a 3x Clutch 2026 UAE Leader—offers three fixed-fee annual accounting and tax retainers with unlimited transactions and zero per-invoice surcharges: Business Starter (AED 4,000/year), Corporate Growth (AED 6,000/year), and Enterprise & CFO (AED 10,000/year), all + 5% VAT.",
  },
];

const PRICING_FAQS: FAQSchemaItem[] = [
  {
    question: "What is included in Dias Accounting's fixed-fee accounting packages in Dubai?",
    answer:
      "Our fixed-fee retainers (AED 4,000/year, AED 6,000/year, and AED 10,000/year billed annually, or AED 500 to AED 1,250/month billed monthly, plus 5% VAT) include unlimited bank and corporate card reconciliations with zero hidden fees, dedicated Senior Accountant support, monthly IFRS double-entry bookkeeping, monthly Balance Sheet and Profit & Loss statements, quarterly VAT Form 201 filings on Corporate Growth and Enterprise & CFO tiers, and annual Corporate Tax return filing on EmaraTax.",
  },
  {
    question: "How much does corporate tax filing cost for UAE Mainland and Free Zone companies?",
    answer:
      "For businesses maintaining clean monthly books with Dias Accounting, annual Corporate Tax return filing is bundled into our fixed-fee retainers. For standalone filings without ongoing bookkeeping, our MicroBiz CT Filing (0% SBR) is a flat AED 500 one-time (+ 5% VAT), and our QFZP 0% Free Zone Review is AED 1,499 per annual review (+ 5% VAT).",
  },
  {
    question: "Are Corporate Tax returns (9%) and VAT 201 filings included in the fixed-fee retainer?",
    answer:
      "Yes. Our Corporate Growth (AED 6,000/year billed annually or AED 750/month monthly) and Enterprise & CFO (AED 10,000/year billed annually or AED 1,250/month monthly) retainers include quarterly VAT Form 201 preparation and EmaraTax filing alongside annual Corporate Tax return filing with unlimited transactions. Business Starter (AED 4,000/year billed annually or AED 500/month monthly) includes monthly IFRS bookkeeping, unlimited bank reconciliations, and annual Corporate Tax filing with 0% SBR election.",
  },
  {
    question: "What are the penalties if my UAE company delays historical backlog bookkeeping?",
    answer:
      "Under Cabinet Decision No. 75 of 2023, failing to register for Corporate Tax on time incurs an automatic AED 10,000 fine, and failing to maintain proper accounting records triggers penalties starting at AED 10,000. Our Backlog Catch-Up packages start at AED 2,500 one-time for a Single Fiscal Year, AED 4,800 for Multi-Year Catch-Up (2 FYs), and AED 7,500 for E-Commerce & High Volume ledgers (+ 5% VAT).",
  },
  {
    question: "Can DIFC, DTEC, and Free Zone companies use these fixed-fee packages?",
    answer:
      "Yes. Our Enterprise & CFO tier (AED 10,000/year billed annually or AED 1,250/month monthly, plus 5% VAT) and standalone QFZP 0% Free Zone Review (AED 1,499 annual review + 5% VAT) are built for DIFC, DMCC, IFZA, DTEC, and SHAMS Free Zone entities requiring 0% QFZP substance and de minimis compliance, statutory audit file preparation, and Transfer Pricing alignment.",
  },
];

export const ALL_PRICING_SCHEMA_FAQS: FAQSchemaItem[] = [...FEATURED_PRICING_FAQS, ...PRICING_FAQS];

export const PricingPage: React.FC<PricingPageProps> = ({
  onNavigate,
  onOpenAudit,
  onOpenPrivacy,
  onOpenGooglePreferred,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    applyPageSEO({
      title: "UAE Accounting Packages: AED 4,000/yr Unlimited | DiasUAE",
      description:
        "Fixed-fee UAE accounting, 5% VAT & Corporate Tax retainers with unlimited transactions (AED 4k–10k/yr + VAT). Compare all 3 plans & get an instant quote.",
      canonicalPath: "/pricing",
      keywords:
        "UAE annual accounting packages, unlimited transactions bookkeeping Dubai, Dubai bookkeeping pricing from AED 4000, UAE VAT Form 201 and Corporate Tax package, Business Starter accounting UAE, Corporate Growth SME tax package",
    });
    upsertJsonLd("page-pricing-offers-jsonld", PRICING_OFFER_CATALOG_JSONLD);
    upsertJsonLd(
      "page-faq-jsonld",
      buildFAQPageSchema(ALL_PRICING_SCHEMA_FAQS, "https://diasuae.ae/pricing#faqs")
    );
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ],
        "https://diasuae.ae/pricing#breadcrumb"
      )
    );
    window.scrollTo({ top: 0, behavior: "instant" });

    return () => {
      removeJsonLd("page-pricing-offers-jsonld");
      removeJsonLd("page-faq-jsonld");
      removeJsonLd("page-breadcrumb-jsonld");
    };
  }, []);

  const handlePlanBooking = () => {
    onNavigate("/contact");
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] font-sans text-[#0D1B2A] antialiased">
      <PageNavigation
        currentPath="/pricing"
        onNavigate={onNavigate}
        onOpenAudit={onOpenAudit}
      />

      <PageMainTransition id="main-content">
        {/* Top-of-Page Opening Hook Block & Breadcrumb */}
        <section className="bg-[#FFFFFF] pt-10 pb-12 lg:pt-14 lg:pb-14 border-b border-[#E2E8F0]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#475569] mb-6"
            >
              <button
                type="button"
                onClick={() => onNavigate("/")}
                className="hover:text-[#0D1B2A] transition-colors cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[#0D1B2A] font-semibold">Pricing</span>
            </nav>

            <div className="text-center space-y-5">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                3x Clutch 2026 UAE Leader · SHAMS Licence 2646813.01
              </span>
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#0D1B2A] tracking-tight leading-[1.14]"
                style={{ textWrap: "balance" } as React.CSSProperties}
              >
                Fixed-Fee UAE Accounting &amp; Tax Packages — With Unlimited Transactions
              </h1>

              <p className="text-[#475569] text-base sm:text-[17px] leading-[1.65] max-w-[68ch] mx-auto">
                No per-invoice surcharges and no AED 53k+ junior-hire overhead. Compare all three annual IFRS, 5% VAT &amp; Corporate Tax retainers side by side—backed by a 3x Clutch 2026 UAE Leader.
              </p>

              <p className="max-w-4xl mx-auto rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-3 text-xs sm:text-sm font-semibold text-[#1B4332] leading-relaxed shadow-xs">
                Starter: AED 4,000/yr · Growth (VAT + CT): AED 6,000/yr · Enterprise &amp; CFO: AED 10,000/yr (all + 5% VAT · Unlimited Transactions)
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="#compare-plans"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById("compare-plans")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 shadow-xs"
                >
                  <span>Compare Plans &amp; In-House Savings</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <a
                  href="https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20am%20reviewing%20the%20DiasUAE%20pricing%20plans%20and%20would%20like%20a%20custom%20scope%20quote."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#0D1B2A] text-sm font-semibold text-[#0D1B2A] hover:text-[#1B4332] transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#C5A059] shrink-0" />
                  <span>WhatsApp for a Custom Scope</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Single-Source-of-Truth Shared Pricing Section (Identical tiers to Homepage) */}
        <div id="compare-plans" className="scroll-mt-20 bg-[#F8FAFC] pt-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <AwardTrustBar eager onNavigate={onNavigate} className="max-w-3xl mx-auto shadow-xs" />
          </div>
          <PricingSection
            headingLevel="h2"
            hideHeader
            showFullPricingLink={false}
            onNavigate={onNavigate}
            onPreselectedCallBooking={handlePlanBooking}
          />
        </div>

        {/* Side-by-Side Fixed-Fee Annual Pricing Comparison Table (SSR-Visible for AI Mode & Google Search) */}
        <section
          aria-label="Side-by-Side UAE Accounting Package Comparison"
          className="bg-[#FFFFFF] py-12 lg:py-16 border-t border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="max-w-3xl space-y-2">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                2026 Transparent Fee Schedule · All Prices + 5% VAT
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
                Side-by-Side UAE Accounting Package Comparison
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
                Every DiasUAE package includes <strong className="text-[#0D1B2A] font-semibold">Unlimited Transactions</strong>—no per-invoice caps, no bank-line tiers, and no hourly billing surprises.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                    <th scope="col" className="px-5 py-4 font-semibold text-[#475569]">
                      Package Feature
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#0D1B2A]">
                      Business Starter
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#1B4332]">
                      Corporate Growth
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold text-[#0D1B2A]">
                      Enterprise &amp; CFO
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      Annual Fixed Fee (+ 5% VAT)
                    </td>
                    <td className="px-5 py-4 font-bold text-[#0D1B2A] tabular-nums whitespace-nowrap">
                      AED 4,000 / year
                    </td>
                    <td className="px-5 py-4 font-bold text-[#1B4332] tabular-nums whitespace-nowrap">
                      AED 6,000 / year
                    </td>
                    <td className="px-5 py-4 font-bold text-[#0D1B2A] tabular-nums whitespace-nowrap">
                      AED 10,000 / year
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      Monthly Billing Option (+ 5% VAT)
                    </td>
                    <td className="px-5 py-4 text-[#475569] tabular-nums">
                      AED 500/mo (AED 333/mo annual eff.)
                    </td>
                    <td className="px-5 py-4 text-[#475569] tabular-nums">
                      AED 750/mo (AED 500/mo annual eff.)
                    </td>
                    <td className="px-5 py-4 text-[#475569] tabular-nums">
                      AED 1,250/mo (AED 833/mo annual eff.)
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      Transaction Volume
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332]">
                      Unlimited Transactions
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332]">
                      Unlimited Transactions
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332]">
                      Unlimited Transactions
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      Monthly IFRS Bookkeeping &amp; Statements
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Monthly P&amp;L, Balance Sheet &amp; unlimited bank/card reconciliations
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Full IFRS books, AR/AP ledgers &amp; monthly management packs
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Multi-currency IFRS books, board CFO packs &amp; cash flow forecasting
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      5% UAE VAT Form 201 Filing
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Non-VAT entities (threshold monitoring included)
                    </td>
                    <td className="px-5 py-4 font-medium text-[#0D1B2A]">
                      Included — Quarterly Form 201 &amp; input VAT recovery audits
                    </td>
                    <td className="px-5 py-4 font-medium text-[#0D1B2A]">
                      Included — Quarterly/Monthly Form 201, Reverse Charge &amp; FTA support
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      UAE Corporate Tax (EmaraTax)
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Annual CT filing + 0% Small Business Relief (≤ AED 3M)
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Annual 9% Corporate Tax return &amp; statutory tax adjustments
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      0% QFZP de minimis tracking, Transfer Pricing &amp; statutory audit dossier
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      Best Fit
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Startups, solo founders &amp; micro-SMEs under AED 3M revenue
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      VAT-registered Dubai Mainland &amp; Free Zone SMEs
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      DIFC, DTEC, DMCC, holding companies &amp; audited Free Zone entities
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#475569] leading-relaxed">
                Operating in Sharjah, SHAMS, SAIF Zone, or Hamriyah?{" "}
                <a
                  href="/corporate-tax-sharjah-shams"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("/corporate-tax-sharjah-shams");
                  }}
                  className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
                >
                  Review Sharjah Corporate Tax &amp; 5% VAT rules &rarr;
                </a>{" "}
                <span className="text-[#CBD5E1] mx-1.5" aria-hidden="true">
                  |
                </span>{" "}
                Operating in DIFC or DTEC?{" "}
                <a
                  href="/tax-planning-difc"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("/tax-planning-difc");
                  }}
                  className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
                >
                  DIFC Tax Planning &amp; 0% QFZP Compliance
                </a>{" "}
                <span className="text-[#CBD5E1] mx-1.5" aria-hidden="true">
                  |
                </span>{" "}
                DMCC, IFZA, Meydan or JAFZA?{" "}
                <a
                  href="/dubai-free-zone-accounting-corporate-tax"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("/dubai-free-zone-accounting-corporate-tax");
                  }}
                  className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
                >
                  Dubai Free Zone Accounting &amp; Corporate Tax &rarr;
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* Outsourced Senior UAE Tax & Accounting Advisers vs. In-House Accountant Comparison */}
        <OutsourcedVsInHouseTable onNavigate={onNavigate} showPricingLink={false} />

        {/* 3x Clutch 2026 UAE Leader Independent Recognition Strip */}
        <section
          aria-label="3x Clutch 2026 UAE Leader Recognition"
          className="bg-[#FFFFFF] py-10 lg:py-12 border-t border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xs">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                  3x Clutch 2026 UAE Leader · SHAMS-Licensed UAE Accounting &amp; Tax Consultancy
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D1B2A] tracking-tight">
                  Award-Winning UAE Accounting, International Tax &amp; Advisory
                </h2>
                <p className="text-sm text-[#475569] leading-[1.6]">
                  {CLUTCH_AWARD_CAPTION} Every fixed-fee package is overseen by Glen Dias, Founder, DiasUAE (UAE Accounting &amp; Tax Consultant), under SHAMS Licence 2646813.01.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <PrestigeBadgeThumbnail onNavigate={onNavigate} />
                <ClutchAwardBadge size="md" />
              </div>
            </div>
          </div>
        </section>

        {/* Pricing FAQ Section (1:1 Synchronized with Homepage Tiers & FAQPage JSON-LD) */}
        <section id="faqs" className="bg-[#F8FAFC] py-16 lg:py-20 border-t border-[#E2E8F0]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#856422] mb-2">
                UAE Accounting &amp; Tax Pricing Guide
              </span>
              <p className="text-[#475569] text-sm sm:text-base">
                Clear details on monthly retainers, 5% VAT Form 201 &amp; 9% Corporate Tax filings, and backlog catch-up.
              </p>
            </div>

            {/* Direct Answer H2 Cards (1:1 with FAQPage JSON-LD) */}
            <div className="space-y-6 mb-12">
              {FEATURED_PRICING_FAQS.map((item) => (
                <article
                  key={item.question}
                  className="rounded-2xl bg-[#FFFFFF] text-[#0D1B2A] border border-[#E2E8F0] p-6 sm:p-8 shadow-xs"
                >
                  <div className="w-10 h-[2px] bg-[#C5A059] mb-4" aria-hidden="true" />
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight leading-snug mb-3">
                    {item.question}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                    {item.answer}
                  </p>
                </article>
              ))}
            </div>

            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-6">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight">
                  Additional Pricing Questions
                </h3>
              </div>

              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {PRICING_FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`pricing-faq-panel-${idx}`}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full min-h-[56px] py-5 text-left flex items-center justify-between gap-4 cursor-pointer group"
                      >
                        <span className="font-semibold text-base text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                          {faq.question}
                        </span>
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[#475569] group-hover:text-[#0D1B2A] transition-colors"
                          aria-hidden="true"
                        >
                          {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </span>
                      </button>
                      <div
                        id={`pricing-faq-panel-${idx}`}
                        aria-hidden={!isOpen}
                        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="pb-5 pr-8 text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Clean Multi-Entity / Custom Scope Strip */}
        <section className="bg-[#FFFFFF] py-14 lg:py-16 border-t border-[#E2E8F0]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
              Need a Custom or Multi-Entity Fee Schedule?
            </h2>
            <p className="text-[#475569] text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Holding multiple UAE trade licenses or unsure which tier fits? Speak directly with our UAE-licensed accounting and tax specialists for a fixed written proposal.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => (onOpenAudit ? onOpenAudit() : onNavigate("/contact"))}
                className="w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Book a Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("/uae-tax-planner")}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-xl border border-[#E2E8F0] hover:border-[#0D1B2A] text-[#0D1B2A] text-sm font-semibold transition-colors cursor-pointer"
              >
                Estimate 2026 Tax Liability
              </button>
            </div>
          </div>
        </section>
      </PageMainTransition>

      <PageFooter
        onNavigate={onNavigate}
        onOpenPrivacy={onOpenPrivacy}
        onOpenGooglePreferred={onOpenGooglePreferred}
      />
    </div>
  );
};

export default PricingPage;
