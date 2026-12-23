import React, { useEffect } from "react";
import {
  ArrowRight,
  Building2,
  FileCheck2,
  Landmark,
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
import ServicePageTemplate from "../components/hub/ServicePageTemplate";
import { ComplianceTable, ExecutiveCallout } from "../components/hub/ExecutivePrimitives";
import SameDayQuoteBox from "../components/SameDayQuoteBox";
import QuickSummaryBox from "../components/QuickSummaryBox";
import DividendsAuditEstimator from "../components/DividendsAuditEstimator";
import TaxAgentReviewStrip from "../components/TaxAgentReviewStrip";
import MonthlyPackageConversionStrip from "../components/MonthlyPackageConversionStrip";
import { AwardTrustBar } from "../components/PrestigeAwards";

interface PageProps {
  onNavigate?: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

import {
  ALL_DIVIDEND_SCHEMA_FAQS,
  DIVIDENDS_ACCORDION_FAQS,
  DIVIDENDS_FEATURED_FAQ,
} from "../data/pageFaqs";

export { ALL_DIVIDEND_SCHEMA_FAQS };

const FEATURED_DIVIDEND_FAQ = DIVIDENDS_FEATURED_FAQ;
const DIVIDEND_FAQS = DIVIDENDS_ACCORDION_FAQS;

export const DividendsAuditPage: React.FC<PageProps> = ({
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
    const pageTitle = "Dividends Audit Dubai & UAE: 5-Day Turnaround | DiasUAE";
    const pageDesc =
      "Need a statutory dividends audit in Dubai, DIFC or UAE Free Zones? Verify distributable profits in 5 days. Interactive checklist, English & Russian support.";
    const canonicalPath = "/dividends-audit";
    const pageUrl = `https://diasuae.ae${canonicalPath}`;

    applyPageSEO({
      title: pageTitle,
      description: pageDesc,
      canonicalPath,
      keywords:
        "dividends audit dubai, interim and final dividends audit, DIFC statutory dividends audit, UAE mainland dividends audit, dividend distribution certification",
      ogType: "website",
    });

    upsertJsonLd(
      "page-service-jsonld",
      buildServiceSchema({
        name: pageTitle,
        description: pageDesc,
        canonicalPath,
      })
    );
    upsertJsonLd(
      "page-faq-jsonld",
      buildFAQPageSchema(ALL_DIVIDEND_SCHEMA_FAQS, `${pageUrl}#faqs`, {
        url: pageUrl,
        name: "UAE Dividend Distribution FAQs",
        description: pageDesc,
      })
    );
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: "Statutory Dividend Audit", path: canonicalPath },
        ],
        `${pageUrl}#breadcrumb`
      )
    );

    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      removeJsonLd("page-service-jsonld");
      removeJsonLd("page-faq-jsonld");
      removeJsonLd("page-breadcrumb-jsonld");
    };
  }, []);

  const statutoryFrameworkSection = (
    <section className="bg-[#FFFFFF] py-16 lg:py-24 border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <ExecutiveCallout
          title="Why Uncertified Dividend Withdrawals Trigger FTA & Legal Risk"
          accent="gold"
        >
          Distributing capital without audited distributable profits violates UAE Commercial Companies Law (Federal Decree-Law No. 32 of 2021) and can expose directors to personal liability. Under Article 36 of the UAE Corporate Tax Law, undocumented shareholder withdrawals risk reclassification as non-arm&apos;s-length remuneration or disallowed deductions.
        </ExecutiveCallout>

        <div className="max-w-2xl space-y-2.5">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#856422]">
            Statutory &amp; Tax Framework
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
            UAE Corporate Tax &amp; Commercial Law Rules on Dividends
          </h2>
          <p className="text-[#475569] text-base leading-[1.65] max-w-[65ch]">
            Lawful profit distributions combine Commercial Companies Law solvency rules with Decree-Law No. 47 exemptions.
          </p>
        </div>

        <ComplianceTable
          caption="UAE statutory and Corporate Tax treatment of dividends"
          columns={[
            { key: "provision", label: "Statutory Provision" },
            { key: "rule", label: "Legal Requirement & Tax Treatment" },
            { key: "benchmark", label: "Key Threshold", highlight: true },
          ]}
          rows={[
            {
              provision: "Distributable Profits Test",
              rule: "Dividends may only be paid from realized net profits and accumulated retained earnings verified by audited IFRS accounts.",
              benchmark: "Audited Financial Statements",
            },
            {
              provision: "Statutory Legal Reserve (Article 103)",
              rule: "UAE LLCs must allocate annual net profits into a non-distributable legal reserve until statutory cap is reached.",
              benchmark: "10% Annual Profit (Up to 50% Capital)",
            },
            {
              provision: "Participation Exemption (Article 23)",
              rule: "Dividends received from qualifying UAE or foreign shareholdings are 100% exempt from UAE Corporate Tax.",
              benchmark: "≥ 5% Ownership · 12 Months · ≥ 9% Foreign Tax",
            },
            {
              provision: "Withholding Tax (Article 45)",
              rule: "Outbound dividend remittances to resident founders or foreign parent companies attract zero UAE withholding tax.",
              benchmark: "0% Withholding Tax",
            },
            {
              provision: "Connected Persons (Article 36)",
              rule: "Owner salaries must reflect Fair Market Value (arm's length) to remain deductible and distinct from profit distributions.",
              benchmark: "Arm's-Length Benchmark",
            },
          ]}
        />

        {/* Fast-Track 3-Step Statutory Dividends Audit Timeline */}
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-10 text-[#0D1B2A] shadow-xs space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              Fast Statutory Sign-Off · 5-Business-Day Turnaround
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
              5-Business-Day Interim &amp; Final Dividends Audit Timeline
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-[68ch]">
              Our chartered audit and UAE-licensed tax consultancy team executes every <strong className="text-[#0D1B2A] font-semibold">DIFC &amp; UAE Mainland Statutory Dividends Audit</strong> on a guaranteed 5-business-day turnaround—accepted by Dubai Mainland DET, DIFC, DTEC, DMCC, SHAMS, and UAE Tier-1 corporate banks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: "Day 1",
                title: "Ledger & Reserves Check",
                description:
                  "Trial balance review, MOA interim/final dividend authorization check, and verification of realized retained earnings plus mandatory 10% statutory legal reserves under Article 103.",
              },
              {
                step: "Day 2–3",
                title: "IFRS Solvency Verification",
                description:
                  "Substantive IFRS testing of cash balances, payables, tax provisions (9% CT & 5% VAT), and post-distribution working capital solvency to protect directors from personal liability.",
              },
              {
                step: "Day 4–5",
                title: "Signed Statutory Report",
                description:
                  "Issuance of signed statutory audited financial statements, Board/AGM dividend resolution pack, and bank remittance clearance certificate for Emirates NBD, FAB, ADCB, or Mashreq.",
              },
            ].map((phase) => (
              <div
                key={phase.step}
                className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 flex flex-col justify-between space-y-3 shadow-xs"
              >
                <div className="space-y-2.5">
                  <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#856422] tabular-nums">
                    {phase.step}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0D1B2A] leading-snug">
                    {phase.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {phase.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#1B4332]">
                  UAE Commercial Law &amp; IFRS Compliant
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                zone: "Dubai Mainland LLCs",
                rule: "Federal Decree-Law No. 32/2021 (CCL) Art. 103 — 10% mandatory statutory legal reserve & AGM dividend resolution before wire release.",
              },
              {
                zone: "DIFC Entities & SPVs",
                rule: "DIFC Companies Law — realized profits, directors' solvency test, and audited IFRS financial statements for holding/regulated firms.",
              },
              {
                zone: "DMCC Free Zone",
                rule: "DMCC Authority annual audit mandate — signed IFRS accounts proving distributable retained earnings for corporate bank KYC clearance.",
              },
              {
                zone: "DTEC (DSO)",
                rule: "Dubai Silicon Oasis Authority — clean cloud IFRS trial balance, interim/final profit verification, and tax provision sign-off.",
              },
            ].map((item) => (
              <div
                key={item.zone}
                className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-4 space-y-1.5"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                  {item.zone}
                </p>
                <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                  {item.rule}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3" aria-label="Visual 5-Day Dividends Audit Process">
            {[
              { day: "Day 1", title: "Scope & MOA", desc: "Trial balance & legal reserve check" },
              { day: "Day 2", title: "IFRS Testing", desc: "Bank, AR/AP & profit verification" },
              { day: "Day 3", title: "Tax Provisions", desc: "9% CT, 5% VAT & solvency test" },
              { day: "Day 4", title: "Resolutions", desc: "Board / AGM packs & draft report" },
              { day: "Day 5", title: "Bank Sign-Off", desc: "Signed audit & remittance letter" },
            ].map((node, idx) => (
              <div
                key={node.day}
                className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] border-t-2 border-t-[#C5A059] p-4 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1B4332] text-white text-xs font-bold tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#856422] tabular-nums">
                    {node.day}
                  </span>
                </div>
                <p className="font-display text-sm font-bold text-[#070D19] mt-1">
                  {node.title}
                </p>
                <p className="text-xs text-[#475569] leading-snug">{node.desc}</p>
              </div>
            ))}
          </div>

          {/* 4-Step 5-Day Dividends Audit Checklist Table */}
          <div className="pt-4 space-y-4">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight">
              4-Step 5-Day Dividends Audit Checklist
            </h3>
            <p className="text-sm text-[#475569] leading-[1.65] max-w-[68ch]">
              Every interim or final profit distribution in Dubai Mainland, DIFC, or UAE Free Zones follows four auditable governance checkpoints before funds leave the corporate bank account.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] text-[#0D1B2A] shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                    <th scope="col" className="px-5 py-3.5 font-semibold text-[#475569]">
                      Checklist Step
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold text-[#1B4332]">
                      Turnaround
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold text-[#0D1B2A]">
                      Statutory Verification &amp; Deliverable
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      1. Retained Earnings Check
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                      Day 1
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Verify realized accumulated profits, confirm MOA authorization for interim/final payouts, and allocate the mandatory 10% statutory legal reserve (Article 103, up to 50% of share capital).
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      2. Interim / Annual IFRS Statements
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                      Days 2–3
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Prepare and audit IFRS Balance Sheet and Profit &amp; Loss statements with full 9% Corporate Tax and 5% VAT provisions, confirming post-distribution working-capital solvency.
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      3. Board / Shareholder Resolutions
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                      Day 4
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Execute formal Board &amp; AGM Dividend Resolutions, dividend vouchers, and signed statutory auditor clearance certificate for UAE corporate banks (ENBD, FAB, ADCB, Mashreq).
                    </td>
                  </tr>
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                      4. 7-Year Statutory Retention
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                      Day 5 &amp; Ongoing
                    </td>
                    <td className="px-5 py-4 text-[#475569]">
                      Archive signed audited IFRS accounts, resolutions, solvency certificates, and bank remittance records for at least 7 years to satisfy UAE Corporate Tax (Art. 56) &amp; Commercial Companies Law inspections.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Interim vs. Final Dividends Audit Comparison Table */}
        <div className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              Dividend Audit Comparison · UAE 2026
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
              Interim Dividends Audit vs. Final Dividends Audit
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[65ch]">
              Compare IFRS financial requirements, turnaround times, bank KYC sign-off, and 0% UAE dividend tax protection for mid-year vs. year-end shareholder distributions.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] text-[#0D1B2A] shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                  <th scope="col" className="px-5 py-4 font-semibold text-[#475569]">
                    Audit Factor
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold text-[#0D1B2A]">
                    Interim Dividends Audit
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold text-[#0D1B2A]">
                    Final Dividends Audit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Payout Timing
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Mid-year distribution (Q1, Q2, or Q3 realized profits before financial year-end)
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Post-year-end distribution approved at the Annual General Meeting (AGM)
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Required IFRS Financials
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Audited interim IFRS Balance Sheet, Profit &amp; Loss, retained earnings schedule &amp; MOA authorization check
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Full-year audited IFRS financial statements, 9% CT / 5% VAT tax provisions &amp; final retained earnings
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Typical Timeline
                  </td>
                  <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                    5 working days
                  </td>
                  <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                    5 working days
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Legal Reserve &amp; Solvency
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Post-payout liquidity &amp; working-capital solvency verification protecting directors under CCL
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Mandatory 10% Legal Reserve allocation (Article 103, up to 50% share capital) plus solvency sign-off
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                    Bank KYC &amp; 0% Dividend Tax Protection
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Signed bank clearance letter (ENBD, FAB, ADCB, Mashreq), 0% WHT (Art. 45) &amp; Art. 36 salary-vs-dividend defense
                  </td>
                  <td className="px-5 py-4 text-[#475569]">
                    Full audited AGM dossier for overseas/local bank remittance, 0% WHT &amp; Participation Exemption (Art. 23)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6">
            <p className="text-sm text-[#475569] leading-relaxed">
              Need ongoing DIFC or Free Zone IFRS bookkeeping ahead of distributions? Explore our{" "}
              <a
                href="/tax-planning-difc"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/tax-planning-difc");
                }}
                className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
              >
                DIFC Accounting &amp; 0% Free Zone Tax
              </a>{" "}
              practice, review our{" "}
              <a
                href="/services/corporate-tax-advisory"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/services/corporate-tax-advisory");
                }}
                className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
              >
                UAE 9% Corporate Tax Advisory
              </a>{" "}
              (Articles 23 &amp; 36), or view our{" "}
              <a
                href="/pricing"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/pricing");
                }}
                className="text-[#1B4332] hover:text-[#143326] underline underline-offset-2 font-semibold transition-colors"
              >
                Fixed-Fee UAE Accounting Packages from AED 4,000/year
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <ServicePageTemplate
      currentPath="/dividends-audit"
      breadcrumbName="Dividends Audit Dubai"
      eyebrow="5-Business-Day Turnaround · DIFC & UAE Mainland Statutory Dividends Audit"
      title="5-Day Statutory Dividends Audit in Dubai, DIFC & UAE Free Zones"
      subtitle="Distribute profits legally without director liability or bank compliance delays. Run our 30-second document & turnaround checker before moving funds—support available in English and Russian."
      heroTrustStrip="5 Business-Day Turnaround · Interim & Annual IFRS Verification · DIFC, DMCC, SHAMS & Mainland · Поддержка на русском (Аудит дивидендов в Дубае)"
      heroActions={
        <>
          <a
            href="#dividends-audit-estimator"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("dividends-audit-estimator")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 shadow-xs"
          >
            <span>Check Required Audit Documents (30s)</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>
          <a
            href="https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20would%20like%20to%20reserve%20a%205-day%20statutory%20dividends%20audit%20slot."
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-5 py-3 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#0D1B2A] text-sm font-semibold text-[#0D1B2A] hover:text-[#1B4332] transition-colors inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-[#C5A059] shrink-0" />
            <span>WhatsApp Glen Dias for 5-Day Slot</span>
          </a>
        </>
      }
      heroTrustBar={<AwardTrustBar eager onNavigate={navigate} />}
      quickSummary={
        <>
          <QuickSummaryBox label="Quick Answer: When Do Dubai & DIFC Companies Need a Dividends Audit?">
            Dubai Mainland LLCs, DIFC entities, and UAE Free Zone companies need a{" "}
            <strong className="text-[#0D1B2A] font-semibold">statutory dividends audit</strong> whenever distributing interim or final shareholder profits. Under UAE Commercial Companies Law (Federal Decree-Law No. 32/2021) and DIFC Companies Law, audited IFRS accounts certify realized retained earnings, mandatory 10% legal reserves, and post-payout solvency required by UAE banks and FTA compliance—delivered in{" "}
            <strong className="text-[#1B4332] font-semibold">5 business days</strong> by DiasUAE (SHAMS Licence 2646813.01, 3x Clutch 2026 UAE Leader).
          </QuickSummaryBox>
          <DividendsAuditEstimator />
        </>
      }
      metadataStrip={[
        { label: "Guaranteed Turnaround", value: "5 Business Days Statutory Sign-Off" },
        { label: "Scope & Coverage", value: "DIFC & UAE Mainland Statutory Dividends Audit" },
        { label: "Bank Clearance", value: "Accepted by ENBD, FAB, ADCB & Mashreq" },
      ]}
      heroBottomSlot={
        <SameDayQuoteBox
          idPrefix="dividends-quote"
          defaultJurisdiction="Dubai Mainland"
          defaultService="Dividends Audit"
        />
      }
      customTopSection={statutoryFrameworkSection}
      bottomAttributionSlot={
        <>
          <section
            aria-labelledby="ru-dividends-heading"
            lang="ru"
            className="bg-[#F8FAFC] py-12 border-b border-[#E2E8F0]"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] border-l-4 border-l-[#C5A059] p-6 sm:p-8 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2
                    id="ru-dividends-heading"
                    className="font-display text-xl sm:text-2xl font-bold text-[#070D19] tracking-tight"
                  >
                    Аудит дивидендов в Дубае и ОАЭ — за 5 рабочих дней
                  </h2>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#856422] shrink-0">
                    RU · EN · 5 рабочих дней
                  </span>
                </div>
                <p className="mt-3 text-sm sm:text-[15px] text-[#475569] leading-relaxed max-w-3xl">
                  Компании в Dubai Mainland, DIFC, DMCC и DTEC обязаны подтверждать распределяемую прибыль перед выплатой промежуточных или годовых дивидендов. Команда <strong className="text-[#070D19]">DiasUAE</strong> (SHAMS Licence 2646813.01) проводит проверку по МСФО (IFRS), расчёт обязательного 10% резерва и подготовку сертификата для банка за <strong className="text-[#1B4332]">5 рабочих дней</strong>.
                </p>
                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                    <h3 className="font-display text-sm font-bold text-[#070D19]">
                      Зачем нужен аудит распределяемой прибыли?
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                      По Федеральному указу-закону № 32/2021 и правилам DIFC выплата дивидендов возможна только из подтверждённой чистой прибыли после формирования 10% законного резерва и проверки платёжеспособности.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                    <h3 className="font-display text-sm font-bold text-[#070D19]">
                      Какой срок подготовки заключения?
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                      При наличии актуальной оборотной ведомости и банковских выписок полный аудит дивидендов и письмо для банков ОАЭ (ENBD, FAB, ADCB, Mashreq) выпускаются за 5 рабочих дней.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                    <h3 className="font-display text-sm font-bold text-[#070D19]">
                      Как получить расчёт и чек-лист?
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                      Напишите Глену Диасу в WhatsApp (+971 52 922 6958) для бесплатной 15-минутной консультации, списка документов и фиксированной стоимости.
                    </p>
                  </div>
                </div>
                <div className="mt-5">
                  <a
                    href="https://wa.me/971529226958?text=%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D1%81%D1%82%D0%B2%D1%83%D0%B9%D1%82%D0%B5%2C%20%D0%BD%D1%83%D0%B6%D0%B5%D0%BD%20%D0%B0%D1%83%D0%B4%D0%B8%D1%82%20%D0%B4%D0%B8%D0%B2%D0%B8%D0%B4%D0%B5%D0%BD%D0%B4%D0%BE%D0%B2%20%D0%B2%20%D0%94%D1%83%D0%B1%D0%B0%D0%B5."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C5A059] shrink-0" />
                    <span>WhatsApp: +971 52 922 6958 (RU / EN)</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
          <MonthlyPackageConversionStrip onNavigate={navigate} />
          <TaxAgentReviewStrip />
        </>
      }
      deliverablesHeading="What's Included in a Dividends Audit"
      deliverablesSubheading="Complete financial verification and corporate governance documentation required by shareholders, auditors, and UAE corporate banks."
      deliverables={[
        {
          title: "Distributable Profits Verification",
          description:
            "Audited validation of realized net profits, retained earnings, and post-distribution liquidity.",
          icon: <Scale className="w-5 h-5" />,
        },
        {
          title: "10% Legal Reserve Computation",
          description:
            "Accurate calculation and verification of statutory reserve allocations under Article 103.",
          icon: <ShieldCheck className="w-5 h-5" />,
        },
        {
          title: "Interim & Final Audit Reports",
          description:
            "Signed interim or annual IFRS financial statements supporting mid-year or year-end payouts.",
          icon: <FileCheck2 className="w-5 h-5" />,
        },
        {
          title: "Board & AGM Resolution Pack",
          description:
            "Structured shareholder resolutions, board minutes, and dividend distribution vouchers.",
          icon: <Building2 className="w-5 h-5" />,
        },
        {
          title: "Bank Remittance Certificate",
          description:
            "Signed auditor certification letters accepted by major UAE banks for domestic and overseas wires.",
          icon: <Landmark className="w-5 h-5" />,
        },
        {
          title: "Article 23 & 36 Tax Review",
          description:
            "Participation Exemption verification and arm's-length review of owner salary vs. dividend splits.",
          icon: <TrendingUp className="w-5 h-5" />,
        },
      ]}
      processHeading="Dividend Certification Workflow"
      processSteps={[
        {
          number: "01",
          title: "Balance Sheet Audit",
          description:
            "Verify net profits, retained earnings, and working capital solvency across your IFRS trial balance.",
        },
        {
          number: "02",
          title: "Statutory Reserve Check",
          description:
            "Confirm mandatory 10% legal reserve allocation and MOA authorization for interim or final payouts.",
        },
        {
          number: "03",
          title: "Governance Resolutions",
          description:
            "Draft shareholder AGM resolutions, board minutes, and dividend vouchers for corporate records.",
        },
        {
          number: "04",
          title: "Bank Clearance",
          description:
            "Issue signed auditor certificates enabling smooth corporate bank wire execution to shareholders.",
        },
      ]}
      whoIsItForHeading="Who Requires a Statutory Dividends Audit"
      whoIsItForItems={[
        "UAE Mainland LLCs and DIFC / Free Zone entities distributing annual or interim profits",
        "Holding companies repatriating dividends to overseas parent entities or non-resident founders",
        "Businesses requested by Emirates NBD, FAB, ADCB, or Mashreq to provide auditor dividend clearance",
        "Founders optimizing arm's-length owner salary vs. 0% dividend payouts under UAE Corporate Tax",
      ]}
      regulatorySnapshot={{
        law: "Federal Decree-Law No. 32/2021 (CCL) & Decree-Law No. 47/2022 (CT)",
        authority: "UAE Commercial Banks, DIFC / Free Zone Registrars & FTA",
        deadline: "Prior to passing shareholder distribution resolutions and bank wire transfers",
        plan: "Scoped standalone audit · Ongoing IFRS retainers from AED 4,000/year",
      }}
      faqsHeading="UAE Dividend Distribution FAQs"
      customFaqSection={
        <article className="rounded-2xl bg-[#FFFFFF] text-[#0D1B2A] border border-[#E2E8F0] p-6 sm:p-8 shadow-xs">
          <div className="w-10 h-[2px] bg-[#C5A059] mb-4" aria-hidden="true" />
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight leading-snug mb-3">
            {FEATURED_DIVIDEND_FAQ.question}
          </h3>
          <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
            A <strong className="text-[#0D1B2A] font-semibold">Dividends Audit Dubai</strong> or{" "}
            <strong className="text-[#0D1B2A] font-semibold">DIFC &amp; UAE Mainland Statutory Dividends Audit</strong> is required whenever a Dubai Mainland LLC, DIFC entity, or UAE Free Zone company distributes an{" "}
            <strong className="text-[#1B4332] font-semibold">Interim &amp; Final Dividends Audit</strong> payout, certifying realized distributable profits and{" "}
            <strong className="text-[#1B4332] font-semibold">10% legal reserves</strong> under UAE Commercial Companies Law, confirming post-payout solvency for UAE banks, and protecting{" "}
            <strong className="text-[#1B4332] font-semibold">0% Corporate Tax compliance</strong>.
          </p>
        </article>
      }
      faqs={DIVIDEND_FAQS}
      relatedServices={[
        { label: "DIFC Tax Planning & Compliance Services", path: "/tax-planning-difc" },
        { label: "Fixed-Fee Packages From AED 4,000/year", path: "/pricing" },
        { label: "UAE 9% Corporate Tax Advisory", path: "/services/corporate-tax-advisory" },
        { label: "Audit Readiness & Assurance", path: "/services/auditing-assurance" },
      ]}
      closingCta={{
        eyebrow: "Chartered Audit Engagement",
        title: "Certify Your Shareholder Dividends Without Delays",
        description:
          "Request a fixed-fee dividend audit and bank clearance dossier prepared by senior UAE chartered accountants.",
        ctaLabel: "Book Free Consultation",
      }}
      onNavigate={navigate}
      onOpenAudit={onOpenAudit}
      onOpenPrivacy={onOpenPrivacy}
      onOpenGooglePreferred={onOpenGooglePreferred}
    />
  );
};

export default DividendsAuditPage;
