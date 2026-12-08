import React, { useState } from "react";
import { ArrowRight, CheckSquare, FileCheck2, MessageCircle, Square } from "lucide-react";

interface TrcChecklistCtaBannerProps {
  onNavigate: (path: string) => void;
}

type ApplicantTierKey = "tax-registered" | "natural-person" | "legal-person";

interface TrcFeeTier {
  key: ApplicantTierKey;
  label: string;
  submissionFee: string;
  issuanceFee: string;
  totalFee: string;
  note: string;
}

const TRC_FEE_TIERS: TrcFeeTier[] = [
  {
    key: "tax-registered",
    label: "Tax-Registered Applicant (Active TRN)",
    submissionFee: "AED 50",
    issuanceFee: "AED 500",
    totalFee: "AED 550",
    note: "Companies or individuals holding an active UAE Corporate Tax or VAT TRN on EmaraTax.",
  },
  {
    key: "natural-person",
    label: "Non-Tax-Registered Natural Person",
    submissionFee: "AED 50",
    issuanceFee: "AED 1,000",
    totalFee: "AED 1,050",
    note: "UAE residents qualifying via the 183-day rule or 90-day home/employment test.",
  },
  {
    key: "legal-person",
    label: "Non-Tax-Registered Legal Person",
    submissionFee: "AED 50",
    issuanceFee: "AED 1,750",
    totalFee: "AED 1,800",
    note: "UAE Mainland or Free Zone companies operating for at least 1 year without a TRN.",
  },
];

const EMARATAX_DOC_CHECKLIST = [
  {
    id: "identity-license",
    label: "Passport, UAE Residence Visa & Emirates ID (Individuals) — or Trade License & MOA (Companies active ≥ 1 year)",
  },
  {
    id: "icp-report",
    label: "Certified ICP / GDRFA Entry & Exit Report verifying 183+ days (or 90-day domestic/treaty test) in the UAE",
  },
  {
    id: "tenancy-ejari",
    label: "Valid Ejari / Tawtheeq Tenancy Contract (residential lease or Free Zone / Mainland office lease)",
  },
  {
    id: "bank-statements",
    label: "6-Month Stamped UAE Bank Statements from a local UAE bank account",
  },
  {
    id: "ifrs-income",
    label: "Audited IFRS Financial Statements (Companies) or UAE Salary Certificate / Source-of-Income Proof (Individuals)",
  },
  {
    id: "emaratax-trn",
    label: "Active EmaraTax Portal Login & Corporate Tax / VAT TRN Certificate (for AED 550 tax-registered fee tier)",
  },
];

export const TrcChecklistCtaBanner: React.FC<TrcChecklistCtaBannerProps> = ({ onNavigate }) => {
  const [selectedTier, setSelectedTier] = useState<ApplicantTierKey>("legal-person");
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const activeTier =
    TRC_FEE_TIERS.find((tier) => tier.key === selectedTier) || TRC_FEE_TIERS[2];

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const whatsappText = encodeURIComponent(
    `Hi Glen, I am checking my UAE Tax Residency Certificate (TRC) eligibility (${activeTier.label} — FTA fee ${activeTier.totalFee}) and have ${checkedIds.length}/${EMARATAX_DOC_CHECKLIST.length} EmaraTax documents ready. Can DiasUAE assist with our TRC filing?`
  );

  return (
    <aside
      aria-label="Check Your TRC Fee and EmaraTax Document Checklist"
      className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] border-l-[4px] border-l-[#1B4332] p-6 sm:p-8 space-y-6 shadow-[0_8px_28px_-16px_rgba(13,27,42,0.08)]"
    >
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
          <FileCheck2 className="w-3.5 h-3.5 text-[#1B4332]" aria-hidden="true" />
          <span>2026 UAE FTA EmaraTax TRC Tool · DiasUAE</span>
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight">
          Check Your TRC Fee &amp; EmaraTax Document Checklist
        </h2>
        <p className="text-sm text-[#475569] leading-[1.65]">
          Confirm your official FTA Tax Residency Certificate (TRC) fee tier and tick off the mandatory EmaraTax documents below before submitting—so your application is approved without FTA rejections or delays.
        </p>
      </div>

      {/* Transparent FTA TRC Fee Table (Always visible in SSR HTML + Interactive Tier Selector) */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1B2A]">
          1. Select Your FTA Applicant Category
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
                  {tier.submissionFee} submission + {tier.issuanceFee} issuance
                </div>
                <p className="text-xs text-[#475569] leading-relaxed mt-2">
                  {tier.note}
                </p>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#64748B]">
          Note: Optional FTA hard-copy paper certificate costs an additional AED 250 per copy; digital PDF certificates are included in the issuance fee above.
        </p>
      </div>

      {/* Interactive EmaraTax Document Checklist */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1B2A]">
            2. Mandatory EmaraTax TRC Document Checklist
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
