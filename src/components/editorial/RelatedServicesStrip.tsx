import React from "react";
import { ArrowUpRight } from "lucide-react";

interface RelatedServiceLink {
  href: string;
  label: string;
  tag: string;
}

const RELATED_SERVICE_LINKS: readonly RelatedServiceLink[] = [
  {
    href: "/tax-planning-difc",
    label: "DIFC Tax Planning & 0% QFZP Compliance Services",
    tag: "DIFC & Free Zone",
  },
  {
    href: "/corporate-tax-sharjah-shams",
    label: "Corporate Tax & Accounting in Sharjah & SHAMS",
    tag: "Sharjah · SHAMS · SAIF",
  },
  {
    href: "/dividends-audit",
    label: "5-Day Dividends Audit in Dubai & UAE",
    tag: "Statutory Audit",
  },
  {
    href: "/pricing",
    label: "Fixed-Fee UAE Accounting Packages (Unlimited Transactions)",
    tag: "From AED 4,000/yr",
  },
  {
    href: "/small-business-tax-relief",
    label: "0% Small Business Relief Advisory (Extended to 2029)",
    tag: "Corporate Tax",
  },
  {
    href: "/uae-tax-planner",
    label: "2026–2027 UAE Corporate Tax Calculator",
    tag: "Interactive Tool",
  },
  {
    href: "/uae-vat-calculator",
    label: "UAE 5% VAT Calculator",
    tag: "Interactive Tool",
  },
];

interface RelatedServicesStripProps {
  onNavigate: (path: string) => void;
}

export const RelatedServicesStrip: React.FC<RelatedServicesStripProps> = ({
  onNavigate,
}) => {
  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(href);
  };

  return (
    <aside
      aria-label="Related UAE Tax and Accounting Services"
      className="mt-10 rounded-2xl border border-[#1B4332]/15 bg-[#F8FAFC] p-6 sm:p-8 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C5A059] mb-1">
            DiasUAE Hub-and-Spoke Advisory
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#070D19] tracking-tight">
            Related UAE Tax, Audit &amp; Accounting Services
          </h2>
        </div>
        <p className="text-xs font-medium text-slate-600">
          Fixed-fee IFRS accounting &amp; tax compliance with unlimited transactions
        </p>
      </div>

      <nav aria-label="Related DiasUAE services and calculators">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {RELATED_SERVICE_LINKS.map((item) => (
            <li key={item.href} className="flex">
              <a
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="group flex flex-col justify-between w-full rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-[#1B4332] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1B4332]">
                    {item.tag}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 shrink-0 text-[#C5A059] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-sm font-semibold text-[#070D19] leading-snug group-hover:text-[#1B4332] transition-colors">
                  {item.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default RelatedServicesStrip;
