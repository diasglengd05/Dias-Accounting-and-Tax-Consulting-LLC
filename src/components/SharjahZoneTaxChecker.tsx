import React, { useMemo, useState } from "react";
import { CheckCircle2, MessageCircle, ShieldAlert } from "lucide-react";

type SharjahZone = "shams" | "saif" | "hamriyah" | "mainland";
type RevenueBand = "under-3m" | "3m-50m" | "over-50m";

const ZONE_LABELS: Record<SharjahZone, string> = {
  shams: "SHAMS",
  saif: "SAIF Zone",
  hamriyah: "Hamriyah",
  mainland: "Sharjah Mainland",
};

const REVENUE_LABELS: Record<RevenueBand, string> = {
  "under-3m": "Up to AED 3M",
  "3m-50m": "AED 3M – 50M",
  "over-50m": "Above AED 50M",
};

export const SharjahZoneTaxChecker: React.FC = () => {
  const [zone, setZone] = useState<SharjahZone>("shams");
  const [revenue, setRevenue] = useState<RevenueBand>("under-3m");

  const outcome = useMemo(() => {
    if (revenue === "under-3m") {
      if (zone === "mainland") {
        return {
          headline: "0% Small Business Relief (until 2029)",
          auditReq: "IFRS Books Required (7-year retention)",
          detail:
            "Elect 0% SBR on EmaraTax (Article 21) while annual revenue stays at or below AED 3M. Mandatory return filing still applies within 9 months of year-end.",
          highlight: "0% SBR",
        };
      }
      return {
        headline: "0% SBR or 0% QFZP Election",
        auditReq:
          zone === "hamriyah"
            ? "ISRS 4400 AUP / MD 84 Audit if claiming 0% QFZP"
            : "MD 84/2025 Audited Accounts if claiming 0% QFZP",
        detail:
          "At or below AED 3M revenue, most SMEs elect 0% Small Business Relief (no mandatory QFZP audit), or elect 0% QFZP if planning scale past AED 3M with qualifying income.",
        highlight: "0% SBR / QFZP",
      };
    }

    if (revenue === "3m-50m") {
      if (zone === "mainland") {
        return {
          headline: "9% Corporate Tax (above AED 375k profit)",
          auditReq: "Statutory IFRS Financial Statements",
          detail:
            "First AED 375,000 of taxable net profit is taxed at 0%; excess profit is taxed at 9%. SBR is unavailable above AED 3M revenue.",
          highlight: "9% CT",
        };
      }
      return {
        headline: "0% QFZP (Qualifying) or 9% CT",
        auditReq:
          zone === "hamriyah"
            ? "Mandatory Audited Accounts (MD 84/2025) + Designated Zone AUP"
            : "Mandatory Audited IFRS Accounts (MD 84/2025)",
        detail:
          zone === "shams"
            ? "Media/service entities must verify Qualifying Income vs. Excluded Activities and maintain the 5% / AED 5M de minimis cap to keep 0% QFZP."
            : "Designated Zone distribution/manufacturing income may qualify for 0% QFZP with adequate Sharjah substance and strict non-qualifying revenue tracking.",
        highlight: "0% QFZP / 9%",
      };
    }

    // Over AED 50M
    if (zone === "mainland") {
      return {
        headline: "9% Corporate Tax (above AED 375k profit)",
        auditReq: "Mandatory Audited Financial Statements (MD 84/2025)",
        detail:
          "Mandatory external IFRS audit applies above AED 50M revenue, alongside Transfer Pricing documentation (Local/Master File) if thresholds are met.",
        highlight: "9% CT + Audit",
      };
    }

    return {
      headline: "0% QFZP (if compliant) or 9% CT",
      auditReq: "Mandatory Audited IFRS Accounts + TP Files",
      detail:
        "All QFZPs require audited financial statements regardless of revenue; above AED 50M also triggers full Transfer Pricing documentation and 5% / AED 5M de minimis monitoring.",
      highlight: "0% QFZP / Audit",
    };
  }, [zone, revenue]);

  const whatsappUrl = `https://wa.me/971529226958?text=${encodeURIComponent(
    `Hi Glen, I checked my ${ZONE_LABELS[zone]} company (${REVENUE_LABELS[revenue]} revenue) on the Sharjah Zone Tax Checker. Please share a fixed-fee Corporate Tax & accounting quote.`
  )}`;

  return (
    <div
      id="sharjah-zone-tax-checker"
      className="mt-4 scroll-mt-24 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs overflow-hidden max-w-4xl"
    >
      <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#856422]">
            Instant Assessment · 2026–2027 Rules
          </span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#070D19] tracking-tight">
            Sharjah Zone Tax Checker
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {outcome.highlight}
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <fieldset className="lg:col-span-7 space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-[#070D19]">
              1. Select Sharjah Jurisdiction
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(["shams", "saif", "hamriyah", "mainland"] as SharjahZone[]).map((key) => {
                const active = zone === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setZone(key)}
                    className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1B4332] border-[#1B4332] text-white"
                        : "bg-white border-[#CBD5E1] text-[#070D19] hover:border-[#1B4332]"
                    }`}
                  >
                    {ZONE_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="lg:col-span-5 space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-[#070D19]">
              2. Annual Revenue Band
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(["under-3m", "3m-50m", "over-50m"] as RevenueBand[]).map((key) => {
                const active = revenue === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRevenue(key)}
                    className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1B4332] border-[#1B4332] text-white"
                        : "bg-white border-[#CBD5E1] text-[#070D19] hover:border-[#1B4332]"
                    }`}
                  >
                    {REVENUE_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] border-l-4 border-l-[#C5A059] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-display text-sm sm:text-base font-bold text-[#070D19]">
                {outcome.headline}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#856422]">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {outcome.auditReq}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
              {outcome.detail}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp Quote</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default SharjahZoneTaxChecker;
