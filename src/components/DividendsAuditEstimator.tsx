import React, { useMemo, useState } from "react";
import { Check, Clock, FileText, MessageCircle } from "lucide-react";

type Jurisdiction = "free-zone" | "difc" | "mainland";
type PayoutType = "annual" | "interim";

const JURISDICTION_LABELS: Record<Jurisdiction, string> = {
  "free-zone": "Free Zone",
  difc: "DIFC",
  mainland: "Mainland LLC",
};

const PAYOUT_LABELS: Record<PayoutType, string> = {
  annual: "Annual (Final)",
  interim: "Interim (Mid-Year)",
};

export const DividendsAuditEstimator: React.FC = () => {
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>("free-zone");
  const [payoutType, setPayoutType] = useState<PayoutType>("annual");

  const result = useMemo(() => {
    const baseDocs =
      jurisdiction === "difc"
        ? [
            "Latest trial balance & general ledger (IFRS)",
            "DIFC Articles of Association & shareholder register",
            "Board solvency statement (DIFC Companies Law)",
          ]
        : jurisdiction === "mainland"
          ? [
              "Latest trial balance & bank statements",
              "MOA confirming profit-sharing ratio & 10% legal reserve",
              "Draft AGM / shareholder resolution",
            ]
          : [
              "Latest trial balance & corporate bank statements",
              "Free Zone trade licence & shareholder register",
              "Draft board / shareholder distribution resolution",
            ];

    const docs =
      payoutType === "interim"
        ? [...baseDocs, "Year-to-date management P&L confirming realized interim profit"]
        : [...baseDocs, "Prior-year signed financials (retained earnings reconciliation)"];

    const timeline =
      payoutType === "interim"
        ? [
            { day: "Day 1–2", step: "YTD IFRS cut-off, accrual check & bank reconciliation" },
            { day: "Day 3–4", step: "Distributable profit & post-payout solvency review" },
            { day: "Day 5", step: "Signed interim audit report & bank clearance letter" },
          ]
        : [
            { day: "Day 1–2", step: "Trial balance audit & retained earnings tie-out" },
            { day: "Day 3–4", step: "10% statutory reserve & Article 23/36 CT check" },
            { day: "Day 5", step: "Signed statutory report, AGM pack & bank certificate" },
          ];

    const feeRange =
      jurisdiction === "difc"
        ? "AED 4,500 – AED 7,500"
        : jurisdiction === "mainland"
          ? "AED 3,500 – AED 6,500"
          : "AED 3,000 – AED 5,500";

    const whatsappText = encodeURIComponent(
      `Hi Glen, I need a 5-day ${PAYOUT_LABELS[payoutType]} dividends audit for a ${JURISDICTION_LABELS[jurisdiction]} company. Please share the exact fee quote and document checklist.`
    );

    return {
      docs,
      timeline,
      feeRange,
      whatsappUrl: `https://wa.me/971529226958?text=${whatsappText}`,
    };
  }, [jurisdiction, payoutType]);

  return (
    <div
      id="dividends-audit-estimator"
      className="mt-4 scroll-mt-24 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs overflow-hidden"
    >
      <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#856422]">
            Interactive Readiness Tool
          </span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#070D19] tracking-tight">
            5-Day Dividends Audit Readiness &amp; Fee Estimator
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332]">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          5 Business Days
        </span>
      </div>

      <div className="p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-[#070D19] uppercase tracking-wider">
              1. Jurisdiction
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(["free-zone", "difc", "mainland"] as Jurisdiction[]).map((key) => {
                const active = jurisdiction === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setJurisdiction(key)}
                    className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1B4332] border-[#1B4332] text-white"
                        : "bg-white border-[#CBD5E1] text-[#070D19] hover:border-[#1B4332]"
                    }`}
                  >
                    {JURISDICTION_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-[#070D19] uppercase tracking-wider">
              2. Distribution Type
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(["annual", "interim"] as PayoutType[]).map((key) => {
                const active = payoutType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPayoutType(key)}
                    className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1B4332] border-[#1B4332] text-white"
                        : "bg-white border-[#CBD5E1] text-[#070D19] hover:border-[#1B4332]"
                    }`}
                  >
                    {PAYOUT_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E2E8F0]">
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#070D19] inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#C5A059]" aria-hidden="true" />
              Required Checklist
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#475569]">
              {result.docs.map((doc) => (
                <li key={doc} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#070D19] inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C5A059]" aria-hidden="true" />
              Exact 5-Day Timeline
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#475569]">
              {result.timeline.map((item) => (
                <li key={item.day} className="flex items-start gap-2">
                  <span className="font-semibold text-[#1B4332] whitespace-nowrap min-w-[54px]">
                    {item.day}:
                  </span>
                  <span>{item.step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] font-medium text-[#64748B]">
              Indicative {JURISDICTION_LABELS[jurisdiction]} · {PAYOUT_LABELS[payoutType]} Fee
            </span>
            <span className="block font-display text-base font-bold text-[#070D19] tabular-nums">
              {result.feeRange} <span className="text-xs font-medium text-[#64748B]">(+ 5% VAT, scoped to ledger volume)</span>
            </span>
          </div>
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Send Checklist on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default DividendsAuditEstimator;
