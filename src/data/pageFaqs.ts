import type { FAQSchemaItem } from "../lib/seo";

/**
 * Single source of truth for page-level FAQs shared verbatim between:
 *  1. Visible React FAQ sections (featured cards + accordions)
 *  2. Client-side JSON-LD FAQPage injection (upsertJsonLd)
 *  3. Build-time SSG pre-rendering (src/lib/ssrRouteMeta.ts -> scripts/prerender.mjs)
 *  4. Server-side crawler fallback (server/metaPrerender.ts)
 *
 * Keeping every question and answer in one module guarantees 100% parity
 * between visible page copy and Schema.org FAQPage structured data.
 */

export const DIVIDENDS_FEATURED_FAQ: FAQSchemaItem = {
  question:
    "When is a Dividends Audit Dubai or DIFC & UAE Mainland Statutory Dividends Audit required?",
  answer:
    "A Dividends Audit Dubai or DIFC & UAE Mainland Statutory Dividends Audit is required whenever a Dubai Mainland LLC, DIFC entity, or UAE Free Zone company distributes an Interim & Final Dividends Audit payout, certifying realized distributable profits and 10% legal reserves under UAE Commercial Companies Law, confirming post-payout solvency for UAE banks, and protecting 0% Corporate Tax compliance.",
};

export const DIVIDENDS_ACCORDION_FAQS: FAQSchemaItem[] = [
  {
    question: "How fast can DiasUAE deliver an Interim & Final Dividends Audit in Dubai and DIFC?",
    answer:
      "DiasUAE (Dias Accounting and Tax Consulting LLC) delivers a complete Interim & Final Dividends Audit in 5 business days across Dubai Mainland, DIFC, DTEC, DMCC, IFZA, and SHAMS: Day 1 covers trial balance and 10% legal reserve verification, Days 2–3 complete IFRS solvency and working-capital testing, and Days 4–5 deliver the signed statutory audit report and bank clearance certificate.",
  },
  {
    question: "What documents do UAE banks require to release dividend wire transfers?",
    answer:
      "Tier-1 UAE corporate banks (including Emirates NBD, FAB, ADCB, and Mashreq) require signed IFRS audited financial statements, a formal Board or AGM Dividend Resolution, a post-distribution solvency confirmation, and a signed statutory auditor certificate validating realized distributable profits.",
  },
  {
    question: "Are dividends paid by a UAE company subject to UAE withholding or Corporate Tax?",
    answer:
      "No. Under Article 45 of UAE Federal Decree-Law No. 47, outbound dividend payments attract 0% UAE withholding tax and 0% UAE personal income tax. Properly audited dividends also protect shareholders under Article 23 (Participation Exemption) and prevent FTA reclassification as non-arm's-length remuneration under Article 36.",
  },
];

export const ALL_DIVIDEND_SCHEMA_FAQS: FAQSchemaItem[] = [
  DIVIDENDS_FEATURED_FAQ,
  ...DIVIDENDS_ACCORDION_FAQS,
];

export const DIFC_DTEC_FAQS: FAQSchemaItem[] = [
  {
    question: "What tax compliance DIFC companies must complete in 2026–2027?",
    answer:
      "DIFC companies must register for UAE Corporate Tax on EmaraTax, maintain adequate UAE economic substance, separate Qualifying vs. Excluded Activities under Ministerial Decision No. 229 of 2025, stay within the 5% / AED 5,000,000 de minimis cap, prepare mandatory audited IFRS financial statements under Ministerial Decision No. 84 of 2025, and file annual returns within 9 months of financial year-end.",
  },
  {
    question: "What tax services for DIFC companies does DiasUAE provide?",
    answer:
      "DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01) delivers fixed-fee DIFC accounting and tax services with unlimited transactions: monthly IFRS bookkeeping, 0% QFZP eligibility and 5% de minimis monitoring, quarterly 5% UAE VAT Form 201 filing, mandatory IFRS audit file preparation, 5-day statutory dividends audits, and annual EmaraTax Corporate Tax returns—starting from Business Starter (AED 4,000/year), Corporate Growth (AED 6,000/year), and Enterprise & CFO (AED 10,000/year), all + 5% VAT.",
  },
  {
    question: "Why hire corporate tax consultants in DIFC before closing your financial year?",
    answer:
      "Breaching any single QFZP condition—such as exceeding the 5% / AED 5,000,000 de minimis cap, earning Excluded Activity revenue, or skipping audited IFRS financial statements under MD 84/2025—automatically disqualifies a DIFC company from 0% Corporate Tax for the current year and the next 4 consecutive tax periods (5 tax periods total at 9%). Year-round monitoring by corporate tax consultants prevents irreversible 5-year disqualification.",
  },
  {
    question: "How do DIFC tax planning services optimize 0% QFZP vs. 9% Corporate Tax?",
    answer:
      "DIFC tax planning services map revenue streams against Ministerial Decision No. 229 of 2025 Qualifying Activities (such as holding shares, treasury/financing, HQ, and regulated fund/wealth management), benchmark arm's-length Transfer Pricing under Article 34, ring-fence non-qualifying mainland income, and evaluate whether 0% QFZP or 0% Small Business Relief (for revenue up to AED 3M through 2029) yields the lowest compliant tax exposure.",
  },
];

export const VAT_COMPLIANCE_FEATURED_FAQ: FAQSchemaItem = {
  question: "What is included in 5% UAE VAT compliance services at Dias Accounting?",
  answer:
    "DiasUAE's (Dias Accounting and Tax Consulting LLC) 5% UAE VAT compliance services include FTA TRN registration, quarterly Form 201 return filing, 2026 FTA Decision 13 input tax recovery reviews, tax invoice compliance audits, and VAT-to-Corporate-Tax ledger reconciliation, bundled inside transparent fixed-fee retainers starting from AED 4,000/year with unlimited transactions and zero hourly surprises.",
};

export const VAT_COMPLIANCE_ACCORDION_FAQS: FAQSchemaItem[] = [
  {
    question: "What is the threshold for mandatory UAE VAT registration?",
    answer:
      "VAT registration is mandatory when taxable supplies and imports exceed AED 375,000 in the previous 12 months or are expected to exceed that threshold in the next 30 days. Voluntary registration starts at AED 187,500.",
  },
  {
    question: "Can I reclaim VAT paid on commercial expenses and supplier invoices?",
    answer:
      "Yes. Input VAT paid on legitimate business expenses such as commercial rent, utilities, software, and professional fees is recoverable on Form VAT 201 when backed by a compliant UAE Tax Invoice.",
  },
  {
    question: "What are the penalties for late VAT return filing?",
    answer:
      "The FTA imposes an AED 1,000 administrative penalty for the first late return, rising to AED 2,000 for repeated delays within 24 months, alongside late payment surcharges.",
  },
];

export const ALL_VAT_COMPLIANCE_SCHEMA_FAQS: FAQSchemaItem[] = [
  VAT_COMPLIANCE_FEATURED_FAQ,
  ...VAT_COMPLIANCE_ACCORDION_FAQS,
];

export const CORPORATE_TAX_FEATURED_FAQ: FAQSchemaItem = {
  question: "How does Dias Accounting help UAE companies reduce 9% Corporate Tax legally in 2026?",
  answer:
    "Dias Accounting legally reduces 9% UAE Corporate Tax in 2026 through 0% Small Business Relief elections (revenue up to AED 3,000,000), 0% Qualifying Free Zone Person (QFZP) structuring, arm's-length Connected Person salary optimization, full IFRS expense substantiation, and AED 10,000 late-registration penalty waiver filings.",
};

export const CORPORATE_TAX_ACCORDION_FAQS: FAQSchemaItem[] = [
  {
    question: "Can my company claim 0% Small Business Relief (SBR)?",
    answer:
      "Yes, if your company's gross revenue is AED 3,000,000 or less in the relevant and prior tax periods under Ministerial Decision No. 73 of 2023 (extended through December 31, 2029). When elected on EmaraTax, taxable profit is treated as AED 0.",
  },
  {
    question: "When must the UAE Corporate Tax return be filed?",
    answer:
      "The annual Corporate Tax return and payment must be submitted via the FTA EmaraTax portal within 9 months following the end of your financial tax period.",
  },
  {
    question: "How can Free Zone entities qualify for 0% Corporate Tax?",
    answer:
      "A Qualifying Free Zone Person (QFZP) must maintain adequate UAE economic substance, derive Qualifying Income within the De Minimis threshold (lower of 5% or AED 5M), prepare audited IFRS financial statements, and comply with arm's-length Transfer Pricing rules.",
  },
];

export const ALL_CORPORATE_TAX_SCHEMA_FAQS: FAQSchemaItem[] = [
  CORPORATE_TAX_FEATURED_FAQ,
  ...CORPORATE_TAX_ACCORDION_FAQS,
];

export function getServiceDetailFaqParts(
  serviceId: string,
  serviceTitle: string
): {
  featuredFaq: FAQSchemaItem | null;
  accordionFaqs: FAQSchemaItem[];
  allFaqs: FAQSchemaItem[];
} {
  switch (serviceId) {
    case "vat-compliance":
      return {
        featuredFaq: VAT_COMPLIANCE_FEATURED_FAQ,
        accordionFaqs: VAT_COMPLIANCE_ACCORDION_FAQS,
        allFaqs: ALL_VAT_COMPLIANCE_SCHEMA_FAQS,
      };
    case "corporate-tax-advisory":
      return {
        featuredFaq: CORPORATE_TAX_FEATURED_FAQ,
        accordionFaqs: CORPORATE_TAX_ACCORDION_FAQS,
        allFaqs: ALL_CORPORATE_TAX_SCHEMA_FAQS,
      };
    case "accounting-bookkeeping": {
      const accordionFaqs: FAQSchemaItem[] = [
        {
          question: "What cloud accounting software does Dias support for bookkeeping?",
          answer:
            "We are certified advisors for Zoho Books, QuickBooks Online, Xero Cloud, and Wafeq. We set up automated bank statement feeds, a tailored chart of accounts, and compliant bilingual UAE tax invoice templates.",
        },
        {
          question: "Is bookkeeping included in Dias Accounting's monthly retainers?",
          answer:
            "Yes. Every fixed-fee retainer includes double-entry IFRS bookkeeping, unlimited bank and corporate card reconciliations, and monthly Balance Sheet and Profit & Loss statements starting from AED 4,000/year.",
        },
        {
          question: "Do Free Zone companies need to maintain IFRS accounting books?",
          answer:
            "Yes. Both the UAE Commercial Companies Law and UAE Corporate Tax Law require Mainland and Free Zone entities to maintain proper accounting records for at least 5 to 7 years.",
        },
      ];
      return { featuredFaq: null, accordionFaqs, allFaqs: accordionFaqs };
    }
    case "backlog-accounting": {
      const accordionFaqs: FAQSchemaItem[] = [
        {
          question: "How fast can Dias complete multi-year backlog accounting?",
          answer:
            "Our reconstruction team typically completes one full financial year within 5 to 7 business days, and two to three historical years within 10 to 14 business days.",
        },
        {
          question: "What documents are required to start historical ledger reconstruction?",
          answer:
            "We require your trade license copy, PDF or Excel bank statements for the relevant periods, and available sales invoices, supplier bills, and payroll summaries.",
        },
        {
          question: "Will the reconstructed books be accepted for Corporate Tax filing?",
          answer:
            "Yes. All backlog financial statements are prepared in strict accordance with IFRS standards and are audit-defensible for FTA EmaraTax submission.",
        },
      ];
      return { featuredFaq: null, accordionFaqs, allFaqs: accordionFaqs };
    }
    default: {
      const accordionFaqs: FAQSchemaItem[] = [
        {
          question: `How do I get started with ${serviceTitle}?`,
          answer:
            "Book a confidential 15-minute consultation with our UAE-licensed accounting and tax team. We conduct an initial compliance review and share a fixed-fee engagement scope within 2 business hours.",
        },
        {
          question: "Is the initial advisory consultation confidential?",
          answer:
            "Yes. All client discussions and financial documents are handled under strict NDA protocols and led directly by Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant).",
        },
      ];
      return { featuredFaq: null, accordionFaqs, allFaqs: accordionFaqs };
    }
  }
}

export function getServiceDetailFaqs(serviceId: string, serviceTitle: string): FAQSchemaItem[] {
  return getServiceDetailFaqParts(serviceId, serviceTitle).allFaqs;
}
