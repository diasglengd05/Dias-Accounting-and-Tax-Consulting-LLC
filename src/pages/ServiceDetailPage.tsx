import React, { useEffect, useMemo } from "react";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileCheck,
  FileText,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { servicesData } from "../data/staticData";
import {
  ALL_VAT_COMPLIANCE_SCHEMA_FAQS,
  getServiceDetailFaqParts,
} from "../data/pageFaqs";
import { Service } from "../types";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  buildFAQPageSchema,
  buildServiceSchema,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";
import ServicePageTemplate, {
  ServiceDeliverableCard,
  ServiceProcessStep,
} from "../components/hub/ServicePageTemplate";
import {
  ClutchAwardBadge,
  CLUTCH_AWARD_CAPTION,
} from "../components/ClutchBadges";
import SameDayQuoteBox from "../components/SameDayQuoteBox";
import QuickSummaryBox from "../components/QuickSummaryBox";
import TaxAgentReviewStrip from "../components/TaxAgentReviewStrip";

interface ServiceDetailPageProps {
  serviceId?: string;
  onNavigate: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

const DEFAULT_PROCESS_STEPS: ServiceProcessStep[] = [
  {
    number: "01",
    title: "Discovery & Health Check",
    description:
      "We review your trade license, historical books, and FTA registration status under strict NDA.",
  },
  {
    number: "02",
    title: "System & Ledger Setup",
    description:
      "Clean chart of accounts, automated bank feeds, and FTA tax codes configured on Zoho, Xero, or QuickBooks.",
  },
  {
    number: "03",
    title: "Execution & Filing",
    description:
      "Monthly reconciliation, statutory computation, and electronic EmaraTax submission ahead of deadline.",
  },
  {
    number: "04",
    title: "Ongoing Compliance Review",
    description:
      "Audit-ready IFRS reporting, 7-year archival, and direct partner advisory as your business scales.",
  },
];

function splitDeliverableTitle(inclusion: string): { title: string; description: string } {
  if (inclusion.length <= 46) {
    return {
      title: inclusion,
      description:
        "Prepared, verified, and documented to UAE Federal Tax Authority and IFRS statutory standards.",
    };
  }
  const parenIndex = inclusion.indexOf("(");
  if (parenIndex > 12 && parenIndex < 52) {
    return {
      title: inclusion.slice(0, parenIndex).trim(),
      description: inclusion,
    };
  }
  const words = inclusion.split(" ");
  const title = words.slice(0, 5).join(" ");
  return {
    title,
    description: inclusion,
  };
}

const VAT_COMPLIANCE_CANONICAL_PATH = "/services/vat-compliance";
const VAT_COMPLIANCE_PAGE_URL = `https://diasuae.ae${VAT_COMPLIANCE_CANONICAL_PATH}`;
const VAT_COMPLIANCE_META_DESC =
  "UAE-licensed UAE 5% VAT registration, quarterly Form 201 returns, Dec 31 refund claims & 2027 Peppol E-Invoicing readiness. Packages from AED 600/mo.";
const VAT_COMPLIANCE_FAQS_NAME = "Questions About VAT Registration and Returns";

/**
 * Dedicated Schema.org FAQPage JSON-LD structured data for `/services/vat-compliance`.
 * Mirrors all 4 visible VAT FAQs (1 featured AEO card + 3 accordion items) verbatim.
 */
export const VAT_COMPLIANCE_FAQ_JSONLD = buildFAQPageSchema(
  ALL_VAT_COMPLIANCE_SCHEMA_FAQS,
  `${VAT_COMPLIANCE_PAGE_URL}#faqs`,
  {
    url: VAT_COMPLIANCE_PAGE_URL,
    name: VAT_COMPLIANCE_FAQS_NAME,
    description: VAT_COMPLIANCE_META_DESC,
  }
);

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  serviceId,
  onNavigate,
  onOpenAudit,
  onOpenPrivacy,
  onOpenGooglePreferred,
}) => {
  const currentService: Service = useMemo(() => {
    if (!serviceId) return servicesData[0];
    const normalized = serviceId.toLowerCase();
    if (normalized === "business-incorporation-services" || normalized.includes("incorporation")) {
      const inc = servicesData.find((s) => s.id === "business-incorporation");
      if (inc) return inc;
    }
    const found = servicesData.find(
      (s) => s.id === serviceId || s.id.toLowerCase() === normalized
    );
    return found || servicesData[0];
  }, [serviceId]);

  const {
    featuredFaq: featuredAeoFaq,
    accordionFaqs: serviceFaqs,
    allFaqs: schemaFaqs,
  } = useMemo(
    () => getServiceDetailFaqParts(currentService.id, currentService.title),
    [currentService.id, currentService.title]
  );

  useEffect(() => {
    let title = `${currentService.title} in Dubai & UAE | Dias Accounting & Tax`;
    let desc = currentService.shortDesc;
    let keywords = `${currentService.title.toLowerCase()} dubai, ${currentService.title.toLowerCase()} uae, UAE Accounting & Tax Consultant`;

    if (currentService.id === "corporate-tax-advisory" || serviceId?.includes("corporate-tax")) {
      title = "Corporate Tax Filing UAE | Tax Advisory Dubai | Dias UAE";
      desc =
        "9% UAE Corporate Tax registration, 0% Small Business Relief, EmaraTax filing & AED 10,000 penalty waiver support in Dubai & SHAMS. Fixed monthly packages.";
      keywords =
        "corporate tax filing uae, tax advisory services in dubai, tax filing services uae, tax planning services in dubai, corporate tax return emaratax, small business relief 0%, fta audit defense";
    } else if (currentService.id === "accounting-bookkeeping" || serviceId?.includes("accounting")) {
      title = "Accounting Services UAE | Bookkeeping Dubai | Dias UAE";
      desc =
        "IFRS-compliant accounting services in the UAE. Dedicated senior accountants, monthly P&L reporting, bank reconciliations & software setup. Request a quote!";
      keywords =
        "accounting services uae, accounting consulting dubai, accounting service in uae, accounting solutions in uae, bookkeeping dubai, chartered accountants dubai, outsourced accounting uae";
    } else if (currentService.id === "vat-compliance" || serviceId?.includes("vat")) {
      title = "UAE 5% VAT Compliance, Form 201 & E-Invoicing | DiasUAE";
      desc = VAT_COMPLIANCE_META_DESC;
      keywords =
        "uae 5% vat compliance, vat form 201 filing dubai, uae 2027 peppol e-invoicing readiness, dec 31 vat refund claims, fta decision 13 input tax recovery, vat registration threshold aed 375000";
    } else if (
      currentService.id === "business-incorporation" ||
      serviceId?.includes("incorporation")
    ) {
      title = "UAE Business Incorporation & Setup | Dias Accounting";
      desc =
        "100% foreign ownership company formation in Dubai Mainland (DET) and UAE Free Zones (SHAMS, DMCC, IFZA, DTEC) with Day-1 Corporate Tax registration.";
      keywords =
        "business incorporation services uae, company setup dubai, free zone company formation, mainland DET incorporation, shams company setup";
    } else if (currentService.id === "corporate-tax-advisory") {
      title = "UAE Corporate Tax Advisory & Filing | Dias Accounting";
      desc =
        "UAE-Licensed Corporate Tax advisory in Dubai & Sharjah. EmaraTax registration, 9% returns, 0% Small Business Relief up to AED 3M & QFZP compliance.";
    } else if (currentService.id === "accounting-bookkeeping") {
      title = "IFRS Accounting & Bookkeeping UAE | Dias Accounting";
      desc =
        "Fixed-fee IFRS double-entry bookkeeping in Dubai & Sharjah from AED 4,000/year on Zoho Books, Xero, QuickBooks & Wafeq with monthly management reports.";
    } else if (currentService.id === "auditing-assurance") {
      title = "UAE Statutory Auditing & Assurance | Dias Accounting";
      desc =
        "Approved statutory audit coordination for Dubai Mainland and Free Zones (DIFC, DMCC, SHAMS, IFZA, DTEC), QFZP 0% verification, and IFRS compliance.";
    } else if (currentService.id === "backlog-accounting") {
      title = "Backlog Accounting Cleanup Dubai | Dias Accounting";
      desc =
        "Fast multi-year backlog accounting and ledger reconstruction in Dubai & UAE. Clean IFRS financial statements for overdue Corporate Tax & VAT filings.";
    } else if (currentService.id === "transfer-pricing") {
      title = "UAE Transfer Pricing Advisory & Filing | Dias Accounting";
      desc =
        "UAE Transfer Pricing Local File, Master File, OECD benchmarking, Connected Persons reviews, and EmaraTax TP Disclosure Forms under Decree-Law No. 47.";
    } else if (currentService.id === "aml-goaml-compliance") {
      title = "UAE AML & goAML Compliance Advisory | Dias Accounting";
      desc =
        "UAE FIU goAML registration, KYC/CDD frameworks, and annual AML risk assessments for DNFBPs, real estate brokerages, and corporate service providers.";
    } else if (currentService.id === "cfo-advisory") {
      title = "Outsourced CFO Advisory Dubai & UAE | Dias Accounting";
      desc =
        "Fractional CFO advisory for UAE SMEs and corporate groups: cash flow forecasting, board reporting, QFZP tax governance, and audit-ready financials.";
    }

    const canonicalPath = `/services/${currentService.id}`;
    const canonicalUrl = `https://diasuae.ae${canonicalPath}`;

    applyPageSEO({
      title,
      description: desc,
      canonicalPath,
      keywords,
      ogType: "website",
    });

    upsertJsonLd(
      "page-service-jsonld",
      buildServiceSchema({
        name: currentService.title,
        description: desc,
        canonicalPath,
      })
    );

    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: currentService.title, path: canonicalPath },
        ],
        `${canonicalUrl}#breadcrumb`
      )
    );

    if (currentService.id === "vat-compliance") {
      upsertJsonLd("page-faq-jsonld", VAT_COMPLIANCE_FAQ_JSONLD);
    } else if (schemaFaqs.length > 0) {
      upsertJsonLd(
        "page-faq-jsonld",
        buildFAQPageSchema(schemaFaqs, `${canonicalUrl}#faqs`, {
          url: canonicalUrl,
          name: `Questions About ${currentService.title}`,
          description: desc,
        })
      );
    } else {
      removeJsonLd("page-faq-jsonld");
    }

    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      removeJsonLd("page-service-jsonld");
      removeJsonLd("page-breadcrumb-jsonld");
      removeJsonLd("page-faq-jsonld");
    };
  }, [currentService, serviceId, schemaFaqs]);

  const serviceMeta = useMemo(() => {
    switch (currentService.id) {
      case "accounting-bookkeeping":
        return {
          idealFor: "UAE Startups, SMEs & Free Zone Companies",
          turnaround: "Monthly Close by the 5th Business Day",
          compliance: "Full IFRS & UAE Commercial Law",
          law: "Federal Decree-Law No. 32 of 2021 & IFRS",
          authority: "Ministry of Economy & Federal Tax Authority",
          timeline: "Monthly 5th-day closing & live cloud ledger feeds",
          pricingTier: "Monthly retainers from AED 4,000/year",
        };
      case "corporate-tax-advisory":
        return {
          idealFor: "Mainland LLCs, Free Zone QFZPs & SMEs",
          turnaround: "Returns Filed 30 Days Ahead of Deadline",
          compliance: "Decree-Law No. 47 · EmaraTax Ready",
          law: "Federal Decree-Law No. 47 of 2022 (Corporate Tax)",
          authority: "Federal Tax Authority (FTA EmaraTax)",
          timeline: "Return & payment due within 9 months of tax period end",
          pricingTier: "Included in retainers from AED 4,000/year",
        };
      case "vat-compliance":
        return {
          idealFor: "VAT-Registered Trading, Service & E-Commerce Firms",
          turnaround: "Quarterly / Monthly Form 201 Before 28th",
          compliance: "Decree-Law No. 8 · Form 201 & 211",
          law: "Federal Decree-Law No. 8 of 2017 (UAE VAT)",
          authority: "Federal Tax Authority (Form VAT 201)",
          timeline: "Due by the 28th day following period close",
          pricingTier: "Fixed monthly retainers starting from AED 4,000/year",
        };
      case "auditing-assurance":
        return {
          idealFor: "DMCC, DIFC, IFZA, SHAMS & Mainland Companies",
          turnaround: "7 to 14 Business Days Audit Readiness",
          compliance: "ISA & IFRS Audit Standards",
          law: "International Standards on Auditing (ISA) & CCL",
          authority: "Mainland DET & UAE Free Zone Authorities",
          timeline: "Annual audit submission upon license renewal",
          pricingTier: "Scoped fixed-fee or Enterprise CFO plan",
        };
      case "aml-goaml-compliance":
        return {
          idealFor: "Real Estate, Precious Metals & DNFBP Entities",
          turnaround: "5 to 10 Business Days Policy & goAML Setup",
          compliance: "Decree-Law No. 20 · UAE FIU goAML",
          law: "Federal Decree-Law No. 20 of 2018 & Cabinet Decision 10/2019",
          authority: "UAE Financial Intelligence Unit (FIU) & MoE",
          timeline: "Mandatory goAML registration & annual risk assessment",
          pricingTier: "Custom DNFBP compliance retainer",
        };
      case "backlog-accounting":
        return {
          idealFor: "Entities With Unreconciled Historical Books",
          turnaround: "5 to 7 Business Days Per Financial Year",
          compliance: "IFRS Audit-Ready Opening Balances",
          law: "Article 26 Commercial Companies Law & CT Record Rules",
          authority: "Federal Tax Authority & External Auditors",
          timeline: "Fast-track 5 to 14 business days reconstruction",
          pricingTier: "Single FY from AED 2,500 | 2 FYs from AED 4,800",
        };
      case "transfer-pricing":
        return {
          idealFor: "Multi-Entity Groups & Connected Person Structures",
          turnaround: "10 to 15 Business Days Study & Disclosure",
          compliance: "Ministerial Decision 97 · OECD Guidelines",
          law: "Ministerial Decision No. 97 of 2023 & Article 34",
          authority: "Federal Tax Authority (EmaraTax TP Disclosure)",
          timeline: "Disclosure with CT return; Local/Master file within 30 days",
          pricingTier: "Custom Transfer Pricing study engagement",
        };
      case "business-incorporation":
        return {
          idealFor: "Founders Launching Mainland or Free Zone Entities",
          turnaround: "24 to 48 Hours Trade License Issuance",
          compliance: "100% Foreign Ownership · Tax-Ready Setup",
          law: "Federal Decree-Law No. 32 of 2021 & Free Zone Rules",
          authority: "Dubai DET & SHAMS / DMCC / IFZA / DTEC",
          timeline: "24–48 hour license issuance & bank onboarding",
          pricingTier: "Turnkey setup packages from AED 5,750",
        };
      case "cfo-advisory":
        return {
          idealFor: "Scaling SMEs, Corporate Groups & Funded Ventures",
          turnaround: "Monthly Board Pack & Bi-Weekly Strategy Reviews",
          compliance: "Investor-Grade IFRS & Cash Flow Controls",
          law: "IFRS Financial Governance & Corporate Reporting",
          authority: "Board of Directors, UAE Banks & Investors",
          timeline: "Monthly executive close & rolling 12-month forecasts",
          pricingTier: "Included in Enterprise & CFO (from AED 1,000 / mo)",
        };
      default:
        return {
          idealFor: "UAE Mainland & Free Zone Businesses",
          turnaround: "Rapid Fixed-Scope Onboarding",
          compliance: "UAE-Licensed & IFRS Compliant",
          law: "UAE Federal Tax & Corporate Regulations",
          authority: "Federal Tax Authority & Ministry of Economy",
          timeline: "Per statutory compliance schedule",
          pricingTier: "Fixed-fee retainers from AED 4,000/year",
        };
    }
  }, [currentService.id]);

  // FAQs and FAQPage JSON-LD are driven by the shared getServiceDetailFaqParts helper above.

  const deliverableIcons = [
    <ShieldCheck className="w-5 h-5" key="shield" />,
    <FileCheck className="w-5 h-5" key="filecheck" />,
    <Calculator className="w-5 h-5" key="calc" />,
    <Scale className="w-5 h-5" key="scale" />,
    <FileText className="w-5 h-5" key="filetext" />,
    <CheckCircle2 className="w-5 h-5" key="check" />,
  ];

  const deliverableCards: ServiceDeliverableCard[] = currentService.inclusions.map((inc, idx) => {
    const parsed = splitDeliverableTitle(inc);
    return {
      title: parsed.title,
      description: parsed.description,
      icon: deliverableIcons[idx % deliverableIcons.length],
    };
  });

  const relatedServices = servicesData
    .filter((s) => s.id !== currentService.id)
    .slice(0, 4)
    .map((s) => ({ label: s.title, path: `/services/${s.id}` }));

  const heroH1 = useMemo(() => {
    switch (currentService.id) {
      case "vat-compliance":
        return "UAE 5% VAT Compliance, Form 201 & 2027 E-Invoicing";
      case "corporate-tax-advisory":
        return "9% UAE Corporate Tax Advisory, Registration & EmaraTax Filing";
      case "accounting-bookkeeping":
        return "Monthly IFRS Accounting & Bookkeeping Services in Dubai & UAE";
      default:
        return currentService.title;
    }
  }, [currentService.id, currentService.title]);

  return (
    <ServicePageTemplate
      currentPath={`/services/${currentService.id}`}
      breadcrumbName={currentService.title}
      eyebrow="UAE-Licensed Practice · Dubai & UAE"
      title={heroH1}
      quickSummary={
        currentService.id === "vat-compliance" ? (
          <QuickSummaryBox>
            <strong className="text-[#0D1B2A] font-semibold">
              DiasUAE (Dias Accounting and Tax Consulting LLC)
            </strong>
            , led by UAE Accounting & Tax Consultant{" "}
            <strong className="text-[#856422] font-semibold">Glen Dias</strong> (SHAMS Licence{" "}
            <span className="tabular-nums">2646813.01</span>) and recognized as a 3x Clutch 2026 UAE Leader, delivers 5% UAE VAT TRN registration, quarterly Form 201 filings, 2026 FTA Decision 13 input tax recovery reviews, and FTA audit defense. Serving Dubai Mainland, DIFC, DTEC, DMCC, IFZA, and SHAMS, we deliver same-week TRN onboarding and pre-28th VAT returns inside fixed-fee monthly retainers starting{" "}
            <strong className="text-[#0D1B2A] font-semibold">from AED 4,000/year</strong>.
          </QuickSummaryBox>
        ) : undefined
      }
      subtitle={currentService.longDesc}
      metadataStrip={[
        { label: "Ideal For", value: serviceMeta.idealFor },
        { label: "Typical Turnaround", value: serviceMeta.turnaround },
        { label: "Compliance Standard", value: serviceMeta.compliance },
      ]}
      deliverablesHeading={`What's Included in ${currentService.title}`}
      deliverablesSubheading="Every deliverable is prepared by senior UAE chartered accountants and verified against current Federal Tax Authority regulations."
      deliverables={deliverableCards}
      heroBottomSlot={
        currentService.id === "vat-compliance" ? (
          <SameDayQuoteBox
            idPrefix="vat-quote"
            defaultJurisdiction="Dubai Mainland"
            defaultService="5% VAT Compliance"
          />
        ) : undefined
      }
      bottomAttributionSlot={
        currentService.id === "vat-compliance" ||
        currentService.id === "corporate-tax-advisory" ? (
          <TaxAgentReviewStrip />
        ) : undefined
      }
      customTopSection={
        currentService.id === "vat-compliance" ? (
          <>
            {/* Dedicated Corporate Growth VAT Package Section */}
            <section
              aria-label="Monthly Accounting and Quarterly 5% VAT Form 201 Packages"
              className="bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#FFFFFF] border-b border-[#E2E8F0] py-14 lg:py-16 text-[#0D1B2A]"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                  <div className="max-w-3xl space-y-3">
                    <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                      Corporate Growth Package · Most Popular for UAE SMEs
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight leading-snug">
                      Monthly Accounting &amp; Quarterly 5% VAT Form 201 Packages (Corporate Growth)
                    </h2>
                    <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-[68ch]">
                      Stop paying separate fees for monthly bookkeeping, quarterly VAT filings, and annual Corporate Tax returns. DiasUAE&apos;s{" "}
                      <strong className="text-[#0D1B2A] font-semibold">Corporate Growth</strong> package bundles full monthly IFRS accounting, EmaraTax Form VAT 201 filing, VAT-to-Corporate-Tax reconciliation, and FTA audit-ready documentation for one fixed monthly fee.
                    </p>
                  </div>
                  <a
                    href="/pricing"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate("/pricing");
                    }}
                    className="min-h-[46px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0 whitespace-nowrap shadow-xs"
                  >
                    <span>Explore Corporate Growth Pricing</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 space-y-2.5 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#856422]">
                      Strict 28-Day Filing Deadlines
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0D1B2A]">
                      Pre-28th Form VAT 201 Submission
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      Every quarterly or monthly UAE VAT Form 201 return and EmaraTax payment must be settled within{" "}
                      <strong className="text-[#0D1B2A] font-semibold">28 days</strong> of the tax period end. We close ledgers early and reconcile Emirate-wise output VAT, Reverse Charge (Box 3/10), and supplier TRNs ahead of the deadline.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 space-y-2.5 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#856422]">
                      Penalty Protection
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0D1B2A]">
                      14% p.a. Late-Payment Penalty Avoidance
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      Late VAT payments trigger up to{" "}
                      <strong className="text-[#0D1B2A] font-semibold">14% per annum</strong> compounding late-payment penalties on top of AED 1,000–2,000 late filing fines. Monthly IFRS tracking gives you exact VAT payable forecasts weeks before due dates.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 space-y-2.5 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#856422]">
                      Statutory Cutoff · Dec 31, 2026
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0D1B2A]">
                      Dec 31, 2026 Box 14 VAT Credit Recovery
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      Businesses carrying unclaimed excess input VAT credits face critical{" "}
                      <strong className="text-[#0D1B2A] font-semibold">December 31, 2026 Box 14 VAT credit recovery</strong> cutoffs. Our UAE-Licensed Accounting & Tax Consultants audit historical tax invoices and execute compliant refund or offset claims before credits lapse.
                    </p>
                  </div>
                </div>

                <div className="pt-1 text-sm text-[#475569]">
                  Ready to consolidate your monthly books and quarterly VAT?{" "}
                  <a
                    href="/pricing"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate("/pricing");
                    }}
                    className="text-[#1B4332] hover:text-[#143326] font-semibold underline underline-offset-4 transition-colors"
                  >
                    Compare Corporate Growth &amp; Business Starter packages on our Pricing page →
                  </a>
                </div>
              </div>
            </section>

            <section
              aria-label="2026 UAE VAT Compliance Checklist"
              className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-14 lg:py-20 text-[#0D1B2A]"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="max-w-3xl space-y-2.5">
                  <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                    Federal Decree-Law No. 8 of 2017 · 2026 FTA Standards
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight">
                    2026 UAE VAT Compliance Checklist
                  </h2>
                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-[65ch]">
                    Key statutory thresholds, Form 201 submission deadlines, 2026 FTA Decision 13 input tax rules, and audit-defense controls managed end-to-end by our UAE-Licensed Accounting & Tax Consultants from AED 4,000/year.
                  </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider text-[#0D1B2A]">
                        <th scope="col" className="px-5 py-4 font-semibold">Compliance Area</th>
                        <th scope="col" className="px-5 py-4 font-semibold">2026 Statutory Rule</th>
                        <th scope="col" className="px-5 py-4 font-semibold">Key Threshold / Penalty</th>
                        <th scope="col" className="px-5 py-4 font-semibold">DiasUAE Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      <tr className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                          Registration Threshold
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          Mandatory when taxable supplies and imports exceed AED 375,000 over the prior 12 months or projected next 30 days; voluntary at AED 187,500.
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                          AED 375,000 · AED 10,000 Late Fine
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          Monthly turnover monitoring and same-week EmaraTax TRN registration.
                        </td>
                      </tr>
                      <tr className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                          Quarterly Form 201 Deadlines
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          VAT Form 201 return filing and tax settlement due by the 28th day following the end of each assigned quarterly or monthly tax period.
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                          28th of Following Month · 14% p.a. Late Fee
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          Emirates-wise sales mapping, RCM Box 3/10 reconciliation, and pre-deadline filing.
                        </td>
                      </tr>
                      <tr className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                          2026 Input VAT &amp; Box 14 Recovery
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          Strict FTA Decision 13 tax invoice verification, supplier TRN validation, and Dec 31, 2026 Box 14 VAT credit recovery deadline compliance.
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                          100% Tax Invoice &amp; Dec 31, 2026 Cutoff
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          Line-by-line input VAT audit before every return to maximize lawful refunds.
                        </td>
                      </tr>
                      <tr className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-5 py-4 font-semibold text-[#0D1B2A] whitespace-nowrap">
                          FTA Audit Defense
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          Mandatory 5–7 year archival of IFRS ledgers, Voluntary Disclosures (Form 211) for historical corrections, and VAT-to-Corporate-Tax revenue tie-out.
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#1B4332] whitespace-nowrap">
                          FAF Audit File &amp; Form 211 Ready
                        </td>
                        <td className="px-5 py-4 text-[#475569] leading-relaxed">
                          Direct UAE Accounting & Tax Consultant representation led by Glen Dias and penalty reconsideration support.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        ) : currentService.id === "corporate-tax-advisory" ? (
          <section
            aria-label="Small Business Corporate Tax Filing and AED 10,000 Penalty Waiver"
            className="bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#FFFFFF] border-b border-[#E2E8F0] py-14 lg:py-20 text-[#0D1B2A]"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                <div className="max-w-3xl space-y-3">
                  <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                    Business Starter Package · From AED 4,000/Year · MD 131/2026
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight leading-snug">
                    Small Business Corporate Tax Filing &amp; AED 10,000 Penalty Waiver (Business Starter)
                  </h2>
                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-[68ch]">
                    Protect your UAE Free Zone or Mainland company from automatic FTA fines while keeping your Corporate Tax rate at 0% legally. DiasUAE&apos;s{" "}
                    <strong className="text-[#0D1B2A] font-semibold">Business Starter</strong> package (from AED 4,000/year) combines monthly IFRS bookkeeping with EmaraTax Corporate Tax registration, timely first-return filing, and 0% Small Business Relief elections.
                  </p>
                </div>
                <a
                  href="/pricing"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate("/pricing");
                  }}
                  className="min-h-[46px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0 whitespace-nowrap shadow-xs"
                >
                  <span>View Business Starter Pricing</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 space-y-2.5 shadow-xs">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#856422]">
                    FTA Decision No. 3 of 2024
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0D1B2A]">
                    3-Month Corporate Tax Registration Rule
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Every newly incorporated UAE Mainland or Free Zone entity must submit its EmaraTax Corporate Tax registration within{" "}
                    <strong className="text-[#0D1B2A] font-semibold">3 months</strong> of trade licence issuance to avoid the automatic AED 10,000 administrative penalty.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 space-y-2.5 shadow-xs">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#856422]">
                    FTA Penalty Waiver Initiative
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0D1B2A]">
                    7-Month First-Return Waiver Window
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Missed the registration deadline? Under the FTA waiver initiative, filing your first Corporate Tax return (or annual declaration) within{" "}
                    <strong className="text-[#0D1B2A] font-semibold">7 months</strong> of your first tax period end qualifies your company to waive or credit back the{" "}
                    <strong className="text-[#1B4332] font-semibold">AED 10,000</strong> late-registration penalty.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 space-y-2.5 shadow-xs">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#856422]">
                    Ministerial Decision No. 131 of 2026
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0D1B2A]">
                    Small Business Relief Extended to Dec 31, 2029
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    UAE resident businesses with annual gross revenue up to{" "}
                    <strong className="text-[#0D1B2A] font-semibold">AED 3,000,000</strong> can elect{" "}
                    <strong className="text-[#1B4332] font-semibold">0% Small Business Relief</strong> on their EmaraTax return for tax periods ending on or before{" "}
                    <strong className="text-[#0D1B2A] font-semibold">December 31, 2029</strong>—bundled into our Business Starter retainer.
                  </p>
                </div>
              </div>

              <div className="pt-1 text-sm text-[#475569]">
                Looking for fixed-fee monthly IFRS bookkeeping + EmaraTax filing?{" "}
                <a
                  href="/pricing"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate("/pricing");
                  }}
                  className="text-[#1B4332] hover:text-[#143326] font-semibold underline underline-offset-4 transition-colors"
                >
                  Start Business Starter (from AED 4,000/year) or upgrade to Corporate Growth on our Pricing page →
                </a>
              </div>

              {/* Prominent 3x Clutch 2026 UAE Leader Recognition — International Tax Law Focus */}
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[0_8px_28px_-16px_rgba(13,27,42,0.06)]">
                <div className="space-y-2 max-w-2xl">
                  <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                    3x Clutch 2026 UAE Leader · Cross-Border &amp; Corporate Tax Recognition
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D1B2A] tracking-tight">
                    Top International Tax Law Firm — United Arab Emirates 2026 (Clutch)
                  </h3>
                  <p className="text-sm text-[#475569] leading-[1.65]">
                    {CLUTCH_AWARD_CAPTION} Our UAE-licensed corporate tax desk advises UAE Mainland LLCs, Free Zone holding companies, and international groups on 9% Corporate Tax, Double Taxation Treaties, Transfer Pricing, and 0% QFZP / Small Business Relief structuring.
                  </p>
                </div>
                <ClutchAwardBadge size="md" />
              </div>
            </div>
          </section>
        ) : currentService.id === "cfo-advisory" ? (
          <section
            aria-label="3x Clutch 2026 UAE Leader Award Recognition"
            className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-10 lg:py-12"
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center gap-6 shadow-xs">
                <ClutchAwardBadge size="md" />
                <div className="space-y-1.5">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                    3x Clutch 2026 UAE Leader · International Tax, Forecasting &amp; Risk Advisory
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D1B2A] tracking-tight">
                    Top International Tax Law Firm, Financial Forecast &amp; Risk Advisory Consultants — UAE 2026
                  </h2>
                  <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[65ch]">
                    {CLUTCH_AWARD_CAPTION} Our Fractional CFO &amp; Financial Advisory desk delivers rolling 13-week cash-flow forecasts, financial risk controls, investor-grade three-statement IFRS models, and UAE Corporate Tax scenario planning for Mainland and Free Zone leadership teams.
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : undefined
      }
      processHeading="How We Work"
      processSubheading="A structured 4-step engagement built for clean handoffs, predictable timelines, and zero FTA penalties."
      processSteps={DEFAULT_PROCESS_STEPS}
      whoIsItForHeading="Key Outcomes & Who This Is For"
      whoIsItForSubheading="Designed for UAE Mainland and Free Zone businesses seeking accurate financial visibility and penalty-free regulatory standing."
      whoIsItForItems={currentService.benefits}
      regulatorySnapshot={{
        law: serviceMeta.law,
        authority: serviceMeta.authority,
        deadline: currentService.regulatoryDeadlines || serviceMeta.timeline,
        plan: serviceMeta.pricingTier,
      }}
      faqsHeading={`Questions About ${currentService.title}`}
      customFaqSection={
        featuredAeoFaq ? (
          <article className="rounded-2xl bg-[#FFFFFF] text-[#0D1B2A] border border-[#E2E8F0] p-6 sm:p-8 shadow-xs">
            <div className="w-10 h-[2px] bg-[#C5A059] mb-4" aria-hidden="true" />
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight leading-snug mb-3">
              {featuredAeoFaq.question}
            </h3>
            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              {featuredAeoFaq.answer}
            </p>
          </article>
        ) : undefined
      }
      faqs={serviceFaqs}
      relatedServices={relatedServices}
      closingCta={{
        eyebrow: "Direct Partner Advisory",
        title: `Ready to Streamline Your ${currentService.title}?`,
        description:
          "Book a confidential 15-minute review with Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant), for a clear fixed-fee scope and compliance timeline.",
        ctaLabel: "Book Free Consultation",
      }}
      onNavigate={onNavigate}
      onOpenAudit={onOpenAudit}
      onOpenPrivacy={onOpenPrivacy}
      onOpenGooglePreferred={onOpenGooglePreferred}
    />
  );
};

export default ServiceDetailPage;
