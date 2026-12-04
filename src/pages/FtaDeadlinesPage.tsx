import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import TaxHubLayout from "../components/hub/TaxHubLayout";
import {
  ComplianceTable,
  ExecutiveAccordion,
} from "../components/hub/ExecutivePrimitives";
import { submitToGoogleSheetsDirectly } from "../lib/sheetsService";
import { useLanguage } from "../i18n/LanguageContext";
import { validateEmailField, validatePhoneField } from "../lib/validation";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";

interface FtaDeadlinesPageProps {
  onNavigate: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

type DeadlineCategory =
  | "All Deadlines"
  | "Corporate Tax"
  | "5% VAT"
  | "2027 E-Invoicing"
  | "Registration & Deregistration";

interface MasterDeadlineRow {
  id: string;
  date: string;
  obligation: string;
  whoMustComply: string;
  penalty: string;
  actionLabel: string;
  actionPath: string;
  categories: Exclude<DeadlineCategory, "All Deadlines">[];
  isUrgent?: boolean;
}

const FILTER_TABS: DeadlineCategory[] = [
  "All Deadlines",
  "Corporate Tax",
  "5% VAT",
  "2027 E-Invoicing",
  "Registration & Deregistration",
];

const MASTER_DEADLINES: MasterDeadlineRow[] = [
  {
    id: "vat-pre-2022-credit-cutoff",
    date: "31 Dec 2026",
    obligation: "5-Year VAT Excess Credit Refund Cutoff (pre-2022 credits)",
    whoMustComply: "VAT-registered UAE entities with unclaimed pre-2022 credits",
    penalty: "Permanent forfeiture of excess VAT credit",
    actionLabel: "Claim VAT Refund",
    actionPath: "/services/vat-compliance",
    categories: ["5% VAT"],
    isUrgent: true,
  },
  {
    id: "ct-fye-mar-2026",
    date: "31 Dec 2026",
    obligation: "Corporate Tax Return & Payment (9-month rule)",
    whoMustComply: "Companies with Financial Year End 31 March 2026",
    penalty: "AED 500/mo (months 1–12), AED 1,000/mo (13+) + 14% p.a. late payment",
    actionLabel: "File CT Return",
    actionPath: "/services/corporate-tax-advisory",
    categories: ["Corporate Tax"],
    isUrgent: true,
  },
  {
    id: "einvoicing-phase-1",
    date: "1 Jan 2027",
    obligation: "Phase 1 Mandatory UAE E-Invoicing Go-Live (Peppol PINT AE)",
    whoMustComply: "Large UAE businesses with annual revenue >= AED 50M",
    penalty: "AED 5,000/mo implementation fine + AED 100/invoice",
    actionLabel: "Read E-Invoicing Guide",
    actionPath: "/blog/uae-e-invoicing-2027-sme-asp-deadline-peppol-penalties-guide",
    categories: ["2027 E-Invoicing"],
  },
  {
    id: "vat-q4-2026",
    date: "28 Jan 2027",
    obligation: "Q4 2026 / Dec 2026 5% VAT Form 201 Filing & Payment",
    whoMustComply: "VAT-registered Mainland & Free Zone businesses",
    penalty: "AED 1,000 (1st offence) / AED 2,000 (repeat) + 14% p.a. late payment",
    actionLabel: "VAT Form 201 Desk",
    actionPath: "/services/vat-compliance",
    categories: ["5% VAT"],
  },
  {
    id: "einvoicing-phase-2-asp",
    date: "31 Mar 2027",
    obligation: "Phase 2 UAE E-Invoicing ASP Appointment Deadline",
    whoMustComply: "ALL UAE SMEs (< AED 50M revenue) doing B2B/B2G—even if not VAT registered",
    penalty: "AED 5,000/mo once mandatory phase begins",
    actionLabel: "ASP Readiness Guide",
    actionPath: "/blog/uae-e-invoicing-2027-sme-asp-deadline-peppol-penalties-guide",
    categories: ["2027 E-Invoicing"],
  },
  {
    id: "freelancer-ct-registration",
    date: "31 Mar 2027",
    obligation: "Natural Person / Freelancer Corporate Tax Registration",
    whoMustComply: "UAE freelancers, influencers & sole proprietors exceeding AED 1M gross turnover in 2026",
    penalty: "AED 10,000 late-registration fine",
    actionLabel: "Freelancer 1M Rule",
    actionPath: "/blog/uae-freelancer-sole-establishment-tax-1m-rule-vat-2026",
    categories: ["Corporate Tax", "Registration & Deregistration"],
  },
  {
    id: "new-company-ct-registration",
    date: "Within 3 Months of Incorporation",
    obligation: "New Company EmaraTax Corporate Tax Registration",
    whoMustComply: "Newly formed Dubai Mainland & Free Zone companies (e.g., Dec 2026 licence -> Mar 2027)",
    penalty: "AED 10,000 late-registration fine",
    actionLabel: "Day-1 Company Setup",
    actionPath: "/company-setup",
    categories: ["Corporate Tax", "Registration & Deregistration"],
  },
  {
    id: "einvoicing-phase-2-golive",
    date: "1 Jul 2027",
    obligation: "Phase 2 Mandatory UAE E-Invoicing Go-Live",
    whoMustComply: "UAE SMEs (< AED 50M revenue) on B2B/B2G transactions",
    penalty: "AED 5,000/mo + AED 100/missed e-invoice (cap AED 5,000/mo)",
    actionLabel: "SME Go-Live Checklist",
    actionPath: "/blog/uae-e-invoicing-2027-sme-asp-deadline-peppol-penalties-guide",
    categories: ["2027 E-Invoicing"],
  },
  {
    id: "ct-7-month-waiver-cutoff",
    date: "31 Jul 2027",
    obligation: "7-Month AED 10,000 Penalty Waiver Filing Cutoff",
    whoMustComply: "31 Dec 2026 FYE entities filing their FIRST Corporate Tax return to waive/refund the AED 10K late-registration fine",
    penalty: "Loss of automatic AED 10,000 penalty waiver",
    actionLabel: "0% SBR & Waiver Guide",
    actionPath: "/small-business-tax-relief",
    categories: ["Corporate Tax", "Registration & Deregistration"],
  },
  {
    id: "ct-fye-dec-2026",
    date: "30 Sep 2027",
    obligation: "Standard 9-Month Corporate Tax Return & Payment",
    whoMustComply: "Calendar-year UAE companies & registered natural persons (FYE 31 Dec 2026)",
    penalty: "AED 500/mo (first 12 mos) + 14% p.a. late payment",
    actionLabel: "Corporate Tax Filing",
    actionPath: "/services/corporate-tax-advisory",
    categories: ["Corporate Tax"],
  },
  {
    id: "einvoicing-phase-3",
    date: "1 Oct 2027",
    obligation: "Phase 3 Mandatory UAE E-Invoicing Go-Live",
    whoMustComply: "In-scope UAE Government Entities (B2G)",
    penalty: "Statutory administrative penalties",
    actionLabel: "Phase 3 Rules",
    actionPath: "/blog/uae-e-invoicing-2027-sme-asp-deadline-peppol-penalties-guide",
    categories: ["2027 E-Invoicing"],
  },
  {
    id: "deregistration-vat-ct",
    date: "Within 20 Business Days / 3 Months of Closure",
    obligation: "VAT Deregistration (20 business days) & Corporate Tax Deregistration (3 months)",
    whoMustComply: "Closing, dissolved, or liquidated UAE entities",
    penalty: "AED 1,000/mo up to AED 10,000 per tax",
    actionLabel: "Deregistration Guide",
    actionPath: "/blog/uae-corporate-tax-deregistration-liquidation-penalties-2026",
    categories: ["5% VAT", "Corporate Tax", "Registration & Deregistration"],
  },
  {
    id: "sbr-2029-cutoff",
    date: "31 Dec 2029",
    obligation: "Extended 0% Small Business Relief Eligibility Cutoff",
    whoMustComply: "Eligible UAE Resident Persons with revenue <= AED 3,000,000 (MD 131/2026)",
    penalty: "Standard 9% CT applies above AED 375K profit if not elected",
    actionLabel: "Check 0% SBR Eligibility",
    actionPath: "/small-business-tax-relief",
    categories: ["Corporate Tax"],
  },
];

interface FyeOption {
  value: "dec" | "mar" | "jun" | "sep";
  label: string;
  fyeDisplay: string;
  standardDueDate: string;
  waiverCutoffDate: string;
  waiverNote: string;
}

const FYE_CHECKER_OPTIONS: FyeOption[] = [
  {
    value: "dec",
    label: "December 31 (Calendar Year — FYE 31 Dec 2026)",
    fyeDisplay: "31 December 2026",
    standardDueDate: "30 September 2027",
    waiverCutoffDate: "31 July 2027",
    waiverNote:
      "File your first Corporate Tax return by 31 July 2027 (within 7 months) to qualify for automatic AED 10,000 late-registration penalty waiver or refund.",
  },
  {
    value: "mar",
    label: "March 31 (FYE 31 Mar 2026 / 31 Mar 2027)",
    fyeDisplay: "31 March 2026 (Active) · 31 March 2027 (Next)",
    standardDueDate: "31 December 2026",
    waiverCutoffDate: "31 October 2026 (FYE 2026) · 31 October 2027 (FYE 2027)",
    waiverNote:
      "FYE 31 March 2026 Corporate Tax returns and payments are due 31 December 2026; newly formed FYE 31 March 2027 companies must file by 31 October 2027 for the 7-month waiver.",
  },
  {
    value: "jun",
    label: "June 30 (FYE 30 Jun 2026)",
    fyeDisplay: "30 June 2026",
    standardDueDate: "31 March 2027",
    waiverCutoffDate: "31 January 2027",
    waiverNote:
      "Submit your first Corporate Tax return on EmaraTax by 31 January 2027 (7 months from FYE) to waive or refund an AED 10,000 late-registration fine.",
  },
  {
    value: "sep",
    label: "September 30 (FYE 30 Sep 2026)",
    fyeDisplay: "30 September 2026",
    standardDueDate: "30 June 2027",
    waiverCutoffDate: "30 April 2027",
    waiverNote:
      "Submit your first Corporate Tax return on EmaraTax by 30 April 2027 (7 months from FYE) to secure the AED 10,000 late-registration penalty waiver.",
  },
];

const TOC_ITEMS = [
  { id: "master-calendar", label: "2026–2027 Master Calendar" },
  { id: "deadline-checker", label: "CT Deadline Checker" },
  { id: "help-hub", label: "Deadline Support Desks" },
  { id: "penalties", label: "FTA Penalty Schedule" },
  { id: "schedule", label: "Reserve Filing Slot" },
  { id: "faqs", label: "Deadline FAQs" },
];

export const FTA_DEADLINES_PAGE_TITLE =
  "UAE FTA Tax Deadlines 2026–2027: VAT & CT Dates | DiasUAE";
export const FTA_DEADLINES_PAGE_DESC =
  "Check every 2026–2027 UAE FTA deadline: Dec 31 VAT cutoff, Mar 31 ASP & freelancer CT dates, Sep 30 filing & AED 10K waivers. Updated Dec 2026.";
export const FTA_DEADLINES_CANONICAL_PATH = "/fta-deadlines";
export const FTA_DEADLINES_CANONICAL_URL = "https://diasuae.ae/fta-deadlines";

export const DEADLINES_FAQS = [
  {
    question: "What happens on 31 December 2026 for UAE VAT credits and Corporate Tax?",
    answer:
      "31 December 2026 triggers three major UAE FTA cutoffs: (1) VAT-registered entities face the 5-year statutory expiry cutoff to claim unclaimed pre-2022 excess VAT credits before permanent forfeiture, (2) UAE companies with a 31 March 2026 financial year-end must file and pay their 9-month Corporate Tax return on EmaraTax, and (3) calendar-year companies close the window to finalize 2026 founder salary/dividend resolutions and verify 0% QFZP 5% de minimis compliance.",
  },
  {
    question: "How do I waive the AED 10,000 UAE Corporate Tax late-registration penalty?",
    answer:
      "Under the Federal Tax Authority penalty waiver initiative, UAE companies and registered natural persons penalized AED 10,000 for late Corporate Tax registration qualify for an automatic waiver or EmaraTax credit refund when they submit their first Corporate Tax return within 7 months (instead of 9 months) from the end of their first tax period—for example, by 31 July 2027 for a 31 December 2026 financial year-end.",
  },
  {
    question: "What is the 31 March 2027 UAE E-Invoicing ASP deadline for SMEs?",
    answer:
      "By 31 March 2027, all UAE SMEs with annual revenue under AED 50,000,000 conducting B2B or B2G transactions—even if they are not VAT registered—must obtain their FTA Tax Identification Number (TIN) and formally appoint an accredited Service Provider (ASP) ahead of the mandatory 1 July 2027 Phase 2 Peppol PINT AE e-invoicing go-live to avoid AED 5,000/month implementation penalties.",
  },
  {
    question: "When must UAE freelancers crossing AED 1M register for Corporate Tax?",
    answer:
      "Under FTA Decision No. 3 of 2024, any UAE natural person, freelancer, influencer, or sole establishment whose gross business turnover exceeds AED 1,000,000 during the 2026 calendar year must register for Corporate Tax on EmaraTax by 31 March 2027, or face an automatic AED 10,000 late-registration fine.",
  },
  {
    question: "What is the deadline to deregister a closed UAE company on EmaraTax?",
    answer:
      "Closing, dissolved, or liquidated UAE entities must submit a VAT deregistration application within 20 business days of ceasing taxable supplies and a Corporate Tax deregistration application within 3 months of licence cancellation or liquidation. Missing either window triggers AED 1,000/month in administrative fines up to AED 10,000 per tax.",
  },
  {
    question: "How much does DiasUAE charge for ongoing monthly UAE tax compliance?",
    answer:
      "DiasUAE (Dias Accounting and Tax Consulting LLC) offers fixed-fee monthly UAE accounting and tax packages with zero hidden fees: Business Starter at AED 4,000/year (billed annually, or AED 500/month monthly) covering monthly IFRS bookkeeping and annual Corporate Tax / 0% SBR filing; Corporate Growth at AED 600/month (billed AED 6,000/year, or AED 750/month monthly) adding quarterly 5% VAT Form 201 and 2027 E-Invoicing readiness; and Enterprise & CFO at AED 1,000/month (billed AED 10,000/year, or AED 1,250/month monthly) adding 0% QFZP compliance, audit prep, TRC support, and fractional CFO oversight (all + 5% VAT).",
  },
];

/**
 * Valid Schema.org @graph combining WebPage (with dateModified: 2026-12-01)
 * and FAQPage matching all 6 visible FAQs verbatim.
 */
export const FTA_DEADLINES_GRAPH_JSONLD: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${FTA_DEADLINES_CANONICAL_URL}#webpage`,
      url: FTA_DEADLINES_CANONICAL_URL,
      name: FTA_DEADLINES_PAGE_TITLE,
      description: FTA_DEADLINES_PAGE_DESC,
      datePublished: "2026-01-15",
      dateModified: "2026-12-01",
      inLanguage: "en-AE",
      isPartOf: { "@id": "https://diasuae.ae/#website" },
      about: { "@id": "https://diasuae.ae/#organization" },
      author: {
        "@type": "Person",
        name: "Glen Dias",
        jobTitle: "UAE Accounting & Tax Consultant & Managing Director",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${FTA_DEADLINES_CANONICAL_URL}#faqs`,
      url: FTA_DEADLINES_CANONICAL_URL,
      name: "UAE FTA Tax Deadlines 2026–2027 FAQs",
      description: FTA_DEADLINES_PAGE_DESC,
      inLanguage: "en-AE",
      mainEntity: DEADLINES_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

function computeDaysToDec312026(): number {
  const targetUtcMs = Date.parse("2026-12-31T23:59:59+04:00");
  const diffMs = targetUtcMs - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

const HERO_WHATSAPP_URL =
  "https://wa.me/971529226958?text=Hi%20Glen%2C%20I%20checked%20your%202026-2027%20UAE%20FTA%20Deadlines%20page%20and%20want%20to%20confirm%20my%20company%27s%20next%20filing%20deadlines.";

export const FtaDeadlinesPage: React.FC<FtaDeadlinesPageProps> = ({
  onNavigate,
  onOpenAudit,
  onOpenPrivacy,
  onOpenGooglePreferred,
}) => {
  const { language } = useLanguage();
  const isAr = language === "ar";

  const [daysToDec31, setDaysToDec31] = useState<number>(() => computeDaysToDec312026());
  const [activeCategory, setActiveCategory] = useState<DeadlineCategory>("All Deadlines");
  const [selectedFye, setSelectedFye] = useState<FyeOption["value"]>("dec");

  // Consultation Form State
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setDaysToDec31(computeDaysToDec312026());
    const interval = window.setInterval(() => {
      setDaysToDec31(computeDaysToDec312026());
    }, 60 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    applyPageSEO({
      title: FTA_DEADLINES_PAGE_TITLE,
      description: FTA_DEADLINES_PAGE_DESC,
      canonicalPath: FTA_DEADLINES_CANONICAL_PATH,
      keywords:
        "UAE FTA tax deadlines 2026 2027, Dec 31 UAE VAT refund cutoff, Mar 31 UAE E-Invoicing ASP deadline, freelancer corporate tax registration 1M, AED 10000 waiver 7 months, Sep 30 corporate tax filing UAE",
    });

    upsertJsonLd("page-deadlines-graph-jsonld", FTA_DEADLINES_GRAPH_JSONLD);
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Tax Compliance Hubs", path: "/uae-tax-planner" },
          { name: "FTA Tax Deadlines", path: FTA_DEADLINES_CANONICAL_PATH },
        ],
        `${FTA_DEADLINES_CANONICAL_URL}#breadcrumb`
      )
    );

    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      removeJsonLd("page-deadlines-graph-jsonld");
      removeJsonLd("page-breadcrumb-jsonld");
    };
  }, []);

  const filteredDeadlines = useMemo(() => {
    if (activeCategory === "All Deadlines") return MASTER_DEADLINES;
    return MASTER_DEADLINES.filter((row) => row.categories.includes(activeCategory));
  }, [activeCategory]);

  const activeFyeOption = useMemo(
    () => FYE_CHECKER_OPTIONS.find((opt) => opt.value === selectedFye) || FYE_CHECKER_OPTIONS[0],
    [selectedFye]
  );

  const checkerWhatsappUrl = useMemo(() => {
    const msg = `Hi Glen, my UAE company financial year-end is ${activeFyeOption.fyeDisplay} (9-month CT deadline: ${activeFyeOption.standardDueDate}). I would like DiasUAE to handle my Corporate Tax and VAT filings (from AED 4,000/year).`;
    return `https://wa.me/971529226958?text=${encodeURIComponent(msg)}`;
  }, [activeFyeOption]);

  const handleInternalLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !email.trim() || !phone.trim()) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    const emailCheck = validateEmailField(email, isAr ? "ar" : "en");
    if (!emailCheck.isValid) {
      setErrorMessage(emailCheck.error || "Please enter a valid work email address.");
      return;
    }

    const phoneCheck = validatePhoneField(phone, isAr ? "ar" : "en");
    if (!phoneCheck.isValid) {
      setErrorMessage(phoneCheck.error || "Please enter a valid phone number.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await submitToGoogleSheetsDirectly({
        name: contactName,
        email,
        phone,
        company: `${companyName} (FYE: ${activeFyeOption.fyeDisplay} | 9-Mo CT Due: ${activeFyeOption.standardDueDate})`,
        serviceType: "2026-2027 FTA Deadlines & Penalty Shield Consultation",
      });
      setSubmitted(true);
    } catch (err) {
      console.error("Deadline Lead submission failed:", err);
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const heroExtraContent = (
    <div className="space-y-6">
      {/* Urgent Countdown & Direct AEO Answer Box */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#C5A059] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="w-5 h-5 text-[#1B4332] shrink-0" aria-hidden="true" />
            <span className="text-sm sm:text-base font-bold text-[#070D19]">
              Year-End FTA Alert: 31 December 2026 Cutoffs Approaching
            </span>
          </div>
          <div className="inline-flex items-baseline gap-1.5 text-sm font-bold text-[#1B4332] bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg px-3.5 py-1.5 tabular-nums shrink-0 self-start sm:self-auto">
            <span suppressHydrationWarning className="text-lg font-extrabold text-[#070D19]">
              {daysToDec31}
            </span>
            <span className="text-xs font-semibold text-[#1B4332]">
              {daysToDec31 === 1 ? "day" : "days"} left to 31 Dec 2026
            </span>
          </div>
        </div>

        <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
          Every UAE Mainland and Free Zone company faces three immediate year-end Federal Tax Authority milestones on{" "}
          <strong className="text-[#070D19] font-semibold">31 December 2026</strong>:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs sm:text-sm">
          <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-4 space-y-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#856422]">
              (a) 5-Year VAT Credit Cutoff
            </span>
            <p className="text-[#334155] leading-snug">
              Final day to claim unclaimed <strong className="text-[#070D19]">pre-2022 excess VAT credits</strong> on EmaraTax before permanent 5-year statutory forfeiture.
            </p>
          </div>
          <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-4 space-y-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#856422]">
              (b) Mar 31 FYE Corporate Tax
            </span>
            <p className="text-[#334155] leading-snug">
              Hard <strong className="text-[#070D19]">9-month Corporate Tax filing &amp; payment deadline</strong> for companies with a 31 March 2026 financial year-end.
            </p>
          </div>
          <div className="rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-4 space-y-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#856422]">
              (c) 2026 Year-End Close
            </span>
            <p className="text-[#334155] leading-snug">
              Closing window for calendar-year <strong className="text-[#070D19]">founder salary/dividend resolutions</strong> and <strong className="text-[#070D19]">0% QFZP 5% de minimis</strong> checks.
            </p>
          </div>
        </div>
      </div>

      {/* High-Contrast Hero CTAs */}
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
        <a
          href={HERO_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-xs whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Check My Deadlines on WhatsApp (+971 52 922 6958)</span>
        </a>
        <a
          href="/uae-tax-planner"
          onClick={(e) => handleInternalLink(e, "/uae-tax-planner")}
          className="min-h-[48px] px-6 py-3 rounded-xl bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#1B4332] border-2 border-[#1B4332] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <span>Calculate My 2026 Tax (Free)</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </div>
  );

  return (
    <TaxHubLayout
      currentPath={FTA_DEADLINES_CANONICAL_PATH}
      breadcrumbName="FTA Tax Deadlines 2026–2027"
      updatedTag="UAE Federal Tax Authority Statutory Calendar · 2026–2027"
      title="UAE FTA Tax Deadlines 2026–2027: Complete Calendar"
      trustLine={
        <span className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#334155]">
          <ShieldCheck className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
          <span>
            Updated <strong className="text-[#070D19]">1 December 2026</strong> · Reviewed by{" "}
            <strong className="text-[#070D19]">Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant)</strong> (DiasUAE, SHAMS Licence 2646813.01)
          </span>
        </span>
      }
      overview="Track every statutory 2026–2027 UAE Federal Tax Authority (FTA) filing, registration, deregistration, and 2027 Peppol E-Invoicing cutoff on EmaraTax—plus check your exact 9-month Corporate Tax due date and 7-month AED 10,000 penalty waiver window."
      heroExtra={heroExtraContent}
      keyFigures={[
        { value: "31 Dec 2026", label: "Pre-2022 VAT Credit Cutoff" },
        { value: "31 Mar 2027", label: "SME ASP & AED 1M Freelancer CT" },
        { value: "31 Jul 2027", label: "7-Month AED 10K Waiver Cutoff" },
        { value: "30 Sep 2027", label: "FYE Dec 2026 9-Month CT Filing" },
      ]}
      tocItems={TOC_ITEMS}
      guidancePrompt="Approaching 31 December 2026 or the 31 March 2027 SME E-Invoicing ASP cutoff? Speak directly with Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant)."
      closingCta={{
        eyebrow: "Early-Filing Protection · Fixed Retainers From AED 4,000/year",
        title: "Submit Returns 30 Days Ahead of Every EmaraTax Deadline",
        description:
          "We close monthly IFRS books, reconcile Form 201 VAT returns, track 0% QFZP de minimis ratios, and file Corporate Tax returns early—eliminating FTA fines permanently.",
        ctaLabel: "Book Free Consultation",
      }}
      onNavigate={onNavigate}
      onOpenAudit={onOpenAudit}
      onOpenPrivacy={onOpenPrivacy}
      onOpenGooglePreferred={onOpenGooglePreferred}
    >
      {/* 1. Interactive 2026–2027 FTA Deadlines Master Table with Category Filter Tabs */}
      <section id="master-calendar" className="scroll-mt-28 space-y-6">
        <div className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
            Master Statutory Schedule · 2026–2029
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight">
            2026–2027 UAE FTA Deadlines Master Calendar
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[68ch]">
            Filter all official EmaraTax Corporate Tax, 5% VAT, 2027 Peppol E-Invoicing, and registration/deregistration deadlines by category.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter UAE FTA deadlines by category"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeCategory === tab;
            const count =
              tab === "All Deadlines"
                ? MASTER_DEADLINES.length
                : MASTER_DEADLINES.filter((row) => row.categories.includes(tab)).length;

            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(tab)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? "bg-[#1B4332] border-[#1B4332] text-white shadow-xs"
                    : "bg-[#FFFFFF] border-[#CBD5E1] text-[#070D19] hover:border-[#1B4332] hover:text-[#1B4332]"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`ml-1.5 text-[11px] tabular-nums ${
                    isActive ? "text-emerald-100" : "text-[#64748B]"
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Responsive Master Table */}
        <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs">
          <table className="w-full text-left border-collapse text-sm min-w-[740px]">
            <caption className="sr-only">
              2026–2027 UAE Federal Tax Authority deadlines, compliance obligations, penalties, and action guides
            </caption>
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider text-[#475569]">
                <th scope="col" className="px-4 py-3.5 font-semibold w-[16%]">
                  Date
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold w-[25%]">
                  Compliance Obligation
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold w-[25%]">
                  Who Must Comply
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold w-[21%]">
                  Penalty for Missing
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold w-[13%]">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredDeadlines.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[#F8FAFC] transition-colors align-top"
                >
                  <td className="px-4 py-4 font-bold text-[#070D19] tabular-nums">
                    <span className={row.isUrgent ? "text-[#1B4332]" : "text-[#070D19]"}>
                      {row.date}
                    </span>
                    {row.isUrgent && (
                      <span className="block text-[11px] font-semibold text-[#856422] mt-0.5">
                        Immediate Cutoff
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#070D19] leading-snug">
                    {row.obligation}
                  </td>
                  <td className="px-4 py-4 text-[#475569] leading-snug">
                    {row.whoMustComply}
                  </td>
                  <td className="px-4 py-4 text-[#334155] leading-snug">
                    {row.penalty}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <a
                      href={row.actionPath}
                      onClick={(e) => handleInternalLink(e, row.actionPath)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] hover:text-[#143326] underline underline-offset-2 transition-colors"
                    >
                      <span>{row.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Interactive "My Corporate Tax Deadline Checker" Mini-Widget */}
      <section id="deadline-checker" className="scroll-mt-28 pt-2 space-y-5">
        <div className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
            1-Step Interactive Tool
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight">
            My Corporate Tax Deadline Checker
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[68ch]">
            Select your company&apos;s financial year-end month to instantly see your standard 9-month Corporate Tax filing deadline and your 7-month first-return AED 10,000 penalty waiver cutoff.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="fye-month-selector"
              className="block text-sm font-bold text-[#070D19]"
            >
              Select Your Company Financial Year-End Month
            </label>
            <select
              id="fye-month-selector"
              value={selectedFye}
              onChange={(e) => setSelectedFye(e.target.value as FyeOption["value"])}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-sm sm:text-base font-semibold text-[#070D19] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15 cursor-pointer"
            >
              {FYE_CHECKER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Standard 9-Month Corporate Tax Filing &amp; Payment Due Date
              </span>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tabular-nums">
                {activeFyeOption.standardDueDate}
              </div>
              <p className="text-xs text-[#475569]">
                Financial Year-End: <strong className="text-[#070D19]">{activeFyeOption.fyeDisplay}</strong>
              </p>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#C5A059] p-5 space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                7-Month First-Return AED 10,000 Penalty Waiver Cutoff Date
              </span>
              <div className="font-display text-xl sm:text-2xl font-bold text-[#1B4332] tabular-nums leading-snug">
                {activeFyeOption.waiverCutoffDate}
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                {activeFyeOption.waiverNote}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E2E8F0] pt-5">
            <a
              href={checkerWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-xs whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Have DiasUAE Handle My Filing (From AED 4,000/year)</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
            <span className="text-xs text-[#64748B]">
              Fixed retainers · Unlimited transactions · Glen Dias, Founder, DiasUAE
            </span>
          </div>
        </div>
      </section>

      {/* 3. Internal Linking Hub to Money Pages & Guides */}
      <section id="help-hub" className="scroll-mt-28 pt-2 space-y-5">
        <div className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
            Direct Execution Desks
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight">
            Need Help Meeting an Upcoming Deadline?
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[68ch]">
            Jump directly to our fixed-fee packages, statutory dividend audit desk, Free Zone 0% QFZP advisory, or rapid backlog catch-up accounting team.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="/pricing"
            onClick={(e) => handleInternalLink(e, "/pricing")}
            className="group rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1B4332] p-6 flex flex-col justify-between gap-4 transition-all shadow-xs"
          >
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                Fixed-Fee Retainers · Unlimited Transactions
              </span>
              <h3 className="font-display text-lg font-bold text-[#070D19] group-hover:text-[#1B4332] transition-colors">
                Fixed-Fee UAE Accounting Packages from AED 4,000/year
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Business Starter (AED 4,000/year), Corporate Growth with quarterly VAT &amp; 2027 E-Invoicing (AED 6,000/year), and Enterprise &amp; CFO (AED 10,000/year).
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332]">
              <span>View Pricing Packages</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="/dividends-audit"
            onClick={(e) => handleInternalLink(e, "/dividends-audit")}
            className="group rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1B4332] p-6 flex flex-col justify-between gap-4 transition-all shadow-xs"
          >
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                Interim &amp; Final Profit Distributions
              </span>
              <h3 className="font-display text-lg font-bold text-[#070D19] group-hover:text-[#1B4332] transition-colors">
                5-Day Statutory Dividends Audit in Dubai
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Signed IFRS distributable profit certification, 10% legal reserve checks, and UAE bank remittance clearance in 5 business days.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332]">
              <span>Explore Dividends Audit</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="/tax-planning-difc"
            onClick={(e) => handleInternalLink(e, "/tax-planning-difc")}
            className="group rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1B4332] p-6 flex flex-col justify-between gap-4 transition-all shadow-xs"
          >
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                DIFC, DTEC, DMCC, IFZA &amp; SHAMS
              </span>
              <h3 className="font-display text-lg font-bold text-[#070D19] group-hover:text-[#1B4332] transition-colors">
                DIFC Tax Planning &amp; Compliance Services
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Verify your 5% de minimis ratio, mandatory annual audited IFRS accounts, and Free Zone economic substance before year-end close.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332]">
              <span>Review 0% QFZP Rules</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="/blog/uae-tax-residency-certificate-trc-fees-emaratax-guide-2026"
            onClick={(e) =>
              handleInternalLink(
                e,
                "/blog/uae-tax-residency-certificate-trc-fees-emaratax-guide-2026"
              )
            }
            className="group rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1B4332] p-6 flex flex-col justify-between gap-4 transition-all shadow-xs"
          >
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                EmaraTax Treaty Relief · 2026
              </span>
              <h3 className="font-display text-lg font-bold text-[#070D19] group-hover:text-[#1B4332] transition-colors">
                UAE Tax Residency Certificate (TRC) 2026 Guide
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Check exact EmaraTax TRC fees, corporate &amp; individual eligibility rules, and Double Taxation Agreement filing steps.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332]">
              <span>Read 2026 TRC Guide</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="/blog/uae-backlog-accounting-catch-up-bookkeeping-fta-fines-2026"
            onClick={(e) =>
              handleInternalLink(
                e,
                "/blog/uae-backlog-accounting-catch-up-bookkeeping-fta-fines-2026"
              )
            }
            className="group sm:col-span-2 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#1B4332] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-xs"
          >
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#856422]">
                5–7 Day Historical Ledger Cleanup
              </span>
              <h3 className="font-display text-lg font-bold text-[#070D19] group-hover:text-[#1B4332] transition-colors">
                Overdue Books? Backlog Catch-Up Accounting
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Reconstruct messy or overdue financial years fast (from AED 2,500/FY) so you hit your 7-month waiver or 9-month filing cutoff cleanly.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] shrink-0">
              <span>Read Backlog Cleanup Guide</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </section>

      {/* 4. FTA Administrative Penalty Schedule */}
      <section id="penalties" className="scroll-mt-28 pt-2 space-y-5">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#070D19] tracking-tight">
            FTA Administrative Penalty Summary (2026–2027)
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[68ch]">
            Key statutory penalties under Cabinet Decision No. 75 of 2023 and UAE E-Invoicing enforcement rules.
          </p>
        </div>

        <ComplianceTable
          caption="UAE Federal Tax Authority administrative penalty schedule"
          columns={[
            { key: "obligation", label: "Missed Statutory Obligation" },
            { key: "fine", label: "Statutory Fine", highlight: true },
            { key: "details", label: "Escalation & Waiver Rule" },
          ]}
          rows={[
            {
              obligation: "Late Corporate Tax / VAT Registration",
              fine: "AED 10,000",
              details: "Waivable for CT if first return is filed within 7 months of first tax period end.",
            },
            {
              obligation: "Late Corporate Tax Return & Payment",
              fine: "AED 500 / month",
              details: "AED 1,000/month from month 13 onward, plus 14% p.a. late payment interest.",
            },
            {
              obligation: "Late 5% VAT Form 201 Filing",
              fine: "AED 1,000 / 2,000",
              details: "AED 1,000 first offence, AED 2,000 repeat within 24 months, plus 14% p.a. late payment.",
            },
            {
              obligation: "2027 UAE E-Invoicing Non-Compliance",
              fine: "AED 5,000 / month",
              details: "Applies for late ASP implementation, plus AED 100 per missed e-invoice (cap AED 5,000/mo).",
            },
            {
              obligation: "Late VAT or Corporate Tax Deregistration",
              fine: "AED 1,000 / month",
              details: "Capped at AED 10,000 per tax if closed entities miss 20 business days (VAT) or 3 months (CT).",
            },
          ]}
        />
      </section>

      {/* 5. Reserve Audit & Filing Slot */}
      <section id="schedule" className="scroll-mt-28 pt-2 space-y-5">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#070D19] tracking-tight">
            Reserve Your Filing &amp; Compliance Slot
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-[1.65] max-w-[68ch]">
            Lock in a dedicated filing slot with DiasUAE so our chartered accountants reconcile your ledgers and submit on EmaraTax well ahead of your statutory cutoff.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-6 sm:p-8 shadow-xs">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#1B4332] mx-auto" />
              <h3 className="font-display font-bold text-lg text-[#070D19]">
                Filing Consultation Requested
              </h3>
              <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                Our UAE-licensed advisory team will contact you within 2 business hours to confirm your exact EmaraTax deadline schedule and document checklist.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitLead} className="space-y-4">
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dl-company" className="block text-xs font-semibold text-[#070D19] mb-1.5">
                    Company Name *
                  </label>
                  <input
                    id="dl-company"
                    type="text"
                    placeholder="e.g. Apex Global Trading LLC"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] text-sm text-[#070D19] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="dl-contact" className="block text-xs font-semibold text-[#070D19] mb-1.5">
                    Contact Name *
                  </label>
                  <input
                    id="dl-contact"
                    type="text"
                    placeholder="e.g. Omar Al-Farsi"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] text-sm text-[#070D19] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="dl-email" className="block text-xs font-semibold text-[#070D19] mb-1.5">
                    Corporate Email *
                  </label>
                  <input
                    id="dl-email"
                    type="email"
                    placeholder="sarah@company.ae"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] text-sm text-[#070D19] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="dl-phone" className="block text-xs font-semibold text-[#070D19] mb-1.5">
                    UAE Phone / WhatsApp *
                  </label>
                  <input
                    id="dl-phone"
                    type="tel"
                    placeholder="+971 50 000 0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] text-sm text-[#070D19] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? "Submitting Request..." : "Secure Audit & Filing Slot"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 6. Expanded 6-Question FAQ Section (100% Verbatim Match with JSON-LD FAQPage) */}
      <section id="faqs" className="scroll-mt-28 pt-2 space-y-5">
        <div className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
            2026–2027 Statutory Rules &amp; Answers
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight">
            UAE FTA Tax Deadlines 2026–2027 FAQs
          </h2>
        </div>
        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] px-6 sm:px-8 py-2 shadow-xs">
          <ExecutiveAccordion items={DEADLINES_FAQS} defaultOpenIndex={0} />
        </div>
      </section>
    </TaxHubLayout>
  );
};

export default FtaDeadlinesPage;
