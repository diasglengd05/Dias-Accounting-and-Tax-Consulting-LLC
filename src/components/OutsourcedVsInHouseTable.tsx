import React from "react";
import { ArrowRight, MessageCircle } from "lucide-react";

interface OutsourcedVsInHouseTableProps {
  onNavigate?: (path: string) => void;
  showPricingLink?: boolean;
}

export const OutsourcedVsInHouseTable: React.FC<OutsourcedVsInHouseTableProps> = ({
  onNavigate,
  showPricingLink = true,
}) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <section
      aria-label="Outsourced Senior UAE Tax & Accounting Advisers vs. In-House Accountant"
      className="bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#FFFFFF] border-y border-[#E2E8F0] py-16 lg:py-20 text-[#0D1B2A]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-2.5">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
            2026–2027 UAE Cost &amp; Advisory Comparison · Unlimited Transactions
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
            Outsourced Senior UAE Tax &amp; Accounting Advisers vs. In-House Accountant
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[68ch]">
            Get ongoing access to senior UAE tax advisers and chartered IFRS accountants without building an in-house finance team. Every DiasUAE annual retainer includes{" "}
            <strong className="text-[#0D1B2A] font-semibold">unlimited transactions</strong>—Business Starter at{" "}
            <strong className="text-[#1B4332] font-semibold">AED 4,000/year (+ 5% VAT)</strong>, Corporate Growth at{" "}
            <strong className="text-[#1B4332] font-semibold">AED 6,000/year (+ 5% VAT)</strong> (IFRS bookkeeping, quarterly 5% VAT Form 201 &amp; annual Corporate Tax filing), and Enterprise &amp; CFO at{" "}
            <strong className="text-[#1B4332] font-semibold">AED 10,000/year (+ 5% VAT)</strong> (DIFC/QFZP compliance, audit readiness, financial forecasting &amp; CFO advisory).
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_8px_28px_-12px_rgba(13,27,42,0.08)]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider">
                <th scope="col" className="px-5 py-4 font-semibold text-[#475569]">
                  Comparison Factor
                </th>
                <th scope="col" className="px-5 py-4 font-semibold text-[#475569]">
                  In-House UAE Accountant
                </th>
                <th scope="col" className="px-5 py-4 font-semibold text-[#1B4332]">
                  DiasUAE Outsourced Senior UAE Tax &amp; Accounting Advisers
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              <tr className="hover:bg-[#F8FAFC]/80 transition-colors">
                <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                  Annual Cost (+ 5% VAT)
                </td>
                <td className="px-5 py-4 text-[#475569] tabular-nums">
                  AED 96,000–180,000+ / year (AED 8,000–15,000/mo salary + software licences)
                </td>
                <td className="px-5 py-4 font-semibold text-[#1B4332] tabular-nums">
                  Fixed annual retainers with unlimited transactions: Business Starter AED 4,000/yr, Corporate Growth AED 6,000/yr, Enterprise &amp; CFO AED 10,000/yr (+ 5% VAT)
                </td>
              </tr>
              <tr className="hover:bg-[#F8FAFC]/80 transition-colors">
                <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                  Ongoing Access to Senior UAE Tax Advisers
                </td>
                <td className="px-5 py-4 text-[#475569]">
                  Typically junior bookkeeper only—requires paying external consultants separately for 9% Corporate Tax, 0% QFZP &amp; 5% VAT advisory
                </td>
                <td className="px-5 py-4 font-semibold text-[#0D1B2A]">
                  Direct ongoing access to Founder Glen Dias and senior UAE chartered accountants at a SHAMS-licensed consultancy (Licence 2646813.01) without building an in-house team
                </td>
              </tr>
              <tr className="hover:bg-[#F8FAFC]/80 transition-colors">
                <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                  Transaction Caps &amp; Billing Model
                </td>
                <td className="px-5 py-4 text-[#475569]">
                  Fixed payroll overhead regardless of volume, plus overtime or extra hires as transaction volume scales
                </td>
                <td className="px-5 py-4 font-semibold text-[#1B4332]">
                  Unlimited transactions on every annual plan—zero per-entry caps, zero overage charges, and zero hourly billing surprises
                </td>
              </tr>
              <tr className="hover:bg-[#F8FAFC]/80 transition-colors">
                <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                  Visa, Medical &amp; Gratuity Overhead
                </td>
                <td className="px-5 py-4 text-[#475569] tabular-nums">
                  AED 15,000–25,000+ / year (UAE employment visa, medical insurance, EOSB gratuity, WPS &amp; leave airfare)
                </td>
                <td className="px-5 py-4 font-semibold text-[#1B4332]">
                  AED 0 employer overhead—no visa sponsorship, HR admin, insurance, or end-of-service liability
                </td>
              </tr>
              <tr className="hover:bg-[#F8FAFC]/80 transition-colors">
                <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                  Tax, QFZP &amp; Statutory Audit Scope
                </td>
                <td className="px-5 py-4 text-[#475569]">
                  Basic data entry; external specialists still required for DIFC 0% QFZP de minimis testing, financial forecasting &amp; dividend audits
                </td>
                <td className="px-5 py-4 font-semibold text-[#0D1B2A]">
                  3x Clutch 2026 UAE Leader covering monthly IFRS books, quarterly 5% VAT Form 201, annual Corporate Tax, DIFC/QFZP compliance, audit readiness, financial forecasting &amp; CFO advisory
                </td>
              </tr>
              <tr className="hover:bg-[#F8FAFC]/80 transition-colors">
                <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                  Continuity &amp; Penalty Protection
                </td>
                <td className="px-5 py-4 text-[#475569]">
                  Single point of failure during annual leave, illness, or unexpected staff resignation
                </td>
                <td className="px-5 py-4 font-semibold text-[#0D1B2A]">
                  Uninterrupted UAE accounting &amp; tax team tracking every 2026–2027 FTA EmaraTax deadline with zero missed filings
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Concise Tier Reference + CTA Strip */}
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
              Fixed-Fee Annual Tiers · Unlimited Transactions · + 5% VAT
            </p>
            <p className="text-sm text-[#334155] leading-relaxed tabular-nums">
              <strong className="text-[#0D1B2A]">Business Starter:</strong> AED 4,000/yr ·{" "}
              <strong className="text-[#1B4332]">Corporate Growth:</strong> AED 6,000/yr (IFRS + VAT 201 + CT) ·{" "}
              <strong className="text-[#0D1B2A]">Enterprise &amp; CFO:</strong> AED 10,000/yr (DIFC/QFZP + Audit + CFO)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20would%20like%20to%20compare%20DiasUAE%20outsourced%20accounting%20and%20tax%20adviser%20plans%20for%20our%20UAE%20company."
              target="_blank"
              rel="noopener"
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 no-underline"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp Glen (+971 52 922 6958)</span>
            </a>
            {showPricingLink && (
              <a
                href="/pricing"
                onClick={(e) => handleNav(e, "/pricing")}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#0D1B2A] text-sm font-semibold text-[#0D1B2A] hover:text-[#1B4332] transition-colors inline-flex items-center gap-1.5 no-underline"
              >
                <span>Compare Full Pricing</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OutsourcedVsInHouseTable;
