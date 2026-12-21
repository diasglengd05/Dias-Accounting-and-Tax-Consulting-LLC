import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";

type Answer = "yes" | "no";

export const DifcQfzpEligibilityCheck: React.FC = () => {
  const [qualifyingActivity, setQualifyingActivity] = useState<Answer>("yes");
  const [deMinimisOk, setDeMinimisOk] = useState<Answer>("yes");
  const [auditedIfrs, setAuditedIfrs] = useState<Answer>("yes");

  const status = useMemo(() => {
    const yesCount = [qualifyingActivity, deMinimisOk, auditedIfrs].filter(
      (a) => a === "yes"
    ).length;

    if (yesCount === 3) {
      return {
        tone: "emerald" as const,
        label: "Likely Eligible for 0% DIFC QFZP Rate",
        note: "Your entity appears aligned with Ministerial Decision No. 229 & No. 84 of 2025. Lock in quarterly 5% de minimis monitoring and audited IFRS documentation to defend the 0% claim on EmaraTax.",
      };
    }

    if (deMinimisOk === "no" || auditedIfrs === "no") {
      return {
        tone: "gold" as const,
        label: "High Risk — 5-Year Loss of 0% DIFC Rate",
        note: "Breaching the 5% / AED 5M non-qualifying revenue ceiling or failing to maintain audited IFRS financial statements under MD 84/2025 triggers disqualification from 0% QFZP for the current tax period plus 4 subsequent years.",
      };
    }

    return {
      tone: "gold" as const,
      label: "Review Needed — Non-Qualifying Income Exposure",
      note: "Income outside Qualifying Activities (e.g., general consulting to UAE Mainland clients) is taxed at 9% and counts against your 5% / AED 5M de minimis cap. Run a quick scope review before issuing FY invoices.",
    };
  }, [qualifyingActivity, deMinimisOk, auditedIfrs]);

  const whatsappUrl = `https://wa.me/971529226958?text=${encodeURIComponent(
    `Hi Glen, I ran the 0% DIFC QFZP Eligibility Check:\n- Qualifying Activity: ${qualifyingActivity === "yes" ? "Yes" : "No / Unsure"}\n- Non-Qualifying Revenue <= 5%/AED 5M: ${deMinimisOk === "yes" ? "Yes" : "No / Unsure"}\n- Audited IFRS Statements (MD 84/2025): ${auditedIfrs === "yes" ? "Yes" : "No / Planning"}\nResult: ${status.label}. Please book a free 10-min DIFC scope review.`
  )}`;

  const questions: Array<{
    key: string;
    label: string;
    hint: string;
    value: Answer;
    onChange: (v: Answer) => void;
    noLabel: string;
  }> = [
    {
      key: "activity",
      label: "1. Qualifying Activity (MD 229/2025)",
      hint: "Does your DIFC company earn revenue from a Qualifying Activity (e.g., regulated financial services, holding, HQ, fund/wealth management, or Free Zone B2B)?",
      value: qualifyingActivity,
      onChange: setQualifyingActivity,
      noLabel: "No / Unsure",
    },
    {
      key: "deminimis",
      label: "2. Non-Qualifying Revenue ≤ 5% or AED 5M",
      hint: "Is non-qualifying revenue (e.g., Mainland consulting/excluded activities) within the lower of 5% of total revenue or AED 5,000,000?",
      value: deMinimisOk,
      onChange: setDeMinimisOk,
      noLabel: "No / Unsure",
    },
    {
      key: "audit",
      label: "3. Audited IFRS Financial Statements",
      hint: "Do you maintain mandatory audited IFRS financial statements for the tax period under Ministerial Decision No. 84 of 2025?",
      value: auditedIfrs,
      onChange: setAuditedIfrs,
      noLabel: "No / Planning",
    },
  ];

  return (
    <div
      id="difc-qfzp-check"
      className="mt-4 scroll-mt-24 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs overflow-hidden"
    >
      <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#856422]">
            30-Second Exposure Test · MD 229 &amp; MD 84/2025
          </span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#070D19] tracking-tight">
            0% DIFC QFZP Eligibility Check
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332]">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          3 Quick Questions
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {questions.map((q) => (
            <fieldset
              key={q.key}
              className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <legend className="text-xs font-bold text-[#070D19] leading-snug">
                  {q.label}
                </legend>
                <p className="text-[11px] sm:text-xs text-[#475569] leading-relaxed">
                  {q.hint}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={q.value === "yes"}
                  onClick={() => q.onChange("yes")}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    q.value === "yes"
                      ? "bg-[#1B4332] border-[#1B4332] text-white"
                      : "bg-white border-[#CBD5E1] text-[#070D19] hover:border-[#1B4332]"
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  aria-pressed={q.value === "no"}
                  onClick={() => q.onChange("no")}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    q.value === "no"
                      ? "bg-[#070D19] border-[#070D19] text-white"
                      : "bg-white border-[#CBD5E1] text-[#070D19] hover:border-[#070D19]"
                  }`}
                >
                  {q.noLabel}
                </button>
              </div>
            </fieldset>
          ))}
        </div>

        <div
          className={`rounded-xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            status.tone === "emerald"
              ? "bg-[#F8FAFC] border-[#E2E8F0] border-l-4 border-l-[#1B4332]"
              : "bg-[#F8FAFC] border-[#E2E8F0] border-l-4 border-l-[#C5A059]"
          }`}
        >
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2">
              {status.tone === "emerald" ? (
                <CheckCircle2 className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#856422] shrink-0" aria-hidden="true" />
              )}
              <span className="font-display text-sm sm:text-base font-bold text-[#070D19]">
                {status.label}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
              {status.note}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <MessageCircle className="w-4 h-4 text-[#C5A059] shrink-0" aria-hidden="true" />
            <span>Send Result on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default DifcQfzpEligibilityCheck;
