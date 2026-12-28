import React, { useEffect } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  Cpu,
  FileCheck2,
  MessageCircle,
  Scale,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  buildFAQPageSchema,
  buildServiceSchema,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";
import { DIFC_DTEC_FAQS } from "../data/pageFaqs";
import ServicePageTemplate from "../components/hub/ServicePageTemplate";
import { ComplianceTable, ExecutiveCallout } from "../components/hub/ExecutivePrimitives";
import SameDayQuoteBox from "../components/SameDayQuoteBox";
import QuickSummaryBox from "../components/QuickSummaryBox";
import DifcQfzpEligibilityCheck from "../components/DifcQfzpEligibilityCheck";
import TaxAgentReviewStrip from "../components/TaxAgentReviewStrip";
import MonthlyPackageConversionStrip from "../components/MonthlyPackageConversionStrip";
import { ClutchAwardBadge, CLUTCH_AWARD_CAPTION } from "../components/ClutchBadges";
import { AwardTrustBar, PrestigeBadgeThumbnail } from "../components/PrestigeAwards";

interface PageProps {
  onNavigate?: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

export { DIFC_DTEC_FAQS };

const DIFC_CANONICAL_PATH = "/tax-planning-difc";
const DIFC_PAGE_URL = `https://diasuae.ae${DIFC_CANONICAL_PATH}`;
const DIFC_PAGE_TITLE = "DIFC Accounting & Tax Consultants: 0% QFZP Audit | DiasUAE";
const DIFC_PAGE_DESC =
  "Protect your 0% DIFC Corporate Tax rate. Check 5% de minimis limits, substance & mandatory IFRS audit rules with a 3x Clutch 2026 UAE Leader. Free review.";
const DIFC_FAQS_HEADING = "DIFC & DTEC Tax Compliance FAQs";

/**
 * Schema.org FAQPage JSON-LD structured data for /tax-planning-difc.
 * Mirrors all 4 visible FAQs (1 featured card + 3 accordion items) verbatim.
 */
export const DIFC_DTEC_FAQ_JSONLD = buildFAQPageSchema(
  DIFC_DTEC_FAQS,
  `${DIFC_PAGE_URL}#faqs`,
  {
    url: DIFC_PAGE_URL,
    name: DIFC_FAQS_HEADING,
    description: DIFC_PAGE_DESC,
  }
);

function renderHighlightedFaqAnswer(
  text: string,
  highlights: Array<{ phrase: string; className: string }>
): React.ReactNode {
  let parts: Array<string | React.ReactNode> = [text];
  highlights.forEach(({ phrase, className }, hIdx) => {
    const next: Array<string | React.ReactNode> = [];
    parts.forEach((part, pIdx) => {
      if (typeof part !== "string") {
        next.push(part);
        return;
      }
      const splitIndex = part.indexOf(phrase);
      if (splitIndex === -1) {
        next.push(part);
        return;
      }
      const before = part.slice(0, splitIndex);
      const after = part.slice(splitIndex + phrase.length);
      if (before) next.push(before);
      next.push(
        <strong key={`${hIdx}-${pIdx}`} className={className}>
          {phrase}
        </strong>
      );
      if (after) next.push(after);
    });
    parts = next;
  });
  return parts;
}

export const DifcDtecAccountingPage: React.FC<PageProps> = ({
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
      title: DIFC_PAGE_TITLE,
      description: DIFC_PAGE_DESC,
      canonicalPath: DIFC_CANONICAL_PATH,
      keywords:
        "Accounting Services DIFC, DIFC Corporate Tax Planning, 0% Qualifying Free Zone Person (QFZP) Compliance, 5% De Minimis Tracking, DIFC Dividend Audits, 5% UAE VAT Filing",
      ogType: "website",
    });

    upsertJsonLd(
      "page-service-jsonld",
      buildServiceSchema({
        name: DIFC_PAGE_TITLE,
        description: DIFC_PAGE_DESC,
        canonicalPath: DIFC_CANONICAL_PATH,
      })
    );

    upsertJsonLd("page-faq-jsonld", DIFC_DTEC_FAQ_JSONLD);
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: "DIFC & DTEC Tax Planning", path: DIFC_CANONICAL_PATH },
        ],
        `${DIFC_PAGE_URL}#breadcrumb`
      )
    );

    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      removeJsonLd("page-service-jsonld");
      removeJsonLd("page-faq-jsonld");
      removeJsonLd("page-breadcrumb-jsonld");
    };
  }, []);

  const currentPath = DIFC_CANONICAL_PATH;

  const jurisdictionSection = (
    <section className="bg-[#FFFFFF] py-16 lg:py-24 border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Dedicated DIFC Accounting & Bookkeeping H2 Section */}
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="max-w-3xl space-y-2.5">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              End-to-End DIFC Finance Desk · Unlimited Transactions
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight">
              DIFC Monthly Accounting, Bookkeeping &amp; Compliance Advisory (IFRS + DFSA Ready)
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
              DIFC holding companies, DFSA-regulated advisory firms, and prescribed companies cannot treat bookkeeping as an afterthought. Every retainer pairs monthly IFRS financial close with proactive 0% QFZP protection under Federal Decree-Law No. 47 of 2022.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-5 space-y-2">
              <h3 className="font-display text-base font-bold text-[#070D19]">
                Monthly IFRS Bookkeeping
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Double-entry multi-currency ledgers in Zoho Books, Xero, or QuickBooks with unlimited bank reconciliations, monthly P&amp;L, Balance Sheet, and board-ready DFSA reporting packs.
              </p>
            </div>
            <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-5 space-y-2">
              <h3 className="font-display text-base font-bold text-[#070D19]">
                5% De Minimis Monitoring
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Ongoing tracking of Qualifying vs. Non-Qualifying revenue under MD 229/2025 to stay strictly under the lower of 5% or AED 5,000,000—preventing automatic 5-year QFZP loss.
              </p>
            </div>
            <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-5 space-y-2">
              <h3 className="font-display text-base font-bold text-[#070D19]">
                Mandatory MD 84/2025 Audits
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Year-end statutory IFRS audit working papers, Trial Balance schedules, Transfer Pricing disclosures, and direct liaison with DIFC-approved auditors before filing deadlines.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-2xl space-y-2.5">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#856422]">
            Jurisdiction Specialization
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
            DIFC vs. DTEC Compliance Requirements
          </h2>
          <p className="text-[#475569] text-base leading-[1.65] max-w-[65ch]">
            Regulated financial firms in DIFC and venture-backed technology startups in DTEC (Dubai Silicon Oasis) face distinct reporting and economic substance expectations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-7 sm:p-8 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#0D1B2A]">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#0D1B2A]">
              DIFC (Dubai International Financial Centre)
            </h3>
            <p className="text-sm text-[#475569] leading-[1.65]">
              Common-law financial, holding, and advisory entities operating under DIFC Companies Law and DFSA oversight require rigorous full IFRS accounts, capital adequacy controls, and arm&apos;s-length intercompany documentation.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-[#334155]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" strokeWidth={2.25} />
                <span>Annual statutory audit preparation under DIFC Companies Law</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" strokeWidth={2.25} />
                <span>QFZP Qualifying Income mapping for treasury, holding &amp; advisory entities</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" strokeWidth={2.25} />
                <span>Interim &amp; final dividend audit certification for board resolutions</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-7 sm:p-8 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] flex items-center justify-center text-[#0D1B2A]">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#0D1B2A]">
              DTEC (Dubai Technology Entrepreneur Campus — DSO)
            </h3>
            <p className="text-sm text-[#475569] leading-[1.65]">
              SaaS ventures, AI companies, and e-commerce founders inside Dubai Silicon Oasis need clean monthly cloud accounting, R&amp;D capitalization, and optimal elections between 0% QFZP and Small Business Relief.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-[#334155]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" strokeWidth={2.25} />
                <span>Cloud ERP setup on Zoho Books, Xero, or QuickBooks Online</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" strokeWidth={2.25} />
                <span>Strategic assessment: 0% QFZP vs. Small Business Relief (AED 3M cap)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" strokeWidth={2.25} />
                <span>Monthly burn-rate, gross margin &amp; investor financial packets</span>
              </li>
            </ul>
          </div>
        </div>

        {/* DIFC 0% QFZP Conditions Comparison Table (MD 229/2025 & MD 84/2025) */}
        <div className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              2026–2027 Statutory QFZP Matrix · MD 229/2025 &amp; MD 84/2025
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A]">
              DIFC 0% QFZP Statutory Conditions &amp; Disqualification Rules
            </h3>
            <p className="text-sm text-[#475569] leading-[1.65]">
              Under Cabinet Decision No. 55 of 2023, Ministerial Decision No. 229 of 2025 (Qualifying &amp; Excluded Activities), and Ministerial Decision No. 84 of 2025 (Audited Financial Statements), DIFC and Free Zone companies must satisfy every condition each tax period.
            </p>
          </div>

          <ComplianceTable
            caption="DIFC 0% Qualifying Free Zone Person statutory conditions under MD 229/2025 and MD 84/2025"
            columns={[
              { key: "condition", label: "0% QFZP Condition" },
              { key: "requirement", label: "2026–2027 Statutory Requirement" },
              { key: "threshold", label: "Compliance Benchmark / Risk", highlight: true },
            ]}
            rows={[
              {
                condition: "01. Adequate Substance",
                requirement: "Maintain core income-generating activities (CIGA), qualified full-time staff, physical office premises, and adequate operating expenditure inside DIFC / UAE Free Zone.",
                threshold: "Verified DIFC / Free Zone CIGA",
              },
              {
                condition: "02. Qualifying vs. Excluded Activities (MD 229/2025)",
                requirement: "Derive Qualifying Income under Ministerial Decision No. 229 of 2025 (holding shares, HQ, treasury/financing, regulated wealth/fund management, B2B Free Zone services) while isolating Excluded Activities (transactions with natural persons, non-qualifying mainland services).",
                threshold: "0% CT on Qualifying Income",
              },
              {
                condition: "03. 5% / AED 5M De Minimis Cap",
                requirement: "Total non-qualifying revenue from Excluded Activities or non-qualifying mainland transactions must remain strictly within statutory de minimis limits.",
                threshold: "Lower of 5% revenue or AED 5,000,000",
              },
              {
                condition: "04. Mandatory Audited IFRS Financials (MD 84/2025)",
                requirement: "Prepare and maintain annual audited IFRS financial statements under Ministerial Decision No. 84 of 2025 (superseding MD 82/2023), alongside DIFC Companies Law & DFSA audit filings.",
                threshold: "Mandatory regardless of revenue",
              },
              {
                condition: "05. 5-Year Disqualification Risk",
                requirement: "Failing adequate substance, breaching the 5% / AED 5M de minimis cap, or failing to maintain audited IFRS financial statements terminates QFZP status automatically.",
                threshold: "9% CT for current + next 4 tax periods",
              },
            ]}
          />

          <ExecutiveCallout title="5-Year Disqualification Warning" accent="gold">
            Failing any single QFZP condition—including skipping audited IFRS financial statements under Ministerial Decision No. 84 of 2025 or breaching the 5% / AED 5,000,000 De Minimis cap—automatically disqualifies the entity from the 0% regime for the current period and the next 4 consecutive tax periods.
          </ExecutiveCallout>
        </div>

        {/* DIFC 0% QFZP vs. Standard 9% Mainland / Non-Qualifying Comparison Table */}
        <div className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              Jurisdiction &amp; Tax Structure Comparison · UAE 2026–2027
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
              DIFC 0% QFZP vs. Standard 9% Mainland / Non-Qualifying Comparison
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[68ch]">
              Compare Corporate Tax rates, adequate UAE substance, the 5% de minimis cap, mandatory IFRS audit rules, and the 5-year disqualification rule before filing on EmaraTax. Model your exact numbers in our{" "}
              <a
                href="/uae-tax-planner"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/uae-tax-planner");
                }}
                className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
              >
                free 2026–2027 UAE Corporate Tax Calculator
              </a>
              .
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] text-[#0D1B2A] shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                  <th scope="col" className="px-5 py-4 font-semibold text-[#475569]">
                    Compliance Factor
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold text-[#1B4332]">
                    DIFC 0% QFZP
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold text-[#0D1B2A]">
                    Standard 9% Mainland / Non-Qualifying
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Corporate Tax Rate
                  </td>
                  <td className="px-5 py-4 text-[#1B4332] font-semibold">
                    0% on Qualifying Income under Federal Decree-Law No. 47 of 2022 &amp; MD 229/2025 (9% on non-qualifying income within de minimis)
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    0% on taxable profit up to AED 375,000 · 9% above AED 375,000 (or 0% Small Business Relief if revenue ≤ AED 3M through 31 Dec 2029)
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Adequate Substance
                  </td>
                  <td className="px-5 py-4 text-[#0D1B2A] font-medium">
                    Mandatory core income-generating activities (CIGA), qualified full-time staff, physical office premises, and adequate operating expenditure in DIFC / Free Zone
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    No QFZP Free Zone substance restriction—Mainland and non-qualifying entities can operate freely across UAE Mainland &amp; international markets
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    5% De Minimis Cap
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Non-qualifying revenue must stay at or below the <strong className="text-[#0D1B2A] font-semibold">lower of 5% of total revenue or AED 5,000,000</strong> each tax period
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Not applicable—all commercial, B2C, and Mainland revenue streams are permitted without de minimis tracking
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Mandatory IFRS Audit Requirement
                  </td>
                  <td className="px-5 py-4 text-[#0D1B2A] font-medium">
                    Strictly mandatory annual audited IFRS financial statements under Ministerial Decision No. 84 of 2025 for ALL QFZPs regardless of revenue, plus DIFC / DFSA audit rules
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Mandatory under MD 84/2025 only if annual revenue exceeds AED 50,000,000, or when required by corporate banks or for a statutory dividends audit
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    5-Year Disqualification Rule
                  </td>
                  <td className="px-5 py-4 text-[#0D1B2A] font-medium">
                    Breaching substance, de minimis, or audit rules disqualifies 0% QFZP status for the current year plus the next 4 consecutive tax periods (5 years total at 9%)
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    No 5-year Free Zone penalty lock-in; standard 0%/9% bands apply continuously (and eligible entities ≤ AED 3M may elect 0% SBR)
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Best DiasUAE Package
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    <strong className="text-[#1B4332] font-semibold">Enterprise &amp; CFO (AED 10,000/year + 5% VAT)</strong> with unlimited transactions for 0% QFZP substance, 5% de minimis tracking &amp; audit readiness
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    <strong className="text-[#0D1B2A] font-semibold">Business Starter (AED 4,000/year)</strong> for SBR ≤ AED 3M, or <strong className="text-[#1B4332] font-semibold">Corporate Growth (AED 6,000/year)</strong> for quarterly 5% VAT Form 201 &amp; 9% CT (+ 5% VAT, unlimited transactions)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#475569] leading-relaxed">
              Distributing profits from a DIFC holding company or comparing fixed retainers? Explore our{" "}
              <a
                href="/dividends-audit"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/dividends-audit");
                }}
                className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
              >
                5-Day Statutory Dividends Audit in Dubai
              </a>
              , review our{" "}
              <a
                href="/pricing"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/pricing");
                }}
                className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
              >
                fixed-fee UAE accounting packages from AED 4,000/year
              </a>
              , or test your 0% QFZP exposure in the{" "}
              <a
                href="/uae-tax-planner"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/uae-tax-planner");
                }}
                className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
              >
                UAE Tax Planner
              </a>
              .
            </p>
          </div>
        </div>

        {/* AI Mode Comparison Table: 0% SBR vs. 0% QFZP vs. 9% Standard Corporate Tax */}
        <div className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              2026 UAE Tax Regime Comparison · DIFC &amp; DTEC
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
              0% Small Business Relief vs. 0% QFZP vs. 9% Standard Corporate Tax
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[65ch]">
              Choosing the right EmaraTax election protects DIFC financial firms and DTEC tech startups from unexpected 9% tax exposure and 5-year QFZP disqualifications.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] text-[#0D1B2A] shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                  <th scope="col" className="px-4 py-4 font-semibold text-[#475569]">
                    Criterion
                  </th>
                  <th scope="col" className="px-4 py-4 font-semibold text-[#856422]">
                    0% Small Business Relief (Revenue up to AED 3M)
                  </th>
                  <th scope="col" className="px-4 py-4 font-semibold text-[#1B4332]">
                    0% Qualifying Free Zone Person (QFZP)
                  </th>
                  <th scope="col" className="px-4 py-4 font-semibold text-[#0D1B2A]">
                    9% Standard UAE Corporate Tax
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Corporate Tax Rate
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#1B4332]">
                    0% (Taxable income treated as AED 0)
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#1B4332]">
                    0% on Qualifying Income (9% on non-qualifying)
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    0% on profit up to AED 375,000 · 9% above AED 375,000
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Revenue / Cap Rules
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Gross revenue ≤ AED 3,000,000 per period (extended through 31 Dec 2029)
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    No total revenue cap; non-qualifying revenue ≤ lower of 5% or AED 5,000,000
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Applies above AED 3M (non-QFZP) or for 5 tax periods after QFZP breach
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Audited IFRS Accounts
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Simplified CT return (note: DIFC/DTEC license rules may still require audit)
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A]">
                    Strictly mandatory annually regardless of revenue size
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Mandatory if revenue &gt; AED 50M or required by Free Zone authority
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Substance &amp; Transfer Pricing
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Clean IFRS books &amp; annual SBR election on EmaraTax
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Adequate Free Zone CIGA, qualified staff, premises &amp; arm&apos;s-length OECD TP
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Connected Person arm&apos;s-length benchmarking (Art. 36) &amp; full deductions
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Best Fit in DIFC / DTEC
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Early-stage DTEC SaaS startups &amp; advisory practices under AED 3M revenue
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    DIFC holding companies, treasury/HQ structures &amp; B2B Free Zone firms
                  </td>
                  <td className="px-4 py-4 text-[#475569]">
                    Mainland-heavy commercial revenue or companies carrying forward tax losses
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    DiasUAE Retainer
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                    From AED 4,000/year
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                    Enterprise &amp; CFO from AED 10,000/year
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Corporate Growth from AED 6,000/year
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Prominent 3x Clutch 2026 UAE Leader Recognition for Cross-Border & DIFC Entities */}
        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[0_8px_28px_-16px_rgba(13,27,42,0.06)]">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              3x Clutch 2026 UAE Leader · Cross-Border &amp; DIFC Tax Advisory
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D1B2A] tracking-tight">
              Top International Tax Law Firm — United Arab Emirates 2026 (Clutch)
            </h3>
            <p className="text-sm text-[#475569] leading-[1.65]">
              {CLUTCH_AWARD_CAPTION} Ideal for DIFC holding structures, DTEC tech scale-ups, and international founders navigating 0% QFZP rules, Transfer Pricing, and UAE Double Taxation Treaties.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <PrestigeBadgeThumbnail onNavigate={navigate} />
            <ClutchAwardBadge size="md" />
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <ServicePageTemplate
      currentPath={currentPath}
      breadcrumbName="DIFC & DTEC Accounting & Tax"
      eyebrow="DIFC & DTEC Compliance Practice"
      title="DIFC Corporate Tax Consultants: Protect Your 0% QFZP Status in 2026–2027"
      subtitle="One non-qualifying invoice over the 5% / AED 5M de minimis cap—or a missing statutory IFRS audit under MD 84/2025—triggers a 5-year loss of the 0% DIFC rate. Test your exposure and lock in fixed-fee DIFC compliance."
      heroTrustStrip="3x Clutch 2026 UAE Leader · 0% QFZP De Minimis & Substance Checks · Mandatory IFRS Audit Readiness · Fixed Retainers from AED 6,000/yr (+ 5% VAT)"
      heroActions={
        <>
          <a
            href="#difc-qfzp-check"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("difc-qfzp-check")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 shadow-xs"
          >
            <span>Run the 0% DIFC QFZP Eligibility Check</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>
          <a
            href="https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20would%20like%20to%20book%20a%20free%2010-minute%20DIFC%20Corporate%20Tax%20%26%200%25%20QFZP%20scope%20review."
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-5 py-3 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#0D1B2A] text-sm font-semibold text-[#0D1B2A] hover:text-[#1B4332] transition-colors inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-[#C5A059] shrink-0" />
            <span>Book a Free 10-Min DIFC Scope Review</span>
          </a>
        </>
      }
      heroTrustBar={<AwardTrustBar eager onNavigate={navigate} />}
      quickSummary={
        <>
          <QuickSummaryBox label="Quick Answer: How DIFC Companies Qualify for 0% Corporate Tax">
            Under <strong className="text-[#0D1B2A] font-semibold">Federal Decree-Law No. 47 of 2022</strong>, a DIFC company qualifies for{" "}
            <strong className="text-[#1B4332] font-semibold">0% UAE Corporate Tax</strong> as a Qualifying Free Zone Person (QFZP) by maintaining adequate UAE substance, earning Qualifying Income under{" "}
            <strong className="text-[#0D1B2A] font-semibold">Ministerial Decision No. 229 of 2025</strong>, staying within the{" "}
            <strong className="text-[#0D1B2A] font-semibold">5% / AED 5M de minimis cap</strong>, and preparing mandatory audited IFRS financial statements under{" "}
            <strong className="text-[#0D1B2A] font-semibold">Ministerial Decision No. 84 of 2025</strong>.
          </QuickSummaryBox>
          <DifcQfzpEligibilityCheck />
        </>
      }
      metadataStrip={[
        { label: "Qualifying Free Zone Rate", value: "0% QFZP on Qualifying Income" },
        { label: "De Minimis Ceiling", value: "Lower of 5% or AED 5,000,000" },
        { label: "Fixed-Fee Retainers", value: "From AED 4,000/year · Unlimited Txns" },
      ]}
      heroBottomSlot={
        <SameDayQuoteBox
          idPrefix="difc-quote"
          defaultJurisdiction="DIFC"
          defaultService="Fixed-Fee Accounting from AED 4,000/year"
        />
      }
      customTopSection={jurisdictionSection}
      bottomAttributionSlot={
        <>
          <MonthlyPackageConversionStrip onNavigate={navigate} />
          <TaxAgentReviewStrip />
        </>
      }
      deliverablesHeading="What's Included for DIFC & DTEC Entities"
      deliverablesSubheading="End-to-end financial reporting, quarterly VAT 201 returns, and annual EmaraTax Corporate Tax submissions without hourly billing surprises."
      deliverables={[
        {
          title: "Monthly IFRS Bookkeeping",
          description:
            "Double-entry general ledger maintenance, cloud invoice coding, and continuous bank reconciliation.",
          icon: <FileCheck2 className="w-5 h-5" />,
        },
        {
          title: "0% QFZP De Minimis Monitoring",
          description:
            "Quarterly tracking of qualifying vs. non-qualifying income to protect against 5-year disqualification.",
          icon: <ShieldCheck className="w-5 h-5" />,
        },
        {
          title: "Statutory Audit Dossier",
          description:
            "Complete IFRS trial balances, working papers, and direct coordination with approved DIFC/DSO auditors.",
          icon: <Scale className="w-5 h-5" />,
        },
        {
          title: "Interim & Final Dividend Audits",
          description:
            "Verified distributable reserves certification and board resolution packs under DIFC Companies Law.",
          icon: <TrendingUp className="w-5 h-5" />,
        },
        {
          title: "Quarterly 5% VAT Form 201",
          description:
            "Accurate reverse-charge accounting on cross-border software, input VAT recovery, and timely filing.",
          icon: <Building2 className="w-5 h-5" />,
        },
        {
          title: "Transfer Pricing & EmaraTax Filing",
          description:
            "Article 34 connected-person benchmarking, TP disclosure schedules, and annual CT submission.",
          icon: <Cpu className="w-5 h-5" />,
        },
      ]}
      processHeading="How We Deliver DIFC & DTEC Compliance"
      processSteps={[
        {
          number: "01",
          title: "Bookkeeping & Close",
          description:
            "Monthly IFRS double-entry ledgers, cloud invoice processing, and multi-currency bank reconciliations.",
        },
        {
          number: "02",
          title: "Quarterly VAT Filing",
          description:
            "Form VAT 201 computation, reverse-charge checks on international SaaS, and full input tax recovery.",
        },
        {
          number: "03",
          title: "Audit Dossier Prep",
          description:
            "Balance sheet schedules, working papers, and management representations ready for independent auditor sign-off.",
        },
        {
          number: "04",
          title: "EmaraTax Submission",
          description:
            "Annual Corporate Tax return with verified QFZP or SBR elections submitted ahead of statutory deadlines.",
        },
      ]}
      whoIsItForHeading="Who This Practice Serves"
      whoIsItForItems={[
        "DFSA-regulated advisory, wealth, and financial institutions registered in DIFC",
        "DIFC holding companies, SPVs, and family offices requiring dividend audit certification",
        "DTEC & Dubai Silicon Oasis SaaS, fintech, and venture-backed technology startups",
        "Free Zone entities verifying 0% QFZP substance, audited IFRS accounts, and Transfer Pricing",
      ]}
      regulatorySnapshot={{
        law: "Federal Decree-Law No. 47/2022, Cabinet Decision 55/2023 & DIFC Companies Law",
        authority: "FTA EmaraTax, DFSA, DIFC Authority & Dubai Silicon Oasis (DTEC)",
        deadline: "Audited IFRS accounts annually; Corporate Tax return within 9 months of year-end",
        plan: "Business Starter from AED 4,000/year | Enterprise & CFO from AED 10,000/year",
      }}
      faqsHeading={DIFC_FAQS_HEADING}
      customFaqSection={
        <div className="space-y-5">
          {DIFC_DTEC_FAQS.map((faq, idx) => (
            <article
              key={faq.question}
              className="rounded-2xl bg-[#FFFFFF] text-[#0D1B2A] border border-[#E2E8F0] p-6 sm:p-8 shadow-xs"
            >
              <div className="w-10 h-[2px] bg-[#C5A059] mb-4" aria-hidden="true" />
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D1B2A] tracking-tight leading-snug mb-3">
                {faq.question}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                {idx === 0
                  ? renderHighlightedFaqAnswer(faq.answer, [
                      {
                        phrase: "Federal Decree-Law No. 47 of 2022",
                        className: "text-[#0D1B2A] font-semibold",
                      },
                      {
                        phrase: "Ministerial Decision No. 229 of 2025",
                        className: "text-[#0D1B2A] font-semibold",
                      },
                      {
                        phrase: "Ministerial Decision No. 84 of 2025",
                        className: "text-[#0D1B2A] font-semibold",
                      },
                    ])
                  : faq.answer}
              </p>
              {idx === 0 && (
                <p className="mt-3 text-xs sm:text-sm text-[#475569]">
                  Compare all tiers on our{" "}
                  <a
                    href="/pricing"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/pricing");
                    }}
                    className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
                  >
                    Fixed-Fee UAE Accounting Packages
                  </a>{" "}
                  page or explore our{" "}
                  <a
                    href="/dividends-audit"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/dividends-audit");
                    }}
                    className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
                  >
                    5-Day Statutory Dividends Audit in Dubai
                  </a>{" "}
                  desk.
                </p>
              )}
            </article>
          ))}
        </div>
      }
      faqs={[]}
      relatedServices={[
        {
          label: "Dubai Free Zone Accounting & 0% Corporate Tax",
          path: "/dubai-free-zone-accounting-corporate-tax",
        },
        { label: "5-Day Statutory Dividends Audit in Dubai", path: "/dividends-audit" },
        { label: "Fixed-Fee Packages From AED 4,000/year", path: "/pricing" },
        { label: "2026 UAE Tax Calculator", path: "/uae-tax-planner" },
        { label: "Corporate Tax Advisory", path: "/services/corporate-tax-advisory" },
      ]}
      closingCta={{
        eyebrow: "DIFC & DTEC Specialist Desk",
        title: "Protect Your 0% QFZP Status Before Filing",
        description:
          "Book a confidential 15-minute review with our UAE-licensed accounting and tax specialists to verify your De Minimis ratio, IFRS audit readiness, and dividend compliance.",
        ctaLabel: "Book Free Consultation",
      }}
      onNavigate={navigate}
      onOpenAudit={onOpenAudit}
      onOpenPrivacy={onOpenPrivacy}
      onOpenGooglePreferred={onOpenGooglePreferred}
    />
  );
};

export default DifcDtecAccountingPage;
