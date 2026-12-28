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
    question: "What tax services do DIFC companies need?",
    answer:
      "DIFC companies need EmaraTax Corporate Tax registration, monthly IFRS double-entry bookkeeping, 0% Qualifying Free Zone Person (QFZP) eligibility and 5% de minimis monitoring under Federal Decree-Law No. 47 of 2022 and Ministerial Decision No. 229 of 2025, mandatory audited IFRS financial statements under Ministerial Decision No. 84 of 2025, quarterly 5% UAE VAT Form 201 filings, Transfer Pricing benchmarking, and annual Corporate Tax return submission within 9 months of financial year-end. DiasUAE (SHAMS Licence 2646813.01) delivers all of these on fixed-fee annual plans with unlimited transactions from AED 4,000/year (+ 5% VAT).",
  },
  {
    question: "How do DIFC companies keep the 0% Corporate Tax rate?",
    answer:
      "To keep the 0% Corporate Tax rate as a Qualifying Free Zone Person (QFZP), a DIFC company must maintain adequate economic substance in the UAE (qualified staff, physical premises, and core income-generating activities in DIFC), derive Qualifying Income under Ministerial Decision No. 229 of 2025, keep non-qualifying revenue within the 5% or AED 5,000,000 de minimis cap (whichever is lower), comply with arm's-length Transfer Pricing rules, not elect the standard 9% regime, and prepare mandatory audited IFRS financial statements under Ministerial Decision No. 84 of 2025.",
  },
  {
    question: "Are audited financial statements mandatory in DIFC?",
    answer:
      "Yes. Audited IFRS financial statements are strictly mandatory for every DIFC company claiming 0% Qualifying Free Zone Person (QFZP) status under Ministerial Decision No. 84 of 2025—regardless of annual revenue size—as well as for DFSA-regulated firms and qualifying entities under DIFC Companies Law. Skipping an annual statutory IFRS audit automatically disqualifies a DIFC company from the 0% Corporate Tax regime.",
  },
  {
    question: "What happens if a DIFC company breaches the 5% de minimis rule?",
    answer:
      "If a DIFC company's non-qualifying revenue exceeds the lower of 5% of total revenue or AED 5,000,000 in a tax period, it automatically loses Qualifying Free Zone Person (QFZP) status for that tax period and the following 4 consecutive tax periods—5 tax periods in total. During those 5 years, all taxable profits are taxed under the standard UAE Corporate Tax regime (0% up to AED 375,000 and 9% above AED 375,000), unless the company qualifies for 0% Small Business Relief (revenue up to AED 3,000,000 through 31 December 2029).",
  },
];

export const SHARJAH_SHAMS_FAQS: FAQSchemaItem[] = [
  {
    question: "Do SHAMS Free Zone companies have to register and file UAE Corporate Tax?",
    answer:
      "Yes. Every Sharjah Media City (SHAMS) LLC, branch, and Free Zone company—as well as entities in SAIF Zone, Hamriyah Free Zone, SRTIP, and Sharjah Mainland—must register for UAE Corporate Tax on the FTA EmaraTax portal and file an annual Corporate Tax return within 9 months of financial year-end, even if tax payable is AED 0 under Small Business Relief (revenue up to AED 3,000,000 through 2029) or 0% Qualifying Free Zone Person (QFZP) status.",
  },
  {
    question: "Do Sharjah Free Zone companies need audited financial statements in 2026–2027?",
    answer:
      "Under Ministerial Decision No. 84 of 2025, any Sharjah Free Zone entity in SHAMS, SRTIP, SAIF Zone, or Hamriyah Free Zone claiming 0% Corporate Tax as a Qualifying Free Zone Person (QFZP) must prepare and maintain audited IFRS financial statements regardless of revenue size. Non-QFZP entities and Sharjah Mainland LLCs require audited statements for Corporate Tax when annual revenue exceeds AED 50,000,000, or earlier if required by their Free Zone authority for licence renewal or corporate banking.",
  },
  {
    question:
      "What new compliance rule applies to SAIF Zone and Hamriyah Free Zone distributors in 2026?",
    answer:
      "Under FTA Decision No. 6 of 2026, Qualifying Free Zone Persons operating distribution activities from UAE Designated Zones—including SAIF Zone and Hamriyah Free Zone—must obtain an independent auditor's Agreed-Upon Procedures (AUP) report prepared under ISRS 4400 verifying physical goods movement and Designated Zone distribution conditions for tax periods starting on or after 1 January 2026.",
  },
  {
    question: "How much do accounting and Corporate Tax services cost in Sharjah?",
    answer:
      "At DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01), led by Founder Glen Dias, fixed-fee annual packages in Sharjah include unlimited transactions with zero per-entry charges: Business Starter is AED 4,000/year (+ 5% VAT) for monthly IFRS bookkeeping and 0% SBR Corporate Tax filing, Corporate Growth is AED 6,000/year (+ 5% VAT) adding quarterly 5% VAT Form 201 and 9% Corporate Tax returns, and Enterprise & CFO is AED 10,000/year (+ 5% VAT) covering QFZP and Designated Zone audit readiness.",
  },
];

export const DUBAI_FREE_ZONE_FAQS: FAQSchemaItem[] = [
  {
    question: "Which accounting firm should a new Dubai free zone company choose?",
    answer:
      "A new Dubai free zone company should choose a UAE-licensed firm experienced in Qualifying Free Zone Person (QFZP) rules, IFRS double-entry bookkeeping, EmaraTax Corporate Tax registration, and MD 84/2025 audit coordination—with transparent annual fees and no per-transaction surcharges. Dias Accounting and Tax Consulting LLC (DiasUAE, SHAMS Licence 2646813.01), winner of the Middle East Prestige Awards 2026/27 and a 3x Clutch 2026 UAE Leader, supports DMCC, IFZA, DIFC, Meydan, DTEC, JAFZA, DAFZA, SHAMS, and RAKEZ companies from AED 4,000/year (+ 5% VAT) with unlimited transactions.",
  },
  {
    question:
      "Do Dubai free zone companies with 0% tax still need monthly bookkeeping and audited financials?",
    answer:
      "Yes. Under UAE Federal Decree-Law No. 47 of 2022 and Ministerial Decision No. 84 of 2025, every Qualifying Free Zone Person (QFZP) claiming the 0% Corporate Tax rate must maintain proper IFRS accounting records, register and file an annual Corporate Tax return on EmaraTax, and prepare audited IFRS financial statements—regardless of revenue size. Skipping the annual audit or breaching the 5% / AED 5,000,000 de minimis cap disqualifies the company from 0% tax for 5 tax periods.",
  },
  {
    question:
      "How much does monthly bookkeeping and corporate tax cost for a Dubai free zone company?",
    answer:
      "At DiasUAE, fixed-fee annual packages for Dubai free zone companies include unlimited transactions with zero per-invoice surcharges: Business Starter is AED 4,000/year (+ 5% VAT) for monthly IFRS bookkeeping and annual Corporate Tax filing; Corporate Growth is AED 6,000/year (+ 5% VAT) adding quarterly 5% VAT Form 201 returns and 9% CT schedules; and Enterprise & CFO is AED 10,000/year (+ 5% VAT) adding 0% QFZP de minimis tracking, mandatory audit prep, and fractional CFO oversight.",
  },
  {
    question:
      "What is the 5% / AED 5 million de minimis rule for 0% Qualifying Free Zone Persons (QFZP)?",
    answer:
      "A Free Zone company keeps its 0% QFZP rate only if non-qualifying revenue stays within the lower of 5% of total revenue or AED 5,000,000 in a tax period. Exceeding that limit disqualifies the entity from 0% Corporate Tax for the current year and the next 4 consecutive tax periods (5 years total), exposing taxable profits above AED 375,000 to the standard 9% rate.",
  },
  {
    question:
      "How do Designated Zone VAT rules apply to JAFZA, DAFZA, and SAIF Zone companies?",
    answer:
      "Goods transferred inside or between UAE Designated Zones such as JAFZA, DAFZA, and SAIF Zone can be treated as outside the scope of 5% UAE VAT when strict customs and physical movement conditions are documented. However, services supplied within Designated Zones remain subject to standard 5% VAT rules, and distributors claiming 0% QFZP status must also satisfy independent ISRS 4400 Agreed-Upon Procedures (AUP) checks under FTA Decision No. 6 of 2026.",
  },
  {
    question:
      "When must a newly incorporated Dubai free zone company register for Corporate Tax and VAT?",
    answer:
      "A newly licensed Dubai free zone juridical person must submit its EmaraTax Corporate Tax registration within 3 months of licence incorporation to avoid the automatic AED 10,000 late-registration penalty under Cabinet Decision No. 75 of 2023. Mandatory 5% VAT registration applies once taxable supplies and imports exceed AED 375,000 in the preceding 12 months (or are expected to within 30 days), with voluntary registration available from AED 187,500.",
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
