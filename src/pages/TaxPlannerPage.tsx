import React, { useEffect, useState } from "react";
import { ChevronRight, Info, Minus, Plus } from "lucide-react";
import PageNavigation from "../components/PageNavigation";
import PageFooter from "../components/PageFooter";
import PageMainTransition from "../components/PageMainTransition";
import UaeTaxCalculatorSuite from "../components/UaeTaxCalculatorSuite";
import { RelatedResources } from "../components/editorial/RelatedResources";
import { getRelatedResourcesForPath } from "../lib/internalLinks";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  buildFAQPageSchema,
  buildWebApplicationSchema,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";

interface TaxPlannerPageProps {
  onNavigate: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
  onToolStarted?: () => void;
  onResultViewed?: (result: { liability: number; sbr: boolean; netProfit: number }) => void;
  onResultSaved?: (lead: { name: string; email: string; phone: string }) => void;
  onCtaClicked?: (ctaType: string) => void;
  onWhatsAppClicked?: () => void;
}

export const TAX_PLANNER_FAQS = [
  {
    q: "Can my business elect for 0% Small Business Relief (SBR) in 2026?",
    a: "Yes. Under UAE Ministerial Decision No. 73 of 2023 (extended through December 31, 2029), taxable resident businesses with revenue up to AED 3,000,000 can elect for Small Business Relief. When elected, your taxable income is treated as AED 0, resulting in zero corporate tax liability. However, you must still maintain IFRS-compliant books and file your annual tax return on EmaraTax.",
  },
  {
    q: "How does the AED 375,000 statutory 0% threshold apply?",
    a: "Under Federal Decree-Law No. 47 of 2022, every UAE Mainland and non-QFZP resident business benefits from a 0% corporate tax rate on the first AED 375,000 of taxable net profit. Any taxable profit exceeding AED 375,000 is subject to the standard 9% rate. Note that QFZPs taxed on non-qualifying income do not receive the AED 375,000 0% band.",
  },
  {
    q: "How does the Free Zone De Minimis rule work for 0% QFZP status?",
    a: "To preserve Qualifying Free Zone Person (QFZP) 0% status on Qualifying Income, your Non-Qualifying Revenue must not exceed 5% of total revenue or AED 5,000,000 (whichever is lower). You must also maintain adequate UAE substance, prepare audited IFRS financial statements, and comply with arm's-length Transfer Pricing documentation.",
  },
  {
    q: "Which UAE business expenses are blocked from 5% Input VAT recovery on Form 201?",
    a: "Under UAE VAT Executive Regulation rules, 5% VAT paid on Client Entertainment & Hospitality and Motor Vehicles available for personal or mixed use is blocked (0% reclaimable) on FTA Form 201, even when a valid tax invoice is held. Commercial international flights are zero-rated (0% VAT).",
  },
  {
    q: "What is the penalty for late UAE Corporate Tax registration?",
    a: "Under Cabinet Decision No. 75 of 2023, the FTA imposes an automatic AED 10,000 administrative penalty for late Corporate Tax registration. However, under the FTA penalty waiver initiative, this penalty can be waived or refunded if your first Corporate Tax return is submitted within 7 months of the end of your first tax period.",
  },
];
const FAQ_ITEMS = TAX_PLANNER_FAQS;

export const TaxPlannerPage: React.FC<TaxPlannerPageProps> = ({
  onNavigate,
  onOpenAudit,
  onOpenPrivacy,
  onOpenGooglePreferred,
  onToolStarted,
  onResultViewed,
  onCtaClicked,
  onWhatsAppClicked,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [urlDefaultTab, setUrlDefaultTab] = useState<"corporate-tax" | "vat">("corporate-tax");

  useEffect(() => {
    const syncTabFromUrl = () => {
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      setUrlDefaultTab(tabParam === "vat" ? "vat" : "corporate-tax");
    };
    syncTabFromUrl();
    window.addEventListener("popstate", syncTabFromUrl);
    return () => window.removeEventListener("popstate", syncTabFromUrl);
  }, []);

  useEffect(() => {
    const pageTitle = "UAE Tax Calculator 2027: 9% Corporate Tax & 0% SBR Free";
    const pageDesc =
      "Free interactive UAE Tax 2027 calculator. Instantly test 9% Corporate Tax above AED 375k, 0% Small Business Relief (to 2029) & Free Zone QFZP in 30 seconds.";

    applyPageSEO({
      title: pageTitle,
      description: pageDesc,
      canonicalPath: "/uae-tax-planner",
      keywords:
        "UAE Corporate Tax Calculator 2026, 5% UAE VAT Calculator, Free Zone QFZP Calculator, Small Business Relief AED 3M, UAE VAT Input Recovery Tool, Dias Accounting",
    });
    upsertJsonLd(
      "page-webapp-jsonld",
      buildWebApplicationSchema({
        name: "2026 UAE Corporate Tax & 5% VAT Calculator",
        description: pageDesc,
        canonicalPath: "/uae-tax-planner",
      })
    );
    upsertJsonLd(
      "page-faq-jsonld",
      buildFAQPageSchema(
        FAQ_ITEMS.map((item) => ({ question: item.q, answer: item.a })),
        "https://diasuae.ae/uae-tax-planner#faqs"
      )
    );
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "2026 UAE Tax Calculator", path: "/uae-tax-planner" },
        ],
        "https://diasuae.ae/uae-tax-planner#breadcrumb"
      )
    );
    window.scrollTo({ top: 0, behavior: "instant" });
    if (onToolStarted) onToolStarted();
    return () => {
      removeJsonLd("page-webapp-jsonld");
      removeJsonLd("page-faq-jsonld");
      removeJsonLd("page-breadcrumb-jsonld");
    };
  }, [onToolStarted]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] font-sans text-[#0D1B2A] antialiased">
      <PageNavigation
        currentPath="/uae-tax-planner"
        onNavigate={onNavigate}
        onOpenAudit={onOpenAudit}
      />

      <PageMainTransition id="main-content">
        {/* Clean Centered Header (compact for immediate above-the-fold calculator visibility) */}
        <section className="bg-[#FFFFFF] pt-8 pb-6 lg:pt-10 lg:pb-7 border-b border-[#E2E8F0]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#475569] mb-3.5"
            >
              <button
                type="button"
                onClick={() => onNavigate("/")}
                className="hover:text-[#0D1B2A] transition-colors cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[#0D1B2A] font-semibold">UAE Tax 2027 Calculator</span>
            </nav>

            <h1
              className="font-display text-2xl sm:text-3xl lg:text-[38px] font-bold text-[#0D1B2A] tracking-tight leading-[1.14]"
              style={{ textWrap: "balance" } as React.CSSProperties}
            >
              Free UAE Tax 2027 Calculator — 9% Corporate Tax, 0% SBR &amp; Free Zone QFZP
            </h1>
            <p className="mt-2.5 text-[#475569] text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
              Enter your annual revenue and net profit to model your exact 2026–2027 EmaraTax bill in 30 seconds—no email gate, no sign-up, and updated for Small Business Relief through 2029 and 2027 e-invoicing waves.
            </p>
            <p className="mt-3.5 inline-block rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-2 text-xs sm:text-sm font-semibold text-[#1B4332] leading-relaxed shadow-xs">
              No Login Required · Updated for 2027 Laws &amp; Deadlines · Side-by-Side 9% vs. 0% SBR vs. 0% QFZP Output
            </p>
          </div>
        </section>

        {/* Guided Calculator Surface */}
        <section className="bg-[#F8FAFC] py-6 lg:py-8">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <UaeTaxCalculatorSuite
              defaultTab={urlDefaultTab}
              onNavigate={onNavigate}
              onResultViewed={onResultViewed}
              onCtaClicked={onCtaClicked}
              onWhatsAppClicked={onWhatsAppClicked}
            />

            {/* Crawlable Worked Examples Section */}
            <section
              aria-labelledby="how-uae-ct-calculated-heading"
              className="mt-8 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-5"
            >
              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
                  Step-by-Step AED Examples · Decree-Law No. 47
                </span>
                <h2
                  id="how-uae-ct-calculated-heading"
                  className="font-display text-xl sm:text-2xl font-bold text-[#070D19] tracking-tight"
                >
                  How UAE Corporate Tax Is Calculated in 2026–2027
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Under Federal Decree-Law No. 47 of 2022, your final EmaraTax liability depends on your revenue ceiling, taxable net profit above AED 375,000, and Free Zone QFZP eligibility.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                    1. 0% Small Business Relief (SBR)
                  </p>
                  <p className="text-xs text-[#475569] tabular-nums leading-relaxed">
                    Revenue: <strong className="text-[#070D19]">AED 2,400,000</strong><br />
                    Net Profit: <strong className="text-[#070D19]">AED 600,000</strong><br />
                    Article 21 SBR elected (&le; AED 3M cap, extended to 31 Dec 2029)
                  </p>
                  <p className="pt-2 border-t border-[#E2E8F0] font-display text-lg font-bold text-[#1B4332] tabular-nums">
                    Tax Due: AED 0
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#856422]">
                    2. 9% Mainland Above AED 375k
                  </p>
                  <p className="text-xs text-[#475569] tabular-nums leading-relaxed">
                    Revenue: <strong className="text-[#070D19]">AED 5,000,000</strong><br />
                    Net Profit: <strong className="text-[#070D19]">AED 1,000,000</strong><br />
                    (AED 1,000,000 &minus; AED 375,000) &times; 9%
                  </p>
                  <p className="pt-2 border-t border-[#E2E8F0] font-display text-lg font-bold text-[#070D19] tabular-nums">
                    Tax Due: AED 56,250
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                    3. 0% Free Zone QFZP
                  </p>
                  <p className="text-xs text-[#475569] tabular-nums leading-relaxed">
                    Qualifying Rev: <strong className="text-[#070D19]">AED 3,850,000</strong><br />
                    Non-Qualifying: <strong className="text-[#070D19]">AED 150,000 (3.75%)</strong><br />
                    Within 5% / AED 5M de minimis + MD 84/2025 audit
                  </p>
                  <p className="pt-2 border-t border-[#E2E8F0] font-display text-lg font-bold text-[#1B4332] tabular-nums">
                    0% on Qualifying Income
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#475569]">
                Check every 2027 change, e-invoicing wave, and penalty update in our{" "}
                <a
                  href="/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties");
                  }}
                  className="font-semibold text-[#1B4332] underline underline-offset-2"
                >
                  UAE Tax 2027 Guide: New Laws, Deadlines, E-Invoicing &amp; FTA Penalties &rarr;
                </a>
              </p>
            </section>

            {/* Visible 2027 Regulatory Summary Box */}
            <aside
              aria-labelledby="uae-tax-2027-changes-heading"
              className="mt-8 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] border-l-4 border-l-[#1B4332] p-6 sm:p-7 shadow-xs"
            >
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422] mb-1.5">
                2027 Statutory Update
              </span>
              <h2
                id="uae-tax-2027-changes-heading"
                className="font-display text-lg sm:text-xl font-bold text-[#070D19] tracking-tight mb-3"
              >
                What Changes for UAE Tax in 2027?
              </h2>
              <ul className="space-y-2.5 text-sm text-[#475569] leading-relaxed list-disc pl-5">
                <li>
                  <strong className="text-[#070D19] font-semibold">Mandatory Peppol E-Invoicing Rollout:</strong>{" "}
                  Phased B2B/B2G compliance begins <strong className="text-[#070D19]">1 Jan 2027</strong> (large businesses &ge; AED 50M revenue) and <strong className="text-[#070D19]">1 Jul 2027</strong> (SMEs &lt; AED 50M), requiring FTA-accredited ASP onboarding.
                </li>
                <li>
                  <strong className="text-[#070D19] font-semibold">IFRS for SMEs (3rd Edition):</strong>{" "}
                  Updated lease, revenue, and fair-value measurement standards take effect for annual periods beginning on or after 1 January 2027, impacting accounting profit baselines.
                </li>
                <li>
                  <strong className="text-[#070D19] font-semibold">Extended 0% Small Business Relief (Through 2029):</strong>{" "}
                  Eligible resident entities with revenue &le; AED 3,000,000 can continue electing 0% SBR on EmaraTax for tax periods ending on or before 31 December 2029.
                </li>
                <li>
                  <strong className="text-[#070D19] font-semibold">9-Month Corporate Tax Filing Deadlines:</strong>{" "}
                  Every registered Mainland and Free Zone company must still file its annual CT return within 9 months of financial year-end (e.g., 30 September for 31 December year-ends).
                </li>
              </ul>
              <p className="mt-4 text-sm text-[#475569]">
                Read the full breakdown in our{" "}
                <a
                  href="/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties");
                  }}
                  className="font-semibold text-[#1B4332] hover:text-[#143326] underline underline-offset-2"
                >
                  UAE Tax 2027 Guide: New Laws, Deadlines, E-Invoicing &amp; FTA Penalties &rarr;
                </a>
              </p>
            </aside>

            {/* Quiet Statutory Disclaimer */}
            <div className="mt-8 max-w-[760px] mx-auto flex items-start gap-2.5 text-xs text-[#64748B] leading-relaxed px-1">
              <Info className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" />
              <p>
                <strong className="font-semibold text-[#475569]">Disclaimer:</strong> Indicative estimate based on UAE
                Federal Decree-Law No. 47 of 2022 and UAE VAT Decree-Law No. 8 of 2017. Final tax positions depend on
                audited IFRS financial statements, connected-person adjustments, and valid FTA tax invoices.
              </p>
            </div>
          </div>
        </section>

        {/* Minimal FAQ Accordion */}
        <section className="bg-[#FFFFFF] py-16 lg:py-20 border-t border-[#E2E8F0]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
                2026 UAE Tax Rules &amp; FAQs
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#475569]">
                Key statutory thresholds, Free Zone QFZP requirements, and VAT recovery rules.
              </p>
            </div>

            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {FAQ_ITEMS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`planner-faq-panel-${idx}`}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full min-h-[56px] py-5 text-left flex items-center justify-between gap-4 cursor-pointer group"
                    >
                      <span className="font-semibold text-base text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                        {faq.q}
                      </span>
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[#475569] group-hover:text-[#0D1B2A] transition-colors"
                        aria-hidden="true"
                      >
                        {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </span>
                    </button>
                    <div
                      id={`planner-faq-panel-${idx}`}
                      aria-hidden={!isOpen}
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-5 pr-8 text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                          {faq.a}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Strategic UAE Tax & Compliance Internal Links (Max 3 Cards) */}
        <RelatedResources
          eyebrow="Next Steps After Your Estimate"
          heading="Turn Your Estimate Into Compliant Filings"
          items={getRelatedResourcesForPath("/uae-tax-planner")}
          onNavigate={onNavigate}
          background="neutral"
        />
      </PageMainTransition>

      <PageFooter
        onNavigate={onNavigate}
        onOpenPrivacy={onOpenPrivacy}
        onOpenGooglePreferred={onOpenGooglePreferred}
      />
    </div>
  );
};

export default TaxPlannerPage;
