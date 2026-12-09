import React, { useState } from "react";
import { ArrowRight, CheckSquare, FileCheck2, MessageCircle, Square } from "lucide-react";

interface TrcChecklistCtaBannerProps {
  onNavigate: (path: string) => void;
}

type TrcPurposeKey = "treaty" | "domestic";
type ApplicantTierKey = "tax-registered" | "natural-person" | "legal-person";

interface TrcPurposeOption {
  key: TrcPurposeKey;
  label: string;
  badge: string;
  legalBasis: string;
  summary: string;
  keyRequirement: string;
}

interface TrcFeeTier {
  key: ApplicantTierKey;
  label: string;
  submissionFee: string;
  reviewFee: string;
  totalFee: string;
  note: string;
}

const TRC_PURPOSE_OPTIONS: TrcPurposeOption[] = [
  {
    key: "treaty",
    label: "Tax Treaty TRC (Double Taxation Agreement)",
    badge: "DTA Relief",
    legalBasis: "UAE Double Taxation Avoidance Agreements (140+ countries)",
    summary:
      "Required by foreign tax authorities to claim reduced withholding tax or treaty residency relief under a specific UAE Double Taxation Agreement.",
    keyRequirement:
      "Requires 183+ days in the UAE (individuals) or ≥ 1 year active Trade License + audited IFRS financial statements (companies).",
  },
  {
    key: "domestic",
    label: "Domestic UAE TRC (Cabinet Decision No. 85 of 2022)",
    badge: "Domestic Law",
    legalBasis: "Cabinet Decision No. 85 of 2022 & Ministerial Decision No. 27 of 2023",
    summary:
      "Confirms domestic UAE tax residency status for local compliance, UAE banking KYC, or individuals qualifying via the 90-day permanent home / employment / business test.",
    keyRequirement:
      "Available to individuals meeting the 183-day rule OR 90-day UAE permanent place of residence + employment/business test, and UAE-incorporated legal persons.",
  },
];

const TRC_FEE_TIERS: TrcFeeTier[] = [
  {
    key: "tax-registered",
    label: "Tax-Registered Applicant (Active TRN)",
    submissionFee: "AED 50",
    reviewFee: "AED 500",
    totalFee: "AED 550",
    note: "AED 50 submission + AED 500 review/issuance fee for companies or individuals with an active UAE Corporate Tax or VAT TRN.",
  },
  {
    key: "natural-person",
    label: "Non-Tax-Registered Natural Person",
    submissionFee: "AED 50",
    reviewFee: "AED 1,000",
    totalFee: "AED 1,050",
    note: "AED 50 submission + AED 1,000 review/issuance fee for UAE residents without a TRN (183-day or 90-day domestic test).",
  },
  {
    key: "legal-person",
    label: "Non-Tax-Registered Legal Person",
    submissionFee: "AED 50",
    reviewFee: "AED 1,750",
    totalFee: "AED 1,800",
    note: "AED 50 submission + AED 1,750 review/issuance fee for UAE companies active ≥ 1 year without a TRN.",
  },
];

const EMARATAX_DOC_CHECKLIST = [
  {
    id: "identity-license",
    label:
      "Passport, UAE Residence Visa & Emirates ID (Individuals) — or UAE Trade License & MOA active ≥ 1 year (Companies)",
  },
  {
    id: "icp-report",
    label:
      "Certified ICP / GDRFA Entry & Exit Report confirming 183+ days (Treaty/Domestic) or 90-day UAE permanent home & employment test (Domestic TRC)",
  },
  {
    id: "tenancy-ejari",
    label:
      "Valid Ejari / Tawtheeq Tenancy Contract or Title Deed (residential lease for individuals or Free Zone / Mainland office lease for companies)",
  },
  {
    id: "bank-statements",
    label:
      "6-Month Stamped UAE Bank Statements from a licensed local UAE bank account",
  },
  {
    id: "ifrs-income",
    label:
      "Audited IFRS Financial Statements (Companies) or UAE Salary Certificate / Source-of-Income Proof (Individuals)",
  },
  {
    id: "emaratax-trn",
    label:
      "Active EmaraTax Portal Login & Corporate Tax / VAT TRN Certificate (unlocks the AED 50 + AED 500 tax-registered review fee tier)",
  },
];

export const TrcChecklistCtaBanner: React.FC<TrcChecklistCtaBannerProps> = ({
  onNavigate,
}) => {
  const [selectedPurpose, setSelectedPurpose] = useState<TrcPurposeKey>("treaty");
  const [selectedTier, setSelectedTier] = useState<ApplicantTierKey>("tax-registered");
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const activePurpose =
    TRC_PURPOSE_OPTIONS.find((item) => item.key === selectedPurpose) ||
    TRC_PURPOSE_OPTIONS[0];
  const activeTier =
    TRC_FEE_TIERS.find((tier) => tier.key === selectedTier) || TRC_FEE_TIERS[0];

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const whatsappText = encodeURIComponent(
    `Hi Glen, I am preparing an EmaraTax ${activePurpose.label} (${activeTier.label} — FTA fee ${activeTier.totalFee}: ${activeTier.submissionFee} submission + ${activeTier.reviewFee} review) and have ${checkedIds.length}/${EMARATAX_DOC_CHECKLIST.length} documents ready. Can DiasUAE assist with our TRC application?`
  );

  return (
    <aside
      aria-label="EmaraTax TRC Fee and Document Readiness Checklist"
      className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] border-l-[4px] border-l-[#1B4332] p-6 sm:p-8 space-y-6 shadow-[0_8px_28px_-16px_rgba(13,27,42,0.08)]"
    >
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
          <FileCheck2 className="w-3.5 h-3.5 text-[#1B4332]" aria-hidden="true" />
          <span>2026–2027 UAE FTA EmaraTax TRC Tool · DiasUAE</span>
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight">
          EmaraTax TRC Fee &amp; Document Readiness Checklist
        </h2>
        <p className="text-sm text-[#475569] leading-[1.65]">
          Compare Domestic vs. Treaty TRC rules, confirm your official FTA EmaraTax fee breakdown (AED 50 submission + AED 500–1,000 review fee for TRN holders &amp; individuals, or AED 1,750 for non-TRN companies), and tick off every required document before filing.
        </p>
      </div>

      {/* 1. Domestic vs. Treaty TRC Selector (Both options visible in SSR HTML) */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1B2A]">
          1. Compare Domestic vs. Treaty TRC Type
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TRC_PURPOSE_OPTIONS.map((option) => {
            const isSelected = option.key === selectedPurpose;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => setSelectedPurpose(option.key)}
                aria-pressed={isSelected}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
                  isSelected
                    ? "bg-[#FFFFFF] border-[#1B4332] ring-1 ring-[#1B4332]/20 shadow-xs"
                    : "bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0D1B2A] leading-snug">
                    {option.label}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#1B4332] shrink-0">
                    {option.badge}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-[#856422]">
                  {option.legalBasis}
                </p>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {option.summary}
                </p>
                <p className="text-xs text-[#0D1B2A] font-medium leading-relaxed pt-1 border-t border-[#F1F5F9]">
                  {option.keyRequirement}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Official FTA TRC Fee Breakdown */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1B2A]">
          2. Official EmaraTax Fee Breakdown (AED 50 Submission + Review Fee)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TRC_FEE_TIERS.map((tier) => {
            const isSelected = tier.key === selectedTier;
            return (
              <button
                key={tier.key}
                type="button"
                onClick={() => setSelectedTier(tier.key)}
                aria-pressed={isSelected}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#FFFFFF] border-[#1B4332] ring-1 ring-[#1B4332]/20 shadow-xs"
                    : "bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="text-xs font-semibold text-[#0D1B2A] leading-snug">
                  {tier.label}
                </div>
                <div className="mt-2 font-display text-lg font-bold text-[#1B4332] tabular-nums">
                  {tier.totalFee}
                </div>
                <div className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                  {tier.submissionFee} submission + {tier.reviewFee} review
                </div>
                <p className="text-xs text-[#475569] leading-relaxed mt-2">
                  {tier.note}
                </p>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#64748B]">
          Note: Digital PDF certificates are included in the FTA review/issuance fee above. Optional printed hard-copy certificates carry an additional AED 250 FTA fee per copy.
        </p>
      </div>

      {/* 3. Tickable EmaraTax Document Checklist */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1B2A]">
            3. Mandatory EmaraTax Document Checklist
          </p>
          <span className="text-xs font-semibold text-[#1B4332] tabular-nums">
            {checkedIds.length} of {EMARATAX_DOC_CHECKLIST.length} ready
          </span>
        </div>

        <ul className="space-y-2.5">
          {EMARATAX_DOC_CHECKLIST.map((item) => {
            const isChecked = checkedIds.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={isChecked}
                  className={`w-full text-left flex items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors cursor-pointer ${
                    isChecked
                      ? "bg-emerald-50/60 border-[#1B4332]/30 text-[#0D1B2A]"
                      : "bg-[#FFFFFF] border-[#E2E8F0] text-[#334155] hover:border-[#CBD5E1]"
                  }`}
                >
                  {isChecked ? (
                    <CheckSquare
                      className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span className="leading-snug">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Direct Action CTA Strip */}
      <div className="pt-2 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <a
          href={`https://wa.me/971529226958?text=${whatsappText}`}
          target="_blank"
          rel="noopener"
          className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 no-underline"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp Glen (+971 52 922 6958) for TRC Filing</span>
        </a>
        <a
          href="/pricing"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("/pricing");
          }}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#0D1B2A] text-[#0D1B2A] hover:text-[#1B4332] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 no-underline"
        >
          <span>Need Audited IFRS Books for TRC?</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
};

export default TrcChecklistCtaBanner;
