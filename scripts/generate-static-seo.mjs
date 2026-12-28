#!/usr/bin/env node
/**
 * Zero-Dependency Static SEO Pre-Renderer for diasuae.ae
 *
 * Runs automatically after `vite build` without Puppeteer, Playwright, headless
 * browsers, or SSR compilation so Firebase Hosting and GitHub Actions builds
 * stay fast and reliable.
 *
 * For every active static route AND every synced blog post slug (excluding the
 * 5 redirected duplicate slugs and any draft-* slugs), generates:
 *   - `dist/index.html` for `/`
 *   - `dist/<route>/index.html` for every other route (e.g. `dist/pricing/index.html`,
 *     `dist/corporate-tax-sharjah-shams/index.html`, `dist/blog/<slug>/index.html`)
 *
 * Injects:
 *   1. Exact route <title>, <meta name="description">, <meta name="robots">,
 *      OpenGraph & Twitter tags, <link rel="canonical" href="https://diasuae.ae<route>" />,
 *      and route-specific JSON-LD structured data inside <head>.
 *   2. Clean, visible, semantic Executive Light Dubai HTML inside <div id="root">
 *      containing <main><h1>{exact route H1}</h1><p>{summary}</p>...</main>
 *      (and full article body + links for blog posts), over which React mounts
 *      cleanly via `createRoot` with zero hydration mismatch errors.
 *   3. Updated `dist/sitemap.xml`, `public/sitemap.xml`, `dist/blogger-posts.json`,
 *      and `dist/blogger-previews.json`.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  EXCLUDED_REDIRECTED_SLUGS,
  dedupeArticleHeroImage,
  optimizeBloggerImageUrl,
  sanitizeBloggerHtml,
  scrubComplianceCopy,
  syncBloggerToPublicJson,
} from "./sync-blogger.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

const SITE_URL = "https://diasuae.ae";
const OG_IMAGES = {
  home: `${SITE_URL}/og-image.jpg`,
  pricing: `${SITE_URL}/og/pricing.jpg`,
  difc: `${SITE_URL}/og/difc-tax.jpg`,
  sharjah: `${SITE_URL}/og/sharjah-shams.jpg`,
  dividends: `${SITE_URL}/og/dividends-audit.jpg`,
  calculator: `${SITE_URL}/og/tax-calculator.jpg`,
};
const DEFAULT_OG_IMAGE = OG_IMAGES.home;
const DEFAULT_ROBOTS =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

function resolveRouteOgImage(routePath) {
  const clean = (routePath || "/").split("?")[0].split("#")[0].toLowerCase().replace(/\/+$/, "") || "/";
  if (clean === "/pricing") return OG_IMAGES.pricing;
  if (
    clean === "/tax-planning-difc" ||
    clean === "/dubai-free-zone-accounting-corporate-tax"
  ) {
    return OG_IMAGES.difc;
  }
  if (clean === "/corporate-tax-sharjah-shams") return OG_IMAGES.sharjah;
  if (clean === "/dividends-audit") return OG_IMAGES.dividends;
  if (
    clean === "/uae-tax-planner" ||
    clean === "/uae-vat-calculator" ||
    clean === "/fta-deadlines" ||
    clean === "/small-business-tax-relief"
  ) {
    return OG_IMAGES.calculator;
  }
  return OG_IMAGES.home;
}

function resolveTopicBlogOgImage(slug, title, category) {
  const haystack = `${slug || ""} ${title || ""} ${category || ""}`.toLowerCase();
  if (/difc|dtec|qfzp/.test(haystack)) return OG_IMAGES.difc;
  if (/sharjah|shams|saif|hamriyah|srtip/.test(haystack)) return OG_IMAGES.sharjah;
  if (/dividend/.test(haystack)) return OG_IMAGES.dividends;
  if (/pric|package|cost|fee/.test(haystack)) return OG_IMAGES.pricing;
  if (/calculator|planner|deadline|small-business-relief|sbr/.test(haystack)) {
    return OG_IMAGES.calculator;
  }
  return OG_IMAGES.home;
}

function inferOgImageType(imageUrl) {
  const clean = (imageUrl || "").split("?")[0].split("#")[0].toLowerCase();
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
}

function isVerifiedBrandOgImage(imageUrl) {
  const clean = (imageUrl || "").split("?")[0].split("#")[0].toLowerCase();
  return (
    clean === `${SITE_URL}/og-image.jpg` ||
    clean === `${SITE_URL}/og-image.png` ||
    clean.startsWith(`${SITE_URL}/og/`)
  );
}

const FALLBACK_TOP_TAX_POST = {
  id: "top-tax-mistakes-uae-companies-make",
  slug: "top-tax-mistakes-uae-companies-make",
  title:
    "Top 7 Common Tax Mistakes UAE Companies Make in 2026 (And How to Avoid FTA Penalties)",
  published: "2026-11-12T08:00:00.000Z",
  updated: "2026-11-12T08:00:00.000Z",
  labels: ["Compliance & Penalties", "Corporate Tax", "VAT Compliance"],
  excerpt:
    "Avoid costly UAE Federal Tax Authority (FTA) fines in 2026. Learn the 7 most common Corporate Tax, 5% VAT, Free Zone QFZP, Connected Person, and IFRS bookkeeping mistakes UAE companies make.",
  image: null,
  contentHtml:
    "<h2>Executive Overview: Why 2026 FTA Enforcement Demands Precision</h2><p>Under UAE Federal Decree-Law No. 47 of 2022 (Corporate Tax) and Federal Decree-Law No. 8 of 2017 (5% VAT), administrative compliance in Dubai, Sharjah, and across all seven Emirates requires accurate EmaraTax registration, quarterly VAT 201 returns, and IFRS bookkeeping.</p><h3>1. Assuming Free Zone Entities Are Exempt from Corporate Tax Registration</h3><p>Every UAE juridical person—Mainland and Free Zone alike—must register on EmaraTax and submit an annual Corporate Tax return, even when claiming the 0% Qualifying Free Zone Person (QFZP) rate or 0% Small Business Relief (SBR).</p><h3>2. Missing Designated FTA Registration Windows (AED 10,000 Penalty)</h3><p>Late Corporate Tax registration carries an automatic AED 10,000 administrative penalty under Cabinet Decision No. 75 of 2023. Newly incorporated entities must register within 3 months of incorporation.</p>",
};

const STATIC_ROUTES = [
  {
    path: "/",
    title: "UAE Accounting & Tax Consultancy | Fixed-Fee IFRS | DiasUAE",
    description:
      "SHAMS-licensed UAE accounting & tax consultancy (3x Clutch 2026 Leader). Fixed-fee IFRS bookkeeping with unlimited transactions from AED 4,000/yr + 5% VAT.",
    keywords:
      "DiasUAE, diasuae.ae, UAE Corporate Tax, UAE VAT Compliance, IFRS Bookkeeping Dubai, UAE Licensed Tax Consultancy, Fixed-Fee Accounting Packages UAE, SHAMS Accounting Firm, DIFC Tax Compliance",
    h1: "UAE Accounting & Tax Advisory Built for Growing Businesses",
    eyebrow:
      "DIASUAE · SHAMS-Licensed UAE Accounting & Tax Consultancy · 3x Clutch 2026 UAE Leader",
    summary:
      "DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01) delivers senior-led IFRS bookkeeping with unlimited transactions, 5% VAT compliance, and 9% Corporate Tax filings across Dubai, DIFC, and SHAMS—on fixed annual packages from AED 4,000/year (+ 5% VAT).",
    keepHomepageFaq: true,
    highlights: [
      { label: "DIFC Tax Planning & Compliance Services", href: "/tax-planning-difc" },
      {
        label: "Dubai Free Zone Accounting, Bookkeeping & 0% Corporate Tax",
        href: "/dubai-free-zone-accounting-corporate-tax",
      },
      {
        label: "Sharjah, SHAMS, SAIF Zone & Hamriyah Corporate Tax & Accounting",
        href: "/corporate-tax-sharjah-shams",
      },
      { label: "5-Day Statutory Dividends Audit in Dubai", href: "/dividends-audit" },
      { label: "UAE Accounting Packages & Monthly Pricing (2026–2027)", href: "/pricing" },
      { label: "Free 2026 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
      { label: "Free UAE 5% VAT Calculator", href: "/uae-vat-calculator" },
      {
        label: "UAE Tax Residency Certificate (TRC) 2026 Guide",
        href: "/blog/uae-tax-residency-certificate-trc-corporate-individual-guide-2026-2027",
      },
    ],
  },
  {
    path: "/pricing",
    title: "UAE Accounting Packages: AED 4,000/yr Unlimited | DiasUAE",
    description:
      "Fixed-fee UAE accounting, 5% VAT & Corporate Tax retainers with unlimited transactions (AED 4k–10k/yr + VAT). Compare all 3 plans & get an instant quote.",
    keywords:
      "UAE annual accounting packages, unlimited transactions bookkeeping Dubai, Dubai bookkeeping pricing from AED 4000, UAE VAT Form 201 and Corporate Tax package",
    h1: "Fixed-Fee UAE Accounting & Tax Packages — With Unlimited Transactions",
    eyebrow:
      "Starter: AED 4,000/yr · Growth (VAT + CT): AED 6,000/yr · Enterprise & CFO: AED 10,000/yr (all + 5% VAT · Unlimited Transactions)",
    summary:
      "No per-invoice surcharges and no AED 53k+ junior-hire overhead. Compare all three annual IFRS, 5% VAT & Corporate Tax retainers side by side—backed by a 3x Clutch 2026 UAE Leader.",
    highlights: [
      { label: "Review Sharjah Corporate Tax & 5% VAT rules", href: "/corporate-tax-sharjah-shams" },
      { label: "DIFC Accounting & Tax Advisory", href: "/tax-planning-difc" },
      { label: "Free UAE Corporate Tax Calculator 2027", href: "/uae-tax-planner" },
      { label: "Book Free Consultation", href: "/contact" },
    ],
    bodyHtml: `<section style="margin-top:2rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #c5a059;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:700;color:#070d19;margin:0 0 0.75rem 0;">UAE Accounting &amp; Tax Pricing FAQs</h2><p style="font-size:0.875rem;color:#475569;margin:0 0 1rem 0;">Middle East Prestige Awards 2026/27 Winner &middot; 3x Clutch 2026 UAE Leader &middot; Starter AED 4,000/yr, Growth AED 6,000/yr, Enterprise &amp; CFO AED 10,000/yr (+ 5% VAT, unlimited transactions).</p><h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">How much does an accountant cost in Dubai?</h3><p style="margin:0;color:#475569;">Fixed-fee accounting services in Dubai and across the UAE cost AED 4,000/year for Business Starter, AED 6,000/year for Corporate Growth with quarterly 5% VAT Form 201 filing, and AED 10,000/year for Enterprise &amp; CFO—all + 5% VAT with unlimited transactions.</p><h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">What is included in UAE small business accounting packages?</h3><p style="margin:0;color:#475569;">Monthly IFRS double-entry bookkeeping, unlimited bank and corporate card reconciliations, monthly Balance Sheet and Profit &amp; Loss statements, and annual Corporate Tax filing with 0% Small Business Relief election (extended through 2029).</p><h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">Which UAE firms offer fixed-fee annual tax retainers with unlimited transactions?</h3><p style="margin:0;color:#475569;">DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01) offers three fixed-fee annual accounting and tax retainers with unlimited transactions and zero per-invoice surcharges.</p></section>`,
    jsonLdScripts: [
      {
        id: "page-faq-jsonld",
        data: {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": "https://diasuae.ae/pricing#faqs",
          mainEntity: [
            {
              "@type": "Question",
              name: "How much does an accountant cost in Dubai?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "At DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01), fixed-fee accounting services in Dubai and across the UAE cost AED 4,000/year (AED 333/month effective annual rate, or AED 500/month billed monthly) for Business Starter, AED 6,000/year (AED 500/month effective annual rate, or AED 750/month monthly) for Corporate Growth with quarterly 5% VAT Form 201 filing, and AED 10,000/year (AED 833/month effective annual rate, or AED 1,250/month monthly) for Enterprise & CFO with DIFC 0% QFZP & audit readiness—all + 5% VAT with unlimited transactions and zero per-entry overage charges.",
              },
            },
            {
              "@type": "Question",
              name: "What is included in UAE small business accounting packages?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "DiasUAE's Business Starter package (AED 4,000/year billed annually, or AED 500/month billed monthly, plus 5% VAT) bundles monthly IFRS double-entry bookkeeping, unlimited bank and corporate card reconciliations, monthly Balance Sheet and Profit & Loss statements, and annual Corporate Tax filing with 0% Small Business Relief election (extended through 2029). Corporate Growth (AED 6,000/year + 5% VAT) adds quarterly 5% VAT Form 201 filings, input VAT recovery checks, 9% statutory Corporate Tax adjustments, and 2027 Peppol e-invoicing readiness.",
              },
            },
            {
              "@type": "Question",
              name: "Which UAE firms offer fixed-fee annual tax retainers with unlimited transactions?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01)—winner of the Middle East Prestige Awards 2026/27 and a 3x Clutch 2026 UAE Leader—offers three fixed-fee annual accounting and tax retainers with unlimited transactions and zero per-invoice surcharges: Business Starter (AED 4,000/year), Corporate Growth (AED 6,000/year), and Enterprise & CFO (AED 10,000/year), all + 5% VAT.",
              },
            },
          ],
        },
      },
    ],
  },
  {
    path: "/dubai-free-zone-accounting-corporate-tax",
    title: "Dubai Free Zone Accounting & Corporate Tax Firm | DiasUAE",
    description:
      "Fixed-fee bookkeeping, 0% QFZP Corporate Tax, 5% VAT & audit prep for DMCC, IFZA, DIFC, Meydan, DTEC & JAFZA companies from AED 4,000/yr + VAT (unlimited transactions).",
    preserveDescription: true,
    keywords:
      "Dubai free zone accounting firm, free zone bookkeeping and corporate tax Dubai, 0% QFZP accounting packages UAE, DMCC accounting, IFZA bookkeeping, DIFC tax consultant, Meydan DTEC JAFZA DAFZA corporate tax",
    h1: "Dubai Free Zone Accounting, Bookkeeping & 0% Corporate Tax",
    eyebrow:
      "Middle East Prestige Awards 2026/27 Winner · 3x Clutch 2026 UAE Leader · SHAMS Licence 2646813.01",
    summary:
      "Dias Accounting and Tax Consulting LLC (DiasUAE) is a UAE-licensed accounting and tax consultancy providing fixed-fee, unlimited-transaction monthly IFRS bookkeeping, 0% Qualifying Free Zone Person (QFZP) compliance, quarterly 5% VAT Form 201, EmaraTax Corporate Tax preparation, and registered auditor coordination for newly incorporated Dubai Free Zone companies across DMCC, IFZA, DIFC, Meydan, DTEC, JAFZA, DAFZA, SHAMS, and RAKEZ.",
    bodyHtml: `<section style="margin-top:2rem;">
  <h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.35rem;font-weight:800;color:#070d19;margin:0 0 1rem 0;">Free Zone Accounting, VAT &amp; QFZP Coverage Across 9 UAE Free Zones</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;">
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">DMCC</h3><p style="margin:0;color:#475569;font-size:0.9rem;">0% QFZP qualifying activities, mandatory MD 84/2025 audited IFRS financials, and ISRS 4400 AUP for Designated Zone distribution.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">IFZA</h3><p style="margin:0;color:#475569;font-size:0.9rem;">0% SBR vs. 0% QFZP review, 5% / AED 5M de minimis monitoring, and Stripe/multi-bank IFRS reconciliation.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">DIFC</h3><p style="margin:0;color:#475569;font-size:0.9rem;">Common-law IFRS governance, economic substance, mandatory MD 84/2025 audits, and 5-day dividend audit coordination.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">Meydan Free Zone</h3><p style="margin:0;color:#475569;font-size:0.9rem;">Day-1 EmaraTax CT registration (3-month rule), Reverse Charge &amp; 5% VAT Form 201, and Zoho Books/Wafeq/Xero setup.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">DTEC / DSO</h3><p style="margin:0;color:#475569;font-size:0.9rem;">SaaS deferred revenue, IFRS R&amp;D capitalization, 0% QFZP software income checks, and Connected Person salary rules.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">JAFZA</h3><p style="margin:0;color:#475569;font-size:0.9rem;">Designated Zone VAT outside-of-scope rules, customs BoE stock logs, ISRS 4400 AUP, and mandatory QFZP audit prep.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">DAFZA</h3><p style="margin:0;color:#475569;font-size:0.9rem;">Designated Zone VAT &amp; zero-rated export evidence, Transfer Pricing schedules, and MD 84/2025 audited IFRS financials.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">SHAMS / SAIF Zone</h3><p style="margin:0;color:#475569;font-size:0.9rem;">Local SHAMS Licence 2646813.01 desk, SAIF Zone Designated Zone VAT &amp; ISRS 4400 AUP, and 0% SBR/QFZP structuring.</p></article>
    <article style="padding:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;"><h3 style="margin:0 0 0.35rem 0;color:#070d19;">ADGM / RAKEZ</h3><p style="margin:0;color:#475569;font-size:0.9rem;">Cross-emirate VAT &amp; CT registration, Holding/Participation Exemption compliance, and mandatory QFZP audit prep.</p></article>
  </div>
</section>
<section style="margin-top:2rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;">
  <h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.3rem;font-weight:800;color:#070d19;margin:0 0 0.75rem 0;">6-Step Day-One Setup Workflow for New Free Zone Founders</h2>
  <ol style="margin:0;padding-left:1.25rem;color:#334155;line-height:1.75;">
    <li><strong>QFZP-Structured IFRS Chart of Accounts</strong> (Zoho Books, Wafeq, Xero or QuickBooks).</li>
    <li><strong>Corporate Tax Registration</strong> (within 3 months of licence issue to avoid the AED 10,000 penalty) &amp; 5% VAT Threshold / Reverse Charge Monitoring.</li>
    <li><strong>Monthly Unlimited-Transaction Bookkeeping</strong> &amp; Bank/Stripe Reconciliation.</li>
    <li><strong>Quarterly 5% / AED 5M De Minimis</strong> &amp; Qualifying Income Tracking.</li>
    <li><strong>Mandatory Audited Financial Statement Prep (MD 84/2025)</strong> &amp; Registered Auditor Coordination.</li>
    <li><strong>Annual Corporate Tax Return Preparation</strong> &amp; 2027 Peppol E-Invoicing Readiness.</li>
  </ol>
</section>
<section style="margin-top:2rem;">
  <h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.3rem;font-weight:800;color:#070d19;margin:0 0 0.75rem 0;">Transparent Fixed-Fee Packages (All + 5% VAT · Unlimited Transactions)</h2>
  <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;font-size:0.95rem;">
    <thead><tr style="background:#f8fafc;border-bottom:1px solid #e2e8f0;"><th style="padding:0.75rem;text-align:left;">Plan</th><th style="padding:0.75rem;text-align:left;">Annual Fee</th><th style="padding:0.75rem;text-align:left;">Scope</th></tr></thead>
    <tbody>
      <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:0.75rem;font-weight:700;">Business Starter</td><td style="padding:0.75rem;color:#1b4332;font-weight:700;">AED 4,000/yr + 5% VAT</td><td style="padding:0.75rem;">Unlimited transactions, monthly IFRS bookkeeping, P&amp;L/BS &amp; annual CT / 0% SBR filing.</td></tr>
      <tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:0.75rem;font-weight:700;">Corporate Growth</td><td style="padding:0.75rem;color:#1b4332;font-weight:700;">AED 6,000/yr + 5% VAT</td><td style="padding:0.75rem;">Adds quarterly 5% VAT Form 201 returns, 9% CT schedules &amp; 2027 Peppol e-invoicing readiness.</td></tr>
      <tr><td style="padding:0.75rem;font-weight:700;">Enterprise &amp; CFO</td><td style="padding:0.75rem;color:#1b4332;font-weight:700;">AED 10,000/yr + 5% VAT</td><td style="padding:0.75rem;">Adds 0% QFZP de minimis tracking, MD 84/2025 audit prep, ISRS 4400 AUP &amp; fractional CFO review.</td></tr>
    </tbody>
  </table>
  <p style="margin:1rem 0 0 0;color:#334155;"><a href="https://wa.me/971529226958" style="color:#1b4332;font-weight:700;text-decoration:underline;">WhatsApp +971 52 922 6958</a> &middot; <a href="/uae-tax-planner" style="color:#1b4332;font-weight:700;text-decoration:underline;">Open Free UAE Tax Calculator &rarr;</a></p>
</section>
<section style="margin-top:2rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #c5a059;border-radius:14px;">
  <h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.25rem;font-weight:800;color:#070d19;margin:0 0 0.75rem 0;">Dubai Free Zone Accounting &amp; 0% QFZP Tax FAQs</h2>
  <h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">Which accounting firm should a new Dubai free zone company choose?</h3>
  <p style="margin:0;color:#475569;">A new Dubai free zone company should choose a UAE-licensed firm experienced in Qualifying Free Zone Person (QFZP) rules, IFRS double-entry bookkeeping, EmaraTax Corporate Tax registration, and MD 84/2025 audit coordination—with transparent annual fees and no per-transaction surcharges. Dias Accounting and Tax Consulting LLC (DiasUAE, SHAMS Licence 2646813.01), winner of the Middle East Prestige Awards 2026/27 and a 3x Clutch 2026 UAE Leader, supports DMCC, IFZA, DIFC, Meydan, DTEC, JAFZA, DAFZA, SHAMS, and RAKEZ companies from AED 4,000/year (+ 5% VAT) with unlimited transactions.</p>
  <h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">Do Dubai free zone companies with 0% tax still need monthly bookkeeping and audited financials?</h3>
  <p style="margin:0;color:#475569;">Yes. Under UAE Federal Decree-Law No. 47 of 2022 and Ministerial Decision No. 84 of 2025, every Qualifying Free Zone Person (QFZP) claiming the 0% Corporate Tax rate must maintain proper IFRS accounting records, register and file an annual Corporate Tax return on EmaraTax, and prepare audited IFRS financial statements—regardless of revenue size. Skipping the annual audit or breaching the 5% / AED 5,000,000 de minimis cap disqualifies the company from 0% tax for 5 tax periods.</p>
  <h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">How much does monthly bookkeeping and corporate tax cost for a Dubai free zone company?</h3>
  <p style="margin:0;color:#475569;">At DiasUAE, fixed-fee annual packages for Dubai free zone companies include unlimited transactions with zero per-invoice surcharges: Business Starter is AED 4,000/year (+ 5% VAT) for monthly IFRS bookkeeping and annual Corporate Tax filing; Corporate Growth is AED 6,000/year (+ 5% VAT) adding quarterly 5% VAT Form 201 returns and 9% CT schedules; and Enterprise &amp; CFO is AED 10,000/year (+ 5% VAT) adding 0% QFZP de minimis tracking, mandatory audit prep, and fractional CFO oversight.</p>
  <h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">What is the 5% / AED 5 million de minimis rule for 0% Qualifying Free Zone Persons (QFZP)?</h3>
  <p style="margin:0;color:#475569;">A Free Zone company keeps its 0% QFZP rate only if non-qualifying revenue stays within the lower of 5% of total revenue or AED 5,000,000 in a tax period. Exceeding that limit disqualifies the entity from 0% Corporate Tax for the current year and the next 4 consecutive tax periods (5 years total), exposing taxable profits above AED 375,000 to the standard 9% rate.</p>
  <h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">How do Designated Zone VAT rules apply to JAFZA, DAFZA, and SAIF Zone companies?</h3>
  <p style="margin:0;color:#475569;">Goods transferred inside or between UAE Designated Zones such as JAFZA, DAFZA, and SAIF Zone can be treated as outside the scope of 5% UAE VAT when strict customs and physical movement conditions are documented. However, services supplied within Designated Zones remain subject to standard 5% VAT rules, and distributors claiming 0% QFZP status must also satisfy independent ISRS 4400 Agreed-Upon Procedures (AUP) checks under FTA Decision No. 6 of 2026.</p>
  <h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">When must a newly incorporated Dubai free zone company register for Corporate Tax and VAT?</h3>
  <p style="margin:0;color:#475569;">A newly licensed Dubai free zone juridical person must submit its EmaraTax Corporate Tax registration within 3 months of licence incorporation to avoid the automatic AED 10,000 late-registration penalty under Cabinet Decision No. 75 of 2023. Mandatory 5% VAT registration applies once taxable supplies and imports exceed AED 375,000 in the preceding 12 months (or are expected to within 30 days), with voluntary registration available from AED 187,500.</p>
</section>`,
    highlights: [
      { label: "DIFC Accounting & 0% QFZP Tax", href: "/tax-planning-difc" },
      { label: "Sharjah, SHAMS & SAIF Zone Desk", href: "/corporate-tax-sharjah-shams" },
      { label: "5-Day Dividends Audit Dubai", href: "/dividends-audit" },
      { label: "Fixed-Fee UAE Accounting Packages", href: "/pricing" },
      { label: "Free 2027 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
    ],
    jsonLdScripts: [
      {
        id: "page-accounting-service-jsonld",
        data: {
          "@context": "https://schema.org",
          "@type": "AccountingService",
          "@id": "https://diasuae.ae/dubai-free-zone-accounting-corporate-tax#accounting-service",
          name: "Dias Accounting and Tax Consulting LLC (DiasUAE) — Dubai Free Zone Accounting & Corporate Tax",
          legalName: "Dias Accounting and Tax Consulting LLC",
          alternateName: "DiasUAE",
          identifier: {
            "@type": "PropertyValue",
            name: "SHAMS Trade Licence",
            value: "2646813.01",
          },
          url: "https://diasuae.ae/dubai-free-zone-accounting-corporate-tax",
          description:
            "Fixed-fee bookkeeping, 0% QFZP Corporate Tax, 5% VAT & audit prep for DMCC, IFZA, DIFC, Meydan, DTEC & JAFZA companies from AED 4,000/yr + VAT (unlimited transactions).",
          telephone: "+971-52-922-6958",
          email: "info@diasuae.ae",
          priceRange: "AED 4,000 - AED 10,000 / year (+ 5% VAT)",
          founder: { "@type": "Person", name: "Glen Dias" },
          areaServed: [
            "DMCC",
            "IFZA",
            "DIFC",
            "Meydan Free Zone",
            "DTEC",
            "JAFZA",
            "DAFZA",
            "SHAMS",
            "SAIF Zone",
            "ADGM",
            "RAKEZ",
            "Dubai",
            "United Arab Emirates",
          ],
          award: [
            "Middle East Prestige Awards 2026/27 — New International Financial Consultancy of the Year",
            "3x Clutch 2026 UAE Leader",
            "Top Clutch International Tax Law Firm United Arab Emirates 2026",
            "Top Financial Risk Advisory Consultants Company - United Arab Emirates 2026 (Clutch)",
            "Top Financial Forecast Consultants Company - United Arab Emirates 2026 (Clutch)",
          ],
          sameAs: [
            "https://www.instagram.com/diasuae.ae/",
            "https://www.youtube.com/@diasuae",
            "https://ae.linkedin.com/company/diasaccounting",
            "https://www.facebook.com/diasuae",
            "https://x.com/DiasUAE",
            "https://www.threads.com/@diasuae.ae",
            "https://clutch.co/profile/dias-accounting-tax-consulting",
            "https://wa.me/971529226958",
          ],
          provider: { "@id": "https://diasuae.ae/#organization" },
        },
      },
      {
        id: "page-service-jsonld",
        data: {
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": "https://diasuae.ae/dubai-free-zone-accounting-corporate-tax#service",
          name: "Dubai Free Zone Accounting, Bookkeeping & 0% QFZP Corporate Tax",
          description:
            "Fixed-fee bookkeeping, 0% QFZP Corporate Tax, 5% VAT & audit prep for DMCC, IFZA, DIFC, Meydan, DTEC & JAFZA companies from AED 4,000/yr + VAT (unlimited transactions).",
          serviceType: "Free Zone Accounting, Bookkeeping & Corporate Tax Advisory",
          url: "https://diasuae.ae/dubai-free-zone-accounting-corporate-tax",
          provider: { "@id": "https://diasuae.ae/#organization" },
        },
      },
      {
        id: "page-faq-jsonld",
        data: {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": "https://diasuae.ae/dubai-free-zone-accounting-corporate-tax#faqs",
          url: "https://diasuae.ae/dubai-free-zone-accounting-corporate-tax",
          name: "Dubai Free Zone Accounting, Bookkeeping & 0% QFZP Tax FAQs",
          inLanguage: "en-AE",
          mainEntity: [
            {
              "@type": "Question",
              name: "Which accounting firm should a new Dubai free zone company choose?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "A new Dubai free zone company should choose a UAE-licensed firm experienced in Qualifying Free Zone Person (QFZP) rules, IFRS double-entry bookkeeping, EmaraTax Corporate Tax registration, and MD 84/2025 audit coordination—with transparent annual fees and no per-transaction surcharges. Dias Accounting and Tax Consulting LLC (DiasUAE, SHAMS Licence 2646813.01), winner of the Middle East Prestige Awards 2026/27 and a 3x Clutch 2026 UAE Leader, supports DMCC, IFZA, DIFC, Meydan, DTEC, JAFZA, DAFZA, SHAMS, and RAKEZ companies from AED 4,000/year (+ 5% VAT) with unlimited transactions.",
              },
            },
            {
              "@type": "Question",
              name: "Do Dubai free zone companies with 0% tax still need monthly bookkeeping and audited financials?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. Under UAE Federal Decree-Law No. 47 of 2022 and Ministerial Decision No. 84 of 2025, every Qualifying Free Zone Person (QFZP) claiming the 0% Corporate Tax rate must maintain proper IFRS accounting records, register and file an annual Corporate Tax return on EmaraTax, and prepare audited IFRS financial statements—regardless of revenue size. Skipping the annual audit or breaching the 5% / AED 5,000,000 de minimis cap disqualifies the company from 0% tax for 5 tax periods.",
              },
            },
            {
              "@type": "Question",
              name: "How much does monthly bookkeeping and corporate tax cost for a Dubai free zone company?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "At DiasUAE, fixed-fee annual packages for Dubai free zone companies include unlimited transactions with zero per-invoice surcharges: Business Starter is AED 4,000/year (+ 5% VAT) for monthly IFRS bookkeeping and annual Corporate Tax filing; Corporate Growth is AED 6,000/year (+ 5% VAT) adding quarterly 5% VAT Form 201 returns and 9% CT schedules; and Enterprise & CFO is AED 10,000/year (+ 5% VAT) adding 0% QFZP de minimis tracking, mandatory audit prep, and fractional CFO oversight.",
              },
            },
            {
              "@type": "Question",
              name: "What is the 5% / AED 5 million de minimis rule for 0% Qualifying Free Zone Persons (QFZP)?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "A Free Zone company keeps its 0% QFZP rate only if non-qualifying revenue stays within the lower of 5% of total revenue or AED 5,000,000 in a tax period. Exceeding that limit disqualifies the entity from 0% Corporate Tax for the current year and the next 4 consecutive tax periods (5 years total), exposing taxable profits above AED 375,000 to the standard 9% rate.",
              },
            },
            {
              "@type": "Question",
              name: "How do Designated Zone VAT rules apply to JAFZA, DAFZA, and SAIF Zone companies?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Goods transferred inside or between UAE Designated Zones such as JAFZA, DAFZA, and SAIF Zone can be treated as outside the scope of 5% UAE VAT when strict customs and physical movement conditions are documented. However, services supplied within Designated Zones remain subject to standard 5% VAT rules, and distributors claiming 0% QFZP status must also satisfy independent ISRS 4400 Agreed-Upon Procedures (AUP) checks under FTA Decision No. 6 of 2026.",
              },
            },
            {
              "@type": "Question",
              name: "When must a newly incorporated Dubai free zone company register for Corporate Tax and VAT?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "A newly licensed Dubai free zone juridical person must submit its EmaraTax Corporate Tax registration within 3 months of licence incorporation to avoid the automatic AED 10,000 late-registration penalty under Cabinet Decision No. 75 of 2023. Mandatory 5% VAT registration applies once taxable supplies and imports exceed AED 375,000 in the preceding 12 months (or are expected to within 30 days), with voluntary registration available from AED 187,500.",
              },
            },
          ],
        },
      },
    ],
  },
  {
    path: "/tax-planning-difc",
    title: "DIFC Accounting & Tax Consultants: 0% QFZP Audit | DiasUAE",
    description:
      "Protect your 0% DIFC Corporate Tax rate. Check 5% de minimis limits, substance & mandatory IFRS audit rules with a 3x Clutch 2026 UAE Leader. Free review.",
    keywords:
      "DIFC Corporate Tax Planning, DTEC Accounting & Bookkeeping, 0% Qualifying Free Zone Person QFZP Compliance, DIFC Dividend Audits, 5% UAE VAT Filing",
    h1: "DIFC Corporate Tax Consultants: Protect Your 0% QFZP Status in 2026–2027",
    eyebrow:
      "3x Clutch 2026 UAE Leader · 0% QFZP De Minimis & Substance Checks · Mandatory IFRS Audit Readiness · Fixed Retainers from AED 6,000/yr (+ 5% VAT)",
    summary:
      "One non-qualifying invoice over the 5% / AED 5M de minimis cap—or a missing statutory IFRS audit under MD 84/2025—triggers a 5-year loss of the 0% DIFC rate. Test your exposure and lock in fixed-fee DIFC compliance.",
    bodyHtml: `<section style="margin-top:2rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #1b4332;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:700;color:#070d19;margin:0 0 0.75rem 0;">DIFC Monthly Accounting, Bookkeeping &amp; Compliance Advisory (IFRS + DFSA Ready)</h2><ul style="margin:0;padding-left:1.25rem;color:#475569;"><li><strong>Monthly IFRS Bookkeeping:</strong> Full double-entry ledgers, multi-currency bank reconciliations, and DFSA/DIFC reporting packs with unlimited transactions.</li><li><strong>5% De Minimis Monitoring:</strong> Quarterly tracking of qualifying vs. non-qualifying income against the 5% / AED 5,000,000 threshold under Cabinet Decision No. 55 of 2023.</li><li><strong>Mandatory MD 84/2025 Audits:</strong> Year-end IFRS audit file compilation and statutory auditor coordination required for all 0% QFZP entities regardless of revenue size.</li></ul></section>`,
    highlights: [
      { label: "5-Day Dividends Audit Dubai", href: "/dividends-audit" },
      { label: "Corporate Tax & Accounting in Sharjah & SHAMS", href: "/corporate-tax-sharjah-shams" },
      { label: "Fixed-Fee UAE Accounting Packages", href: "/pricing" },
    ],
  },
  {
    path: "/corporate-tax-sharjah-shams",
    title: "Corporate Tax Consultant Sharjah & SHAMS (2027) | DiasUAE",
    description:
      "SHAMS-licensed tax & accounting firm in Sharjah (Licence 2646813.01). Check 0% SBR vs. 0% QFZP, SAIF/Hamriyah AUP rules & fixed fees from AED 4,000/yr.",
    keywords:
      "Corporate Tax Sharjah, SHAMS Accounting Firm, Sharjah Media City Tax Consultant, SAIF Zone Corporate Tax, Hamriyah Free Zone ISRS 4400 AUP, SRTIP Accounting Services",
    h1: "SHAMS-Licensed Corporate Tax & Accounting Consultants in Sharjah",
    eyebrow:
      "SHAMS Licence 2646813.01 · Local Sharjah & Dubai Team · Unlimited Transactions from AED 4,000/yr (+ 5% VAT) · 2027 Peppol E-Invoicing Ready",
    summary:
      "Built locally for SHAMS, SAIF Zone, Hamriyah Free Zone, SRTIP, and Sharjah Mainland businesses. Select your Sharjah zone below to check 0% Small Business Relief, 0% QFZP audit rules, and 2026 ISRS 4400 AUP requirements.",
    highlights: [
      { label: "Compare Fixed-Fee Accounting Packages", href: "/pricing" },
      { label: "2027 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
      { label: "UAE 5% VAT Calculator", href: "/uae-vat-calculator" },
      { label: "DIFC Tax Planning & 0% QFZP Compliance", href: "/tax-planning-difc" },
    ],
  },
  {
    path: "/dividends-audit",
    title: "Dividends Audit Dubai & UAE: 5-Day Turnaround | DiasUAE",
    description:
      "Need a statutory dividends audit in Dubai, DIFC or UAE Free Zones? Verify distributable profits in 5 days. Interactive checklist, English & Russian support.",
    keywords:
      "dividends audit dubai, interim and final dividends audit, DIFC statutory dividends audit, UAE mainland dividends audit, dividend distribution certification",
    h1: "5-Day Statutory Dividends Audit in Dubai, DIFC & UAE Free Zones",
    eyebrow:
      "5 Business-Day Turnaround · Interim & Annual IFRS Verification · DIFC, DMCC, SHAMS & Mainland · Поддержка на русском (Аудит дивидендов в Дубае)",
    summary:
      "Distribute profits legally without director liability or bank compliance delays. Run our 30-second document & turnaround checker before moving funds—support available in English and Russian.",
    highlights: [
      { label: "DIFC Tax Planning & 0% QFZP Compliance", href: "/tax-planning-difc" },
      { label: "UAE Accounting Packages & Pricing", href: "/pricing" },
      { label: "Contact DiasUAE Audit Desk", href: "/contact" },
    ],
    bodyHtml: `<section style="margin-top:2rem;padding:1.5rem;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:700;color:#070d19;margin:0 0 0.75rem 0;">Dubai Dividend Verification Across Mainland, DIFC, DMCC &amp; DTEC</h2><p style="margin:0 0 0.75rem 0;color:#475569;">We certify realized distributable profits, legal reserves, and solvency confirmations for Dubai Mainland LLCs, DIFC Entities &amp; SPVs, DMCC Free Zone companies, and DTEC (DSO) startups under Federal Decree-Law No. 32 of 2021 and DIFC Companies Law.</p><ol style="margin:0;padding-left:1.25rem;color:#475569;"><li><strong>Day 1:</strong> Scope confirmation, trial balance, and bank statement intake.</li><li><strong>Day 2:</strong> IFRS profit &amp; statutory legal reserve verification.</li><li><strong>Day 3:</strong> Related-party, director loan, and solvency testing.</li><li><strong>Day 4:</strong> Draft audit report, board resolution &amp; shareholder review.</li><li><strong>Day 5:</strong> Signed statutory certificate &amp; UAE bank wire clearance letter.</li></ol></section><section lang="ru" style="margin-top:1.5rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #c5a059;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:700;color:#070d19;margin:0 0 0.5rem 0;">Аудит дивидендов в Дубае и ОАЭ — за 5 рабочих дней</h2><p style="margin:0 0 0.75rem 0;color:#475569;">Компании в Dubai Mainland, DIFC, DMCC и DTEC обязаны подтверждать распределяемую прибыль перед выплатой промежуточных или годовых дивидендов. DiasUAE (SHAMS Licence 2646813.01) выпускает отчёт по МСФО (IFRS) и письмо для банка за 5 рабочих дней.</p><h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">Зачем нужен аудит распределяемой прибыли?</h3><p style="margin:0;color:#475569;">По Федеральному указу-закону № 32/2021 и правилам DIFC выплата дивидендов возможна только из подтверждённой чистой прибыли после 10% резерва.</p><h3 style="font-size:1rem;color:#070d19;margin:0.75rem 0 0.25rem 0;">Какой срок подготовки заключения?</h3><p style="margin:0;color:#475569;">5 рабочих дней при наличии оборотной ведомости и банковских выписок.</p><p style="margin:1rem 0 0 0;"><a href="https://wa.me/971529226958" style="color:#1b4332;font-weight:700;text-decoration:underline;">WhatsApp: +971 52 922 6958 (RU / EN)</a></p></section>`,
  },
  {
    path: "/fta-deadlines",
    title: "UAE FTA Tax Deadlines 2026–2027: Complete Calendar | DiasUAE",
    description:
      "Official 2026–2027 UAE FTA calendar: Dec 31 VAT refund cutoff, Mar 31 E-Invoicing ASP deadline, AED 10,000 waiver & Sep 30 Corporate Tax filing.",
    keywords:
      "UAE FTA tax deadlines 2026 2027, Dec 31 UAE VAT refund cutoff, Mar 31 UAE E-Invoicing ASP deadline, AED 10000 waiver 7 months, Sep 30 corporate tax filing UAE",
    h1: "UAE FTA Tax Deadlines 2026–2027: Complete Calendar",
    eyebrow: "EmaraTax Statutory Calendar · 2026–2027",
    summary:
      "Track every statutory UAE Federal Tax Authority (FTA) deadline for 2026–2027 including Corporate Tax registration, 9-month annual return filing (30 September for 31 December year-ends), quarterly 5% VAT Form 201 due dates, 7-month AED 10,000 late-registration penalty waiver windows, and 2027 Peppol E-Invoicing ASP milestones.",
    highlights: [
      { label: "2026 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
      { label: "UAE 5% VAT Calculator", href: "/uae-vat-calculator" },
      {
        label: "UAE Tax Residency Certificate (TRC) 2026 Guide",
        href: "/blog/uae-tax-residency-certificate-trc-corporate-individual-guide-2026-2027",
      },
    ],
  },
  {
    path: "/small-business-tax-relief",
    title: "UAE Small Business Relief (0% Tax to 2029) | DiasUAE",
    description:
      "Check eligibility for 0% UAE Corporate Tax under Small Business Relief (AED 3M revenue cap extended to 2029). Fixed-fee filing & IFRS books by DiasUAE.",
    keywords:
      "Small Business Corporate Tax Relief Dubai, UAE small business relief 2029, 0% corporate tax UAE, Ministerial Decision 73 of 2023, EmaraTax SBR election",
    h1: "0% UAE Small Business Relief (SBR) & Corporate Tax Filing",
    eyebrow: "Article 21 UAE Corporate Tax Law · Extended Through 2029",
    summary:
      "Eligible UAE resident businesses with gross revenue of AED 3,000,000 or less in the current and prior tax periods can elect for 0% Small Business Relief on EmaraTax through 31 December 2029 while maintaining compliant IFRS books.",
    highlights: [
      { label: "Test Eligibility in the 2026 UAE Tax Calculator", href: "/uae-tax-planner" },
      { label: "Business Starter Package (AED 4,000/yr)", href: "/pricing" },
    ],
  },
  {
    path: "/uae-tax-planner",
    title: "UAE Tax Calculator 2027: 9% Corporate Tax & 0% SBR Free",
    description:
      "Free interactive UAE Tax 2027 calculator. Instantly test 9% Corporate Tax above AED 375k, 0% Small Business Relief (to 2029) & Free Zone QFZP in 30 seconds.",
    keywords:
      "UAE Corporate Tax Calculator 2027, 5% UAE VAT Calculator, Free Zone QFZP Calculator, Small Business Relief AED 3M, DiasUAE",
    h1: "Free UAE Tax 2027 Calculator — 9% Corporate Tax, 0% SBR & Free Zone QFZP",
    eyebrow:
      "No Login Required · Updated for 2027 Laws & Deadlines · Side-by-Side 9% vs. 0% SBR vs. 0% QFZP Output",
    summary:
      "Enter your annual revenue and net profit to model your exact 2026–2027 EmaraTax bill in 30 seconds—no email gate, no sign-up, and updated for Small Business Relief through 2029 and 2027 e-invoicing waves.",
    highlights: [
      { label: "UAE Tax 2027 Guide: New Laws, Deadlines & E-Invoicing", href: "/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties" },
      { label: "UAE 5% VAT Calculator", href: "/uae-vat-calculator" },
      { label: "Small Business Relief (0% SBR) Guide", href: "/small-business-tax-relief" },
      { label: "Fixed-Fee Accounting Packages", href: "/pricing" },
    ],
    bodyHtml: `<section style="margin-top:2rem;padding:1.5rem;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.25rem;font-weight:700;color:#070d19;margin:0 0 0.75rem 0;">How UAE Corporate Tax Is Calculated in 2026–2027</h2><p style="margin:0 0 1rem 0;color:#475569;">Compare three real AED worked examples under UAE Federal Decree-Law No. 47 of 2022:</p><ul style="margin:0 0 1rem 0;padding-left:1.25rem;color:#475569;"><li><strong>0% Small Business Relief (SBR):</strong> AED 2,400,000 revenue &amp; AED 600,000 net profit &rarr; <strong>AED 0 tax payable</strong> (extended through Dec 31, 2029; active EmaraTax election required).</li><li><strong>9% Mainland Standard Rate:</strong> AED 5,000,000 revenue &amp; AED 1,000,000 taxable profit &rarr; 0% on first AED 375,000 + 9% on AED 625,000 = <strong>AED 56,250 Corporate Tax</strong>.</li><li><strong>0% Free Zone QFZP Regime:</strong> AED 3,850,000 qualifying + AED 150,000 non-qualifying (3.75%, inside 5% de minimis) &rarr; <strong>AED 0 tax on Qualifying Income</strong> with audited IFRS books.</li></ul><p style="margin:0;color:#475569;">Full regulatory changes, deadlines &amp; penalties: <a href="/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties" style="color:#1b4332;font-weight:700;text-decoration:underline;">UAE Tax 2027 Guide: New Laws, Deadlines, E-Invoicing &amp; FTA Penalties &rarr;</a></p></section><aside style="margin-top:1.5rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #1b4332;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:700;color:#070d19;margin:0 0 0.5rem 0;">What Changes for UAE Tax in 2027?</h2><ul style="margin:0 0 0.75rem 0;padding-left:1.25rem;color:#475569;"><li><strong>Mandatory Peppol E-Invoicing Rollout:</strong> Phased B2B/B2G compliance begins 1 Jan 2027 (revenue &ge; AED 50M) and 1 Jul 2027 (SMEs &lt; AED 50M).</li><li><strong>IFRS for SMEs (3rd Edition):</strong> Updated lease, revenue, and fair-value rules apply for annual periods starting 1 Jan 2027.</li><li><strong>Extended 0% Small Business Relief (Through 2029):</strong> Resident entities up to AED 3M revenue remain eligible through 31 Dec 2029.</li><li><strong>9-Month Corporate Tax Filing Deadlines:</strong> All registered entities must file annual CT returns within 9 months of financial year-end.</li></ul><p style="margin:0;color:#475569;">Read the full breakdown in our <a href="/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties" style="color:#1b4332;font-weight:700;text-decoration:underline;">UAE Tax 2027 Guide: New Laws, Deadlines, E-Invoicing &amp; FTA Penalties &rarr;</a></p></aside>`,
    jsonLdScripts: [
      {
        id: "page-faq-jsonld",
        data: {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": "https://diasuae.ae/uae-tax-planner#faqs",
          mainEntity: [
            {
              "@type": "Question",
              name: "Can my business elect for 0% Small Business Relief (SBR) in 2026?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. Under UAE Ministerial Decision No. 73 of 2023 (extended through December 31, 2029), taxable resident businesses with revenue up to AED 3,000,000 can elect for Small Business Relief. When elected, your taxable income is treated as AED 0, resulting in zero corporate tax liability. However, you must still maintain IFRS-compliant books and file your annual tax return on EmaraTax.",
              },
            },
            {
              "@type": "Question",
              name: "How does the AED 375,000 statutory 0% threshold apply?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Under Federal Decree-Law No. 47 of 2022, every UAE Mainland and non-QFZP resident business benefits from a 0% corporate tax rate on the first AED 375,000 of taxable net profit. Any taxable profit exceeding AED 375,000 is subject to the standard 9% rate. Note that QFZPs taxed on non-qualifying income do not receive the AED 375,000 0% band.",
              },
            },
            {
              "@type": "Question",
              name: "How does the Free Zone De Minimis rule work for 0% QFZP status?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "To preserve Qualifying Free Zone Person (QFZP) 0% status on Qualifying Income, your Non-Qualifying Revenue must not exceed 5% of total revenue or AED 5,000,000 (whichever is lower). You must also maintain adequate UAE substance, prepare audited IFRS financial statements, and comply with arm's-length Transfer Pricing documentation.",
              },
            },
            {
              "@type": "Question",
              name: "Which UAE business expenses are blocked from 5% Input VAT recovery on Form 201?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Under UAE VAT Executive Regulation rules, 5% VAT paid on Client Entertainment & Hospitality and Motor Vehicles available for personal or mixed use is blocked (0% reclaimable) on FTA Form 201, even when a valid tax invoice is held. Commercial international flights are zero-rated (0% VAT).",
              },
            },
            {
              "@type": "Question",
              name: "What is the penalty for late UAE Corporate Tax registration?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Under Cabinet Decision No. 75 of 2023, the FTA imposes an automatic AED 10,000 administrative penalty for late Corporate Tax registration. However, under the FTA penalty waiver initiative, this penalty can be waived or refunded if your first Corporate Tax return is submitted within 7 months of the end of your first tax period.",
              },
            },
          ],
        },
      },
    ],
  },
  {
    path: "/uae-vat-calculator",
    title: "UAE 5% VAT Calculator (Inclusive & Exclusive AED) | DiasUAE",
    description:
      "Instant UAE 5% VAT calculator for Form 201 invoices, reverse charge & net/gross AED conversions by DiasUAE. Check AED 375,000 VAT thresholds.",
    keywords:
      "UAE VAT calculator, 5% VAT planner Dubai, FTA Form 201 calculator, VAT registration threshold UAE AED 375k",
    h1: "Free UAE 5% VAT Calculator (Inclusive & Exclusive Form 201 Tool)",
    eyebrow: "UAE Federal Decree-Law No. 8 of 2017 · Form 201 Ready",
    summary:
      "Instantly compute VAT-inclusive and VAT-exclusive AED invoice amounts at 5%, estimate quarterly Form 201 net payable or refundable VAT, verify Reverse Charge Mechanism (RCM) entries, and check mandatory AED 375,000 and voluntary AED 187,500 UAE VAT registration thresholds.",
    highlights: [
      { label: "UAE 5% VAT Compliance & Form 201 Service", href: "/services/vat-compliance" },
      { label: "2026 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
      { label: "Corporate Growth Plan (AED 6,000/yr)", href: "/pricing" },
    ],
  },
  {
    path: "/blog",
    title: "UAE Corporate Tax, VAT & IFRS Insights | Dias Accounting",
    description:
      "Latest 2026 UAE Federal Tax Authority (FTA) briefings, 9% Corporate Tax guides, 5% VAT checklists, and IFRS accounting insights by Dias Accounting.",
    keywords:
      "UAE Corporate Tax Insights 2026, FTA Updates 2026, 9% Corporate Tax Guides, 5% VAT Audit Checklists, IFRS Accounting Insights Dubai",
    h1: "UAE Corporate Tax, 5% VAT & IFRS Accounting Insights",
    eyebrow: "Technical Briefings & EmaraTax Playbooks · DiasUAE",
    summary:
      "Practical UAE Corporate Tax, 5% VAT, 0% Free Zone QFZP, 2027 Peppol E-Invoicing, Tax Residency Certificate (TRC), and IFRS bookkeeping briefings published by DiasUAE (SHAMS Licence 2646813.01).",
    isBlogIndex: true,
    highlights: [],
  },
  {
    path: "/about",
    title: "About DiasUAE | SHAMS-Licensed Tax & Accounting Consultancy",
    description:
      "Dias Accounting and Tax Consulting LLC (SHAMS Licence 2646813.01), 3x Clutch 2026 UAE Leader led by Founder Glen Dias. Fixed-fee IFRS, VAT & Corporate Tax.",
    keywords:
      "Glen Dias tax advisor, Dias Accounting LLC, SHAMS licensed tax consultancy, UAE accounting consultant Dubai Sharjah",
    h1: "Senior UAE Tax & Accounting Expertise, Without Agency Overhead.",
    eyebrow: "Dias Accounting and Tax Consulting LLC · SHAMS Licence 2646813.01",
    summary:
      "Founded and led by Glen Dias, DiasUAE (Dias Accounting and Tax Consulting LLC) is a SHAMS-licensed UAE accounting and tax consultancy recognized as a 3x Clutch 2026 UAE Leader, serving Dubai Mainland, DIFC, DTEC, SHAMS, SAIF Zone, and UAE Free Zone companies on fixed-fee retainers.",
    highlights: [
      { label: "Verified Client Reviews & Clutch 2026 Awards", href: "/testimonials" },
      { label: "Fixed-Fee UAE Accounting Packages", href: "/pricing" },
      { label: "Contact Glen Dias", href: "/contact" },
    ],
  },
  {
    path: "/why-choose-us",
    title: "Why Choose Dias Accounting | UAE Tax Consultancy Dubai",
    description:
      "Discover why UAE founders choose DiasUAE: SHAMS-licensed tax consultancy, fixed-fee IFRS accounting, EmaraTax compliance, and direct senior advisory.",
    keywords:
      "why dias accounting, shams licensed tax consultancy, uae accounting consultant glen dias, corporate tax advisory firm dubai",
    h1: "Why Industry Leaders Choose Dias Accounting",
    eyebrow: "3x Clutch 2026 UAE Leader · Fixed-Fee Unlimited Transactions",
    summary:
      "Direct senior UAE accounting and tax oversight, unlimited monthly transaction bookkeeping from AED 4,000/year (+ 5% VAT), proactive EmaraTax filing calendars, and rapid WhatsApp response across Dubai and Sharjah.",
    highlights: [
      { label: "Compare Fixed-Fee Plans", href: "/pricing" },
      { label: "Explore All UAE Tax Services", href: "/services" },
    ],
  },
  {
    path: "/partners",
    title: "UAE Business Setup Partners & Free Tax Calculator Widget | Dias Accounting",
    description:
      "Partner with DiasUAE across Dubai, DIFC, DTEC & SHAMS for company setup, PRO referrals, and our free embeddable 2026 UAE Corporate Tax & VAT Calculator.",
    keywords:
      "UAE company formation partners, Dubai business setup referral partners, embed UAE corporate tax calculator, PRO agency accounting partner UAE",
    h1: "UAE Business Setup Partners & Free Tax Calculator Widget",
    eyebrow: "UAE Corporate Service Provider & PRO Ecosystem",
    summary:
      "Partner with DiasUAE for Day-1 EmaraTax Corporate Tax registration, 5% VAT onboarding, and fixed-fee IFRS bookkeeping for newly incorporated Dubai Mainland, DIFC, DTEC, and SHAMS companies.",
    highlights: [
      { label: "UAE Company Setup With Tax Compliance", href: "/company-setup" },
      { label: "2026 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
    ],
  },
  {
    path: "/testimonials",
    title: "Verified Client Reviews & 3x Clutch 2026 Awards | DiasUAE",
    description:
      "Read verified Google reviews (4.2★) and 3x Clutch 2026 UAE Leader awards for DiasUAE — SHAMS-licensed accounting and tax consultants in Dubai & UAE.",
    keywords:
      "dias accounting reviews, diasuae google reviews, 3x clutch 2026 uae leader, uae accounting testimonials dubai sharjah",
    h1: "Verified Client Reviews & 2026 Industry Recognition",
    eyebrow: "3x Clutch 2026 UAE Leader · 4.2★ Verified Google Reviews",
    summary:
      "Explore verified client testimonials and independent 2026 Clutch UAE Leader awards across International Tax Law, Financial Risk Advisory, and Financial Forecast Consulting for DiasUAE (SHAMS Licence 2646813.01).",
    highlights: [
      { label: "About DiasUAE & Founder Glen Dias", href: "/about" },
      { label: "Book Free Consultation", href: "/contact" },
    ],
  },
  {
    path: "/faqs",
    title: "UAE Corporate Tax, VAT & Accounting FAQs | Dias UAE",
    description:
      "Clear answers to top UAE tax questions: 9% Corporate Tax, AED 3M Small Business Relief, 0% QFZP Free Zone rules, VAT 201 filing, and fixed-fee pricing.",
    keywords:
      "uae tax faqs, corporate tax questions dubai, small business relief faq, vat compliance answers",
    h1: "UAE Accounting, 5% VAT & 9% Corporate Tax Frequently Asked Questions",
    eyebrow: "UAE Federal Tax Authority (FTA) Compliance Q&A",
    summary:
      "Clear, authoritative answers covering UAE 9% Corporate Tax thresholds, 0% Small Business Relief through 2029, 0% Qualifying Free Zone Person rules, 5% VAT Form 201 compliance, statutory audits, and fixed-fee accounting packages.",
    highlights: [
      { label: "2026–2027 FTA Deadlines Calendar", href: "/fta-deadlines" },
      { label: "2026 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
    ],
  },
  {
    path: "/company-setup",
    title: "UAE Mainland & Free Zone Company Setup | Dias Accounting",
    description:
      "Launch your SHAMS Free Zone, IFZA, DMCC, or Dubai Mainland LLC with Day-1 EmaraTax Corporate Tax & 5% VAT setup. Fixed accounting from AED 4,000/yr.",
    keywords:
      "UAE Company Setup, SHAMS free zone formation, Dubai Mainland DET license, 0% QFZP structuring, EmaraTax registration",
    h1: "UAE Company Setup (SHAMS, IFZA, DIFC & Dubai Mainland) With Tax Compliance",
    eyebrow: "Tax-First UAE Entity Formation & Day-1 EmaraTax Onboarding",
    summary:
      "Structure your UAE Mainland LLC or Free Zone company in SHAMS, IFZA, DMCC, DTEC, or DIFC with Day-1 Corporate Tax registration, 0% QFZP vs. 9% tax modeling, corporate bank readiness, and fixed-fee IFRS accounting from AED 4,000/year (+ 5% VAT).",
    highlights: [
      { label: "Sharjah & SHAMS Corporate Tax & Accounting", href: "/corporate-tax-sharjah-shams" },
      { label: "DIFC Tax Planning & Compliance", href: "/tax-planning-difc" },
    ],
  },
  {
    path: "/services",
    title: "UAE Accounting, Corporate Tax & DIFC Services | DiasUAE",
    description:
      "Fixed-fee UAE accounting, 9% Corporate Tax, 5% VAT, DIFC 0% QFZP & 5-day dividend audits. Unlimited transactions from AED 4,000/yr (+5% VAT). WhatsApp Glen.",
    keywords:
      "Corporate Tax UAE, VAT compliance Dubai, IFRS bookkeeping UAE, DIFC tax compliance, dividend audit Dubai, unlimited transactions accounting UAE",
    h1: "UAE Accounting, Corporate Tax & DIFC Services",
    eyebrow: "SHAMS-Licensed Practice · Dubai, Sharjah & UAE Free Zones",
    summary:
      "Comprehensive fixed-fee UAE accounting and tax services: monthly IFRS bookkeeping with unlimited transactions, 9% Corporate Tax registration and EmaraTax filing, 5% VAT Form 201 returns, 2027 Peppol E-Invoicing readiness, DIFC & Sharjah Free Zone 0% QFZP advisory, and 5-day statutory dividend audits.",
    highlights: [
      { label: "Corporate Tax Advisory", href: "/services/corporate-tax-advisory" },
      { label: "UAE 5% VAT Compliance", href: "/services/vat-compliance" },
      { label: "Monthly IFRS Bookkeeping", href: "/services/accounting-bookkeeping" },
      { label: "DIFC Tax Planning", href: "/tax-planning-difc" },
      { label: "Corporate Tax & Accounting in Sharjah & SHAMS", href: "/corporate-tax-sharjah-shams" },
      { label: "5-Day Statutory Dividends Audit", href: "/dividends-audit" },
    ],
  },
  {
    path: "/contact",
    title: "Contact Dias Accounting | Book Free UAE Tax Consultation",
    description:
      "Schedule a free consultation with Glen Dias, Founder of DiasUAE. SHAMS-licensed Dubai & Sharjah desk for UAE Corporate Tax, 5% VAT & IFRS bookkeeping.",
    keywords:
      "contact tax consultant dubai, book tax consultation uae, uae accounting consultant phone number, dias accounting office",
    h1: "Book Your Free Consultation",
    eyebrow: "Direct Advisory Desk · WhatsApp +971 52 922 6958 · Sharjah & Dubai",
    summary:
      "Speak directly with Glen Dias, Founder of DiasUAE (Dias Accounting and Tax Consulting LLC, SHAMS Licence 2646813.01), for a free 15-minute UAE Corporate Tax, 5% VAT, 0% QFZP, or IFRS bookkeeping review.",
    highlights: [
      { label: "View Fixed-Fee Pricing Packages", href: "/pricing" },
      { label: "Estimate Tax on 2026 UAE Calculator", href: "/uae-tax-planner" },
    ],
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy & UAE PDPL Compliance | Dias Accounting",
    description:
      "Privacy Policy and UAE Federal Decree-Law No. 45 Personal Data Protection (PDPL) commitments for Dias Accounting & Tax Consulting LLC in Sharjah & Dubai.",
    keywords:
      "Dias Accounting privacy policy, UAE PDPL compliance, client confidentiality tax advisory",
    robots: "noindex, follow",
    h1: "Privacy Policy & Data Protection",
    eyebrow: "UAE Federal Decree-Law No. 45 (PDPL) Governance",
    summary:
      "Data confidentiality, client financial record protection, and UAE Personal Data Protection Law (PDPL) policies for Dias Accounting and Tax Consulting LLC (SHAMS Licence 2646813.01).",
    highlights: [
      { label: "Return to DiasUAE Homepage", href: "/" },
      { label: "About DiasUAE", href: "/about" },
    ],
  },
  {
    path: "/terms",
    title: "Terms of Service & Engagement | Dias Accounting UAE",
    description:
      "Standard Terms of Service, professional engagement scope, confidentiality, and UAE tax compliance policies for Dias Accounting & Tax Consulting LLC.",
    keywords:
      "Dias Accounting terms of service, UAE tax engagement terms, UAE-Licensed Accounting & Tax Consultancy compliance",
    h1: "Terms of Service & Engagement",
    eyebrow: "Professional Engagement Scope · Dias Accounting and Tax Consulting LLC",
    summary:
      "Standard terms of service, fixed-fee engagement scope, client responsibilities, and confidentiality terms for accounting, VAT, and Corporate Tax advisory provided by DiasUAE (SHAMS Licence 2646813.01).",
    highlights: [
      { label: "Compare Fixed-Fee Packages", href: "/pricing" },
      { label: "Contact DiasUAE", href: "/contact" },
    ],
  },
  // Service detail routes (/services/:id)
  {
    path: "/services/corporate-tax-advisory",
    title: "Corporate Tax Filing UAE | Tax Advisory Dubai | Dias UAE",
    description:
      "9% UAE Corporate Tax registration, 0% Small Business Relief, EmaraTax filing & AED 10,000 penalty waiver support in Dubai & SHAMS. Fixed-fee packages.",
    keywords:
      "corporate tax filing uae, tax advisory services in dubai, corporate tax return emaratax, small business relief 0%",
    h1: "9% UAE Corporate Tax Advisory, Registration & EmaraTax Filing",
    eyebrow: "UAE-Licensed Practice · Federal Decree-Law No. 47 of 2022",
    summary:
      "End-to-end UAE Corporate Tax registration on EmaraTax, 0% Small Business Relief elections, 0% Free Zone QFZP compliance, taxable income schedules, and annual Corporate Tax return filing across Dubai and Sharjah.",
    highlights: [
      { label: "2026 UAE Corporate Tax Calculator", href: "/uae-tax-planner" },
      { label: "Fixed-Fee Packages From AED 4,000/yr", href: "/pricing" },
    ],
  },
  {
    path: "/services/vat-compliance",
    title: "UAE 5% VAT Compliance, Form 201 & E-Invoicing | DiasUAE",
    description:
      "UAE-licensed 5% VAT registration, quarterly Form 201 returns, Dec 31 refund claims & 2027 Peppol E-Invoicing readiness. Fixed plans from AED 6,000/yr.",
    keywords:
      "uae 5% vat compliance, vat form 201 filing dubai, uae 2027 peppol e-invoicing readiness, vat registration threshold aed 375000",
    h1: "UAE 5% VAT Compliance, Form 201 & 2027 E-Invoicing",
    eyebrow: "UAE-Licensed Practice · Federal Decree-Law No. 8 of 2017",
    summary:
      "5% UAE VAT TRN registration, quarterly Form 201 return filing, input tax recovery reviews, Reverse Charge Mechanism verification, VAT refund applications, and 2027 Peppol E-Invoicing readiness.",
    highlights: [
      { label: "Free UAE 5% VAT Calculator", href: "/uae-vat-calculator" },
      { label: "Corporate Growth Plan (AED 6,000/yr)", href: "/pricing" },
    ],
  },
  {
    path: "/services/accounting-bookkeeping",
    title: "Accounting Services UAE | Bookkeeping Dubai | Dias UAE",
    description:
      "IFRS-compliant accounting services in the UAE. Dedicated senior accountants, monthly P&L reporting, bank reconciliations & software setup. Request a quote!",
    keywords:
      "accounting services uae, accounting consulting dubai, bookkeeping dubai, outsourced accounting uae, ifrs bookkeeping",
    h1: "Monthly IFRS Accounting & Bookkeeping Services in Dubai & UAE",
    eyebrow: "Unlimited Monthly Transactions · Zoho Books, Wafeq, Xero & QuickBooks",
    summary:
      "Fixed-fee monthly IFRS bookkeeping with unlimited transactions, bank and WPS payroll reconciliations, Profit & Loss and Balance Sheet reporting, and audit-ready 7-year digital record keeping from AED 4,000/year (+ 5% VAT).",
    highlights: [
      { label: "Compare Fixed-Fee Plans", href: "/pricing" },
      {
        label: "Zoho Books vs Wafeq vs Xero UAE Guide",
        href: "/blog/zoho-books-vs-wafeq-vs-xero-uae-2026-e-invoicing-comparison",
      },
    ],
  },
  {
    path: "/services/auditing-assurance",
    title: "UAE Statutory Auditing & Assurance | Dias Accounting",
    description:
      "Approved statutory audit coordination for Dubai Mainland and Free Zones (DIFC, DMCC, SHAMS, IFZA, DTEC), QFZP 0% verification, and IFRS compliance.",
    keywords: "uae statutory audit, free zone audit dubai, qfzp audit readiness, ifrs financial statements",
    h1: "Audit Readiness and Advisory",
    eyebrow: "IFRS Audit Preparation · Dubai Mainland, DIFC, DMCC & SHAMS",
    summary:
      "Complete IFRS financial statement preparation, audit file compilation, Free Zone QFZP statutory audit readiness, and auditor coordination for Dubai Mainland and UAE Free Zone companies.",
    highlights: [
      { label: "5-Day Statutory Dividends Audit", href: "/dividends-audit" },
      { label: "DIFC Tax Planning & Compliance", href: "/tax-planning-difc" },
    ],
  },
  {
    path: "/services/aml-goaml-compliance",
    title: "UAE AML & goAML Compliance Advisory | Dias Accounting",
    description:
      "UAE FIU goAML registration, KYC/CDD frameworks, and annual AML risk assessments for DNFBPs, real estate brokerages, and corporate service providers.",
    keywords: "uae aml compliance, goaml registration dubai, dnfbp aml advisory uae",
    h1: "AML & goAML Compliance",
    eyebrow: "UAE FIU & Ministry of Economy DNFBP Compliance",
    summary:
      "goAML portal registration, KYC/CDD customer onboarding controls, risk assessment frameworks, and ongoing compliance reviews for UAE Designated Non-Financial Businesses and Professions (DNFBPs).",
    highlights: [
      { label: "Explore All UAE Services", href: "/services" },
      { label: "Book Free Consultation", href: "/contact" },
    ],
  },
  {
    path: "/services/backlog-accounting",
    title: "Backlog Accounting Cleanup Dubai | Dias Accounting",
    description:
      "Fast multi-year backlog accounting and ledger reconstruction in Dubai & UAE. Clean IFRS financial statements for overdue Corporate Tax & VAT filings.",
    keywords: "backlog accounting dubai, catch up bookkeeping uae, overdue corporate tax filing uae",
    h1: "Backlog Accounting & Cleanup",
    eyebrow: "5–7 Day Historical Ledger Reconstruction",
    summary:
      "Rapid multi-year backlog accounting cleanup and IFRS trial balance reconstruction to bring overdue UAE Corporate Tax and 5% VAT filings fully compliant on EmaraTax.",
    highlights: [
      { label: "Compare Fixed-Fee Plans", href: "/pricing" },
      { label: "2026–2027 FTA Deadlines", href: "/fta-deadlines" },
    ],
  },
  {
    path: "/services/transfer-pricing",
    title: "UAE Transfer Pricing Advisory & Filing | Dias Accounting",
    description:
      "UAE Transfer Pricing Local File, Master File, OECD benchmarking, Connected Persons reviews, and EmaraTax TP Disclosure Forms under Decree-Law No. 47.",
    keywords: "uae transfer pricing, connected persons uae corporate tax, local file master file dubai",
    h1: "Transfer Pricing Services & Documentation (Dubai & UAE)",
    eyebrow: "Articles 34–36 UAE Corporate Tax Law · OECD Arm's Length Standards",
    summary:
      "UAE Transfer Pricing benchmarking, Related Party and Connected Persons fair-market-value documentation, EmaraTax Transfer Pricing Disclosure Forms, and Local/Master File preparation.",
    highlights: [
      { label: "DIFC Tax Planning & Compliance", href: "/tax-planning-difc" },
      { label: "Enterprise & CFO Package", href: "/pricing" },
    ],
  },
  {
    path: "/services/business-incorporation",
    title: "UAE Business Incorporation & Setup | Dias Accounting",
    description:
      "100% foreign ownership company formation in Dubai Mainland (DET) and UAE Free Zones (SHAMS, DMCC, IFZA, DTEC) with Day-1 Corporate Tax registration.",
    keywords:
      "business incorporation services uae, company setup dubai, free zone company formation, shams company setup",
    h1: "Business Setup & Licensing (Commercial & Professional)",
    eyebrow: "Dubai Mainland (DET), SHAMS, IFZA, DMCC & DIFC",
    summary:
      "End-to-end UAE company formation with Day-1 EmaraTax Corporate Tax registration, trade licence selection, bank account readiness, and ongoing fixed-fee IFRS accounting.",
    highlights: [
      { label: "UAE Company Setup Guide", href: "/company-setup" },
      { label: "Sharjah & SHAMS Tax Desk", href: "/corporate-tax-sharjah-shams" },
    ],
  },
  {
    path: "/services/cfo-advisory",
    title: "Outsourced CFO Advisory Dubai & UAE | Dias Accounting",
    description:
      "Fractional CFO advisory for UAE SMEs and corporate groups: cash flow forecasting, board reporting, QFZP tax governance, and audit-ready financials.",
    keywords: "outsourced cfo dubai, fractional cfo uae, cash flow forecasting uae",
    h1: "Outsourced CFO & Advisory",
    eyebrow: "3x Clutch 2026 UAE Leader · Financial Forecast & Risk Advisory",
    summary:
      "Senior fractional CFO oversight for UAE SMEs and holding structures: 12-month cash flow models, management KPI packs, board reporting, 0% QFZP governance, and audit readiness inside fixed-fee annual plans.",
    highlights: [
      { label: "Enterprise & CFO Plan (AED 10,000/yr)", href: "/pricing" },
      { label: "Contact Glen Dias", href: "/contact" },
    ],
  },
];

function escapeHtmlAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function serializeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function fitMetaDescription(raw, fallbackTitle = "DiasUAE UAE Accounting & Tax Consultancy") {
  let text = scrubComplianceCopy(String(raw || ""))
    .replace(/\s+/g, " ")
    .trim();
  if (!text) {
    text = `${fallbackTitle} — Fixed-fee UAE IFRS bookkeeping, 5% VAT & 9% Corporate Tax compliance by DiasUAE (SHAMS Licence 2646813.01).`;
  }
  if (text.length < 120) {
    const suffix =
      " Fixed-fee IFRS accounting with unlimited transactions from AED 4,000/yr (+5% VAT) by DiasUAE.";
    text = `${text.replace(/[.!?]+$/, "")}.${suffix}`;
  }
  if (text.length > 158) {
    const sliced = text.slice(0, 155);
    const lastSpace = sliced.lastIndexOf(" ");
    text = `${(lastSpace > 115 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:!?\-–—]+$/, "")}...`;
  }
  return text;
}

function toCanonicalUrl(routePath) {
  const cleaned = String(routePath || "/").trim().replace(/\/+$/, "");
  if (!cleaned || cleaned === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${cleaned.startsWith("/") ? cleaned : `/${cleaned}`}`;
}

function parseIsoDate(raw) {
  if (!raw || typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) return trimmed.slice(0, 10);
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return undefined;
  return new Date(parsed).toISOString().slice(0, 10);
}

function formatReadableDate(iso) {
  const parsed = Date.parse(iso || "");
  if (Number.isNaN(parsed)) return "2026";
  return new Date(parsed).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function replaceMetaByName(html, name, value) {
  const escaped = escapeHtmlAttr(value);
  const regex = new RegExp(`<meta\\s+name="${name}"\\s+content="[^"]*"\\s*/?>`, "gi");
  if (regex.test(html)) {
    let replacedFirst = false;
    return html.replace(regex, () => {
      if (replacedFirst) return "";
      replacedFirst = true;
      return `<meta name="${name}" content="${escaped}" />`;
    });
  }
  return html.replace(
    "</head>",
    () => `    <meta name="${name}" content="${escaped}" />\n  </head>`
  );
}

function replaceMetaByProperty(html, property, value) {
  const escaped = escapeHtmlAttr(value);
  const regex = new RegExp(`<meta\\s+property="${property}"\\s+content="[^"]*"\\s*/?>`, "gi");
  if (regex.test(html)) {
    let replacedFirst = false;
    return html.replace(regex, () => {
      if (replacedFirst) return "";
      replacedFirst = true;
      return `<meta property="${property}" content="${escaped}" />`;
    });
  }
  return html.replace(
    "</head>",
    () => `    <meta property="${property}" content="${escaped}" />\n  </head>`
  );
}

function buildStaticShellHtml({ eyebrow, h1, summary, bodyHtml = "", highlights = [], postMeta = null }) {
  const navLinks = [
    ["Home", "/"],
    ["Services", "/services"],
    ["Pricing", "/pricing"],
    ["Dubai Free Zone", "/dubai-free-zone-accounting-corporate-tax"],
    ["DIFC Tax", "/tax-planning-difc"],
    ["Sharjah & SHAMS Tax", "/corporate-tax-sharjah-shams"],
    ["Dividends Audit", "/dividends-audit"],
    ["Tax Calculator", "/uae-tax-planner"],
    ["Insights", "/blog"],
    ["Contact", "/contact"],
  ]
    .map(
      ([label, href]) =>
        `<a href="${escapeHtmlAttr(href)}" style="color:#070d19;text-decoration:none;font-size:0.875rem;font-weight:600;">${escapeHtmlText(label)}</a>`
    )
    .join(" ");

  const metaLine = postMeta
    ? `<p style="font-size:0.875rem;color:#475569;margin:0 0 1.25rem 0;">By <strong style="color:#070d19;">Glen Dias</strong> &middot; <time datetime="${escapeHtmlAttr(postMeta.publishedIso)}">${escapeHtmlText(postMeta.publishedDate)}</time> &middot; ${escapeHtmlText(postMeta.category)}</p>`
    : "";

  const featuredImg = postMeta?.featuredImage
    ? `<figure style="margin:0 0 1.75rem 0;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;"><img src="${escapeHtmlAttr(postMeta.featuredImage)}" alt="${escapeHtmlAttr(h1)}" width="1200" height="675" loading="eager" fetchpriority="high" decoding="async" style="width:100%;height:auto;display:block;" /></figure>`
    : "";

  const blogMoneyPageHub = postMeta
    ? `<nav aria-label="Key UAE Accounting and Tax Services" style="margin:0 0 1.75rem 0;padding:1rem 1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #1b4332;border-radius:12px;"><p style="font-size:0.7rem;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#856422;margin:0 0 0.5rem 0;">Explore Key DiasUAE Services &amp; Tools</p><ul style="margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:0.5rem 1.25rem;font-size:0.875rem;font-weight:600;"><li><a href="/pricing" style="color:#1b4332;text-decoration:underline;">Fixed-Fee UAE Accounting Packages</a></li><li><a href="/uae-tax-planner" style="color:#1b4332;text-decoration:underline;">Free UAE Corporate Tax Calculator 2027</a></li><li><a href="/tax-planning-difc" style="color:#1b4332;text-decoration:underline;">DIFC Accounting &amp; Tax Advisory</a></li><li><a href="/dividends-audit" style="color:#1b4332;text-decoration:underline;">5-Day Dividends Audit Dubai</a></li></ul></nav>`
    : "";

  const highlightsHtml =
    highlights.length > 0
      ? `<section aria-label="Key UAE Accounting and Tax Resources" style="margin-top:2rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.125rem;font-weight:700;color:#070d19;margin:0 0 0.75rem 0;">Explore Related UAE Tax &amp; Accounting Resources</h2><ul style="margin:0;padding-left:1.25rem;line-height:1.8;">${highlights
          .map(
            (item) =>
              `<li><a href="${escapeHtmlAttr(item.href)}" style="color:#1b4332;font-weight:600;text-decoration:underline;">${escapeHtmlText(item.label)}</a></li>`
          )
          .join("")}</ul></section>`
      : "";

  return [
    `<div style="min-height:100vh;display:flex;flex-direction:column;background:#ffffff;color:#070d19;font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;">`,
    `<header style="border-bottom:1px solid #e2e8f0;background:#ffffff;padding:1rem 1.5rem;">`,
    `<div style="max-width:1120px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">`,
    `<a href="/" style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.125rem;font-weight:800;color:#070d19;text-decoration:none;">DiasUAE <span style="color:#856422;font-size:0.75rem;font-weight:700;">SHAMS Licence 2646813.01</span></a>`,
    `<nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:1rem;">${navLinks}</nav>`,
    `</div>`,
    `</header>`,
    `<main id="main-content" style="flex:1;max-width:960px;width:100%;margin:0 auto;padding:3rem 1.5rem;box-sizing:border-box;">`,
    eyebrow
      ? `<p style="font-size:0.75rem;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#856422;margin:0 0 0.75rem 0;">${escapeHtmlText(eyebrow)}</p>`
      : "",
    `<h1 style="font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,sans-serif;font-size:clamp(1.85rem,4vw,2.75rem);font-weight:800;color:#070d19;letter-spacing:-0.02em;line-height:1.15;margin:0 0 1rem 0;">${escapeHtmlText(h1)}</h1>`,
    metaLine,
    `<p style="font-size:1.05rem;color:#475569;line-height:1.7;margin:0 0 1.5rem 0;">${escapeHtmlText(summary)}</p>`,
    blogMoneyPageHub,
    featuredImg,
    bodyHtml ? `<article style="color:#334155;line-height:1.75;font-size:1rem;">${bodyHtml}</article>` : "",
    highlightsHtml,
    `</main>`,
    `<footer style="border-top:1px solid #e2e8f0;background:#f8fafc;padding:2rem 1.5rem;font-size:0.875rem;color:#475569;">`,
    `<div style="max-width:1120px;margin:0 auto;display:flex;flex-direction:column;gap:1rem;">`,
    `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem;">`,
    `<a href="/blog/diasuae-wins-middle-east-prestige-awards-2026-27-new-international-financial-consultancy-of-the-year" style="display:inline-flex;align-items:center;justify-content:center;height:44px;width:58px;background:#ffffff;border:1px solid #c5a059;border-radius:8px;padding:4px;box-sizing:border-box;"><img src="/awards/prestige-awards-2026-27-badge.jpg" alt="Middle East Prestige Awards 2026/27 Winner — New International Financial Consultancy of the Year" width="1535" height="1159" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:contain;" /></a>`,
    `<a href="https://clutch.co/profile/dias-accounting-tax-consulting" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;justify-content:center;height:44px;width:44px;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;padding:4px;box-sizing:border-box;"><img src="/clutch-international-tax-law-uae-2026.png" alt="Top Clutch International Tax Law Firm United Arab Emirates 2026 — DiasUAE" width="88" height="88" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:contain;" /></a>`,
    `<span style="font-size:0.75rem;font-weight:600;color:#070d19;">Middle East Prestige Awards 2026/27 — New International Financial Consultancy of the Year &middot; 3x Clutch 2026 UAE Leader</span>`,
    `</div>`,
    `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;align-items:center;">`,
    `<div><strong style="color:#070d19;">Dias Accounting and Tax Consulting LLC (DiasUAE)</strong> &middot; SHAMS Licence 2646813.01 &middot; WhatsApp +971 52 922 6958</div>`,
    `<div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">`,
    `<a href="https://x.com/DiasUAE" target="_blank" rel="noopener noreferrer" aria-label="Follow DiasUAE on X" style="display:inline-flex;align-items:center;gap:0.35rem;color:#1b4332;font-weight:600;text-decoration:none;"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="14" height="14"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>@DiasUAE</a>`,
    `<a href="https://www.threads.com/@diasuae.ae" target="_blank" rel="noopener noreferrer" aria-label="Follow DiasUAE on Threads" style="display:inline-flex;align-items:center;gap:0.35rem;color:#1b4332;font-weight:600;text-decoration:none;"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="14" height="14"><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.59 12c.025 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"/></svg>Threads</a>`,
    `<a href="/dubai-free-zone-accounting-corporate-tax" style="color:#1b4332;font-weight:600;text-decoration:none;">Dubai Free Zone Accounting</a>`,
    `<a href="/corporate-tax-sharjah-shams" style="color:#1b4332;font-weight:600;text-decoration:none;">Corporate Tax &amp; Accounting in Sharjah &amp; SHAMS</a>`,
    `<a href="/tax-planning-difc" style="color:#1b4332;font-weight:600;text-decoration:none;">DIFC Tax Planning</a>`,
    `<a href="/pricing" style="color:#1b4332;font-weight:600;text-decoration:none;">Fixed-Fee Pricing</a>`,
    `<a href="/privacy-policy" style="color:#475569;text-decoration:none;">Privacy Policy</a>`,
    `</div>`,
    `</div>`,
    `</div>`,
    `</footer>`,
    `</div>`,
  ].join("");
}

function buildRouteDocument(template, routeMeta, staticInnerHtml, hydrationScript = "") {
  let doc = template;

  doc = doc.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeHtmlText(routeMeta.title)}</title>`
  );
  doc = replaceMetaByName(doc, "title", routeMeta.title);
  doc = replaceMetaByName(doc, "description", routeMeta.description);
  doc = replaceMetaByName(doc, "keywords", routeMeta.keywords);
  doc = replaceMetaByName(doc, "robots", routeMeta.robots || DEFAULT_ROBOTS);

  const escapedCanonical = escapeHtmlAttr(routeMeta.canonicalUrl);
  doc = doc.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    () => `<link rel="canonical" href="${escapedCanonical}" />`
  );
  doc = doc.replace(
    /<link\s+rel="alternate"\s+hreflang="en"\s+href="[^"]*"\s*\/?>/i,
    () => `<link rel="alternate" hreflang="en" href="${escapedCanonical}" />`
  );
  doc = doc.replace(
    /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/?>/i,
    () => `<link rel="alternate" hreflang="x-default" href="${escapedCanonical}" />`
  );

  const rawOgImage = routeMeta.ogImage || DEFAULT_OG_IMAGE;
  const ogImage =
    rawOgImage.includes("/api/og") || rawOgImage.split("?")[0].toLowerCase().endsWith(".svg")
      ? DEFAULT_OG_IMAGE
      : rawOgImage;
  const ogImageType = inferOgImageType(ogImage);
  doc = replaceMetaByProperty(doc, "og:type", routeMeta.ogType || "website");
  doc = replaceMetaByProperty(doc, "og:url", routeMeta.canonicalUrl);
  doc = replaceMetaByProperty(doc, "og:title", routeMeta.title);
  doc = replaceMetaByProperty(doc, "og:description", routeMeta.description);
  doc = replaceMetaByProperty(doc, "og:image", ogImage);
  doc = replaceMetaByProperty(doc, "og:image:secure_url", ogImage);
  doc = replaceMetaByProperty(doc, "og:image:type", ogImageType);
  if (!isVerifiedBrandOgImage(ogImage)) {
    doc = doc.replace(/\s*<meta\s+property="og:image:width"[^>]*\/?>/gi, "");
    doc = doc.replace(/\s*<meta\s+property="og:image:height"[^>]*\/?>/gi, "");
  }
  doc = replaceMetaByProperty(doc, "og:image:alt", routeMeta.ogImageAlt || routeMeta.title);

  doc = replaceMetaByName(doc, "twitter:card", "summary_large_image");
  doc = replaceMetaByName(doc, "twitter:site", "@DiasUAE");
  doc = replaceMetaByName(doc, "twitter:creator", "@DiasUAE");
  doc = replaceMetaByName(doc, "twitter:url", routeMeta.canonicalUrl);
  doc = replaceMetaByName(doc, "twitter:title", routeMeta.title);
  doc = replaceMetaByName(doc, "twitter:description", routeMeta.description);
  doc = replaceMetaByName(doc, "twitter:image", ogImage);
  doc = replaceMetaByName(doc, "twitter:image:alt", routeMeta.ogImageAlt || routeMeta.title);

  // Guarantee X & Threads official profiles exist in global-organization-jsonld sameAs
  doc = doc.replace(
    /(<script\s+type="application\/ld\+json"\s+id="global-organization-jsonld">)([\s\S]*?)(<\/script>)/i,
    (match, openTag, rawJson, closeTag) => {
      try {
        const parsed = JSON.parse(rawJson);
        const sameAs = Array.isArray(parsed.sameAs) ? [...parsed.sameAs] : [];
        for (const socialUrl of [
          "https://x.com/DiasUAE",
          "https://www.threads.com/@diasuae.ae",
        ]) {
          if (!sameAs.includes(socialUrl)) sameAs.push(socialUrl);
        }
        parsed.sameAs = sameAs;
        return `${openTag}\n${JSON.stringify(parsed, null, 2)}\n    ${closeTag}`;
      } catch {
        return match;
      }
    }
  );

  if (routeMeta.ogType === "article") {
    const articleTags = [
      routeMeta.publishedTime
        ? `    <meta property="article:published_time" content="${escapeHtmlAttr(routeMeta.publishedTime)}" />`
        : "",
      routeMeta.modifiedTime
        ? `    <meta property="article:modified_time" content="${escapeHtmlAttr(routeMeta.modifiedTime)}" />`
        : "",
      routeMeta.authorName
        ? `    <meta property="article:author" content="${escapeHtmlAttr(routeMeta.authorName)}" />`
        : "",
      routeMeta.articleSection
        ? `    <meta property="article:section" content="${escapeHtmlAttr(routeMeta.articleSection)}" />`
        : "",
      `    <meta property="article:publisher" content="https://ae.linkedin.com/company/diasaccounting" />`,
    ]
      .filter(Boolean)
      .join("\n");
    if (articleTags) {
      doc = doc.replace("</head>", () => `${articleTags}\n  </head>`);
    }
  }

  if (!routeMeta.keepHomepageFaq) {
    doc = doc.replace(
      /\s*<!--\s*JSON-LD Structured Data:\s*Homepage FAQPage[\s\S]*?-->\s*<script\s+type="application\/ld\+json"\s+id="homepage-faq-jsonld">[\s\S]*?<\/script>/i,
      ""
    );
    doc = doc.replace(
      /\s*<script\s+type="application\/ld\+json"\s+id="homepage-faq-jsonld">[\s\S]*?<\/script>/i,
      ""
    );
  }

  if (Array.isArray(routeMeta.jsonLdScripts) && routeMeta.jsonLdScripts.length > 0) {
    const blocks = routeMeta.jsonLdScripts
      .map(
        (item) =>
          `    <script type="application/ld+json" id="${escapeHtmlAttr(item.id)}">${serializeJsonLd(item.data)}</script>`
      )
      .join("\n");
    doc = doc.replace("</head>", () => `${blocks}\n  </head>`);
  }

  const rootDivPattern = /<div\s+id="root"[^>]*>[\s\S]*?<\/div>(?=\s*(?:<script\b|<\/body>))/i;
  if (!rootDivPattern.test(doc)) {
    throw new Error(`Could not locate <div id="root"> in dist/index.html for ${routeMeta.path}`);
  }

  doc = doc.replace(
    rootDivPattern,
    () => `<div id="root">${staticInnerHtml}</div>${hydrationScript}`
  );

  return doc;
}

function buildBreadcrumbJsonLd(items, id) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": id,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toCanonicalUrl(item.path),
    })),
  };
}

function inferPrimaryCategory(labels, title) {
  if (Array.isArray(labels) && labels.length > 0) {
    const preferred = labels.find(
      (c) => !/^diasuae$/i.test(c) && !/^dias accounting$/i.test(c)
    );
    if (preferred) return preferred;
    return labels[0];
  }
  const lower = String(title || "").toLowerCase();
  if (lower.includes("vat") || lower.includes("e-invoic")) return "VAT Compliance";
  if (lower.includes("dividend") || lower.includes("audit")) return "Dividends & Audit";
  if (lower.includes("difc") || lower.includes("free zone") || lower.includes("shams")) {
    return "Free Zone & DIFC";
  }
  return "UAE Corporate Tax";
}

async function loadUnifiedBlogPosts() {
  const snapshotPath = path.join(PUBLIC_DIR, "blogger-posts.json");
  let posts = [];
  try {
    posts = await syncBloggerToPublicJson({
      outputPath: snapshotPath,
      allowOfflineFallback: true,
    });
  } catch (err) {
    console.warn(
      `[Static SEO] Blogger sync unavailable (${err instanceof Error ? err.message : String(err)}). Using cached/fallback posts.`
    );
    if (fs.existsSync(snapshotPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(snapshotPath, "utf-8"));
        if (Array.isArray(parsed)) posts = parsed;
      } catch {
        posts = [];
      }
    }
  }

  const bySlug = new Map();
  for (const raw of posts) {
    const slug = String(raw?.slug || "").trim().toLowerCase();
    if (!slug || slug.startsWith("draft-") || EXCLUDED_REDIRECTED_SLUGS.has(slug)) {
      continue;
    }
    if (!bySlug.has(slug)) {
      bySlug.set(slug, {
        ...raw,
        slug,
        title: scrubComplianceCopy(raw.title || ""),
        excerpt: scrubComplianceCopy(raw.excerpt || ""),
        image: raw.image ? optimizeBloggerImageUrl(raw.image) : null,
        contentHtml: sanitizeBloggerHtml(raw.contentHtml || ""),
      });
    }
  }

  if (!bySlug.has(FALLBACK_TOP_TAX_POST.slug)) {
    bySlug.set(FALLBACK_TOP_TAX_POST.slug, FALLBACK_TOP_TAX_POST);
  }

  const unified = Array.from(bySlug.values()).sort((a, b) => {
    const diff = (Date.parse(b.published || "") || 0) - (Date.parse(a.published || "") || 0);
    if (diff !== 0) return diff;
    return a.slug.localeCompare(b.slug);
  });

  if (fs.existsSync(snapshotPath)) {
    fs.copyFileSync(snapshotPath, path.join(DIST_DIR, "blogger-posts.json"));
  }

  const previews = unified.slice(0, 6).map((post) => ({
    slug: post.slug,
    title: post.title,
    publishedIso: post.published || "",
    publishedDate: formatReadableDate(post.published),
    primaryCategory: inferPrimaryCategory(post.labels, post.title),
    summary: post.excerpt || "",
    ...(post.image ? { featuredImage: post.image } : {}),
  }));
  const previewsJson = `${JSON.stringify(previews, null, 2)}\n`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "blogger-previews.json"), previewsJson, "utf-8");
  fs.writeFileSync(path.join(DIST_DIR, "blogger-previews.json"), previewsJson, "utf-8");

  return unified;
}

function writeSitemap(allRoutes, postByRoute) {
  const seen = new Set();
  const entries = [];

  for (const route of allRoutes) {
    const cleanPath = route === "/" ? "/" : `/${route.replace(/^\/+/, "").replace(/\/+$/, "")}`;
    if (cleanPath === "/privacy-policy") continue;
    if (/^\/blog\/draft-/i.test(cleanPath)) continue;
    const maybeSlug = cleanPath.startsWith("/blog/") ? cleanPath.slice(6).toLowerCase() : "";
    if (maybeSlug && EXCLUDED_REDIRECTED_SLUGS.has(maybeSlug)) continue;

    const loc = toCanonicalUrl(cleanPath);
    if (seen.has(loc)) continue;
    seen.add(loc);
    entries.push({ loc, lastmod: postByRoute.get(cleanPath) });
  }

  const xmlItems = entries
    .map((item) => {
      const lastmodLine = item.lastmod ? `\n    <lastmod>${item.lastmod}</lastmod>` : "";
      return `  <url>\n    <loc>${escapeXml(item.loc)}</loc>${lastmodLine}\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlItems}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), xml, "utf-8");
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), xml, "utf-8");
  return entries.length;
}

function assertSingleH1InsideMain(html, routePath) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!mainMatch) {
    throw new Error(`[Static SEO] Missing <main> landmark in generated HTML for ${routePath}`);
  }
  const allH1s = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  const mainH1s = mainMatch[1].match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  if (allH1s.length !== 1 || mainH1s.length !== 1) {
    throw new Error(
      `[Static SEO] Expected exactly 1 <h1> inside <main> for ${routePath}, found total=${allH1s.length}, inMain=${mainH1s.length}`
    );
  }
}

async function run() {
  const templatePath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("dist/index.html not found. Run `vite build` first.");
  }

  const template = fs.readFileSync(templatePath, "utf-8");
  const blogPosts = await loadUnifiedBlogPosts();
  const postByRoute = new Map();
  const generatedRoutes = [];

  // 1. Pre-render all static routes
  for (const route of STATIC_ROUTES) {
    const canonicalUrl = toCanonicalUrl(route.path);
    const description = route.preserveDescription
      ? scrubComplianceCopy(String(route.description || "")).replace(/\s+/g, " ").trim()
      : fitMetaDescription(route.description, route.title);
    const highlights = route.isBlogIndex
      ? blogPosts.slice(0, 15).map((p) => ({ label: p.title, href: `/blog/${p.slug}` }))
      : route.highlights || [];

    const staticInnerHtml = buildStaticShellHtml({
      eyebrow: route.eyebrow,
      h1: route.h1,
      summary: route.summary,
      bodyHtml: route.bodyHtml || "",
      highlights,
    });

    const jsonLdScripts = Array.isArray(route.jsonLdScripts) ? [...route.jsonLdScripts] : [];
    if (route.path !== "/") {
      jsonLdScripts.push({
        id: "page-breadcrumb-jsonld",
        data: buildBreadcrumbJsonLd(
          [
            { name: "Home", path: "/" },
            { name: route.h1, path: route.path },
          ],
          `${canonicalUrl}#breadcrumb`
        ),
      });
    }

    let hydrationScript = "";
    if (route.path === "/") {
      const previews = blogPosts.slice(0, 3).map((p) => ({
        slug: p.slug,
        title: p.title,
        publishedIso: p.published || "",
        publishedDate: formatReadableDate(p.published),
        primaryCategory: inferPrimaryCategory(p.labels, p.title),
        summary: p.excerpt || "",
        ...(p.image ? { featuredImage: p.image } : {}),
      }));
      hydrationScript = `\n    <script>window.__DIAS_BLOGGER_PREVIEWS__=${serializeJsonLd(previews)};</script>`;
    }

    const doc = buildRouteDocument(
      template,
      {
        ...route,
        description,
        canonicalUrl,
        ogType: "website",
        ogImage: resolveRouteOgImage(route.path),
        ogImageAlt: route.title,
        jsonLdScripts,
      },
      staticInnerHtml,
      hydrationScript
    );

    assertSingleH1InsideMain(doc, route.path);

    const outPath =
      route.path === "/"
        ? path.join(DIST_DIR, "index.html")
        : path.join(DIST_DIR, route.path.replace(/^\/+/, ""), "index.html");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, doc, "utf-8");
    generatedRoutes.push(route.path);
  }

  // 2. Pre-render every synced blog post (excluding the 5 redirected duplicate slugs)
  for (const post of blogPosts) {
    if (EXCLUDED_REDIRECTED_SLUGS.has(post.slug) || post.slug.startsWith("draft-")) {
      continue;
    }

    const routePath = `/blog/${post.slug}`;
    const canonicalUrl = toCanonicalUrl(routePath);
    const publishedIso = parseIsoDate(post.published) || "2026-01-01";
    const modifiedIso = parseIsoDate(post.updated || post.published) || publishedIso;
    postByRoute.set(routePath, modifiedIso);

    const primaryCategory = inferPrimaryCategory(post.labels, post.title);
    const title = `${post.title} | DiasUAE`;
    const description = fitMetaDescription(post.excerpt || post.title, post.title);
    const ogImage = post.image
      ? post.image.startsWith("http")
        ? post.image
        : `${SITE_URL}${post.image.startsWith("/") ? "" : "/"}${post.image}`
      : resolveTopicBlogOgImage(post.slug, post.title, primaryCategory);

    const contextualSharjahCallout = /(?:zoho-books|deregistration|e-invoicing|vat)/i.test(
      post.slug
    )
      ? `<aside style="margin-top:2rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #1b4332;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.1rem;font-weight:700;color:#070d19;margin:0 0 0.5rem 0;">Operating in Sharjah, SHAMS, SAIF Zone, or Hamriyah?</h2><p style="margin:0 0 0.75rem 0;color:#475569;">Review local EmaraTax Corporate Tax registration, 0% QFZP audit rules, 5% VAT filing, and fixed-fee IFRS bookkeeping with unlimited transactions from AED 4,000/year (+ 5% VAT).</p><a href="/corporate-tax-sharjah-shams" style="color:#1b4332;font-weight:700;text-decoration:underline;">Sharjah &amp; SHAMS Tax Guide &rarr;</a></aside>`
      : "";

    const contextualDifcSlugs = new Set([
      "uae-dividends-capital-gains-tax-participation-exemption-guide-2026-2027",
      "uae-transfer-pricing-related-party-connected-persons-guide-2026-2027",
    ]);
    const contextualDifcCallout = contextualDifcSlugs.has(post.slug)
      ? `<aside style="margin-top:1.5rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #c5a059;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.1rem;font-weight:700;color:#070d19;margin:0 0 0.5rem 0;">DIFC Holding Company or 0% Free Zone Entity?</h2><p style="margin:0 0 0.75rem 0;color:#475569;">Protect your 0% QFZP status with DIFC economic substance reviews, 5% de minimis tracking, Transfer Pricing Local/Master File compliance, and mandatory IFRS audit readiness.</p><a href="/tax-planning-difc" style="color:#1b4332;font-weight:700;text-decoration:underline;">Explore DIFC Tax Planning &amp; 0% QFZP Services &rarr;</a></aside>`
      : "";

    const contextualFreeZoneSlugs = new Set([
      "uae-free-zone-0-percent-tax-qfzp-audit-de-minimis-2026",
      "uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties",
    ]);
    const contextualFreeZoneCallout = contextualFreeZoneSlugs.has(post.slug)
      ? `<aside style="margin-top:1.5rem;padding:1.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #1b4332;border-radius:14px;"><h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:1.1rem;font-weight:700;color:#070d19;margin:0 0 0.5rem 0;">Need Fixed-Fee Dubai Free Zone Accounting &amp; 0% QFZP Tax?</h2><p style="margin:0 0 0.75rem 0;color:#475569;">Unlimited-transaction monthly IFRS bookkeeping, 5% / AED 5M de minimis tracking, mandatory MD 84/2025 audit prep, and 2027 Peppol e-invoicing readiness across DMCC, IFZA, DIFC, Meydan, DTEC &amp; JAFZA from AED 4,000/yr (+ 5% VAT).</p><a href="/dubai-free-zone-accounting-corporate-tax" style="color:#1b4332;font-weight:700;text-decoration:underline;">Explore Dubai Free Zone Accounting &amp; 0% Corporate Tax &rarr;</a></aside>`
      : "";

    const { html: dedupedBodyHtml, showHeroFigure } = dedupeArticleHeroImage(
      post.contentHtml || "",
      post.image || null
    );

    const staticInnerHtml = buildStaticShellHtml({
      eyebrow: primaryCategory,
      h1: post.title,
      summary: post.excerpt || description,
      bodyHtml: `${dedupedBodyHtml}${contextualDifcCallout}${contextualFreeZoneCallout}${contextualSharjahCallout}`,
      postMeta: {
        publishedIso,
        publishedDate: formatReadableDate(post.published),
        category: primaryCategory,
        featuredImage: showHeroFigure ? post.image || null : null,
      },
      highlights: [
        { label: "Corporate Tax & Accounting in Sharjah & SHAMS", href: "/corporate-tax-sharjah-shams" },
        { label: "DIFC Accounting & Tax Advisory", href: "/tax-planning-difc" },
        { label: "5-Day Dividends Audit Dubai", href: "/dividends-audit" },
        { label: "Fixed-Fee UAE Accounting Packages", href: "/pricing" },
        { label: "Free UAE Corporate Tax Calculator 2027", href: "/uae-tax-planner" },
        { label: "UAE 5% VAT Calculator", href: "/uae-vat-calculator" },
      ],
    });

    const hydrationPost = {
      slug: post.slug,
      id: post.slug,
      title: post.title,
      publishedIso: post.published || publishedIso,
      publishedDate: formatReadableDate(post.published),
      updatedIso: post.updated || post.published || modifiedIso,
      updatedDate: formatReadableDate(post.updated || post.published),
      categories: Array.isArray(post.labels) ? post.labels : [],
      primaryCategory,
      summary: post.excerpt || description,
      ...(post.image ? { featuredImage: post.image } : {}),
      contentHtml: dedupedBodyHtml,
      contentFormat: "html",
      readTime: "6 min read",
      author: {
        name: "Glen Dias",
        role: "Managing Director & UAE Accounting & Tax Consultant",
        avatar:
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120",
      },
      keywords:
        Array.isArray(post.labels) && post.labels.length > 0
          ? post.labels
          : ["UAE Corporate Tax", "UAE VAT Compliance", "IFRS Bookkeeping", "DiasUAE"],
    };

    const hydrationScript = `\n    <script>window.__DIAS_BLOGGER_POSTS__=${serializeJsonLd([hydrationPost])};</script>`;

    const jsonLdScripts = [
      {
        id: "page-article-jsonld",
        data: {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "@id": `${canonicalUrl}#article`,
          mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
          headline: post.title,
          description,
          image: [ogImage],
          datePublished: publishedIso,
          dateModified: modifiedIso,
          author: {
            "@type": "Person",
            "@id": `${SITE_URL}/#glendias`,
            name: "Glen Dias",
            jobTitle: "Founder, DiasUAE (UAE Accounting & Tax Consultant)",
          },
          publisher: { "@id": `${SITE_URL}/#organization` },
          articleSection: primaryCategory,
        },
      },
      {
        id: "page-breadcrumb-jsonld",
        data: buildBreadcrumbJsonLd(
          [
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: routePath },
          ],
          `${canonicalUrl}#breadcrumb`
        ),
      },
    ];

    const doc = buildRouteDocument(
      template,
      {
        path: routePath,
        title,
        description,
        keywords: `${primaryCategory}, UAE Corporate Tax, 5% UAE VAT, IFRS Bookkeeping, DiasUAE`,
        robots: DEFAULT_ROBOTS,
        canonicalUrl,
        ogType: "article",
        ogImage,
        ogImageAlt: post.title,
        publishedTime: publishedIso,
        modifiedTime: modifiedIso,
        authorName: "Glen Dias",
        articleSection: primaryCategory,
        keepHomepageFaq: false,
        jsonLdScripts,
      },
      staticInnerHtml,
      hydrationScript
    );

    assertSingleH1InsideMain(doc, routePath);

    const outPath = path.join(DIST_DIR, "blog", post.slug, "index.html");
    const resolvedOut = path.resolve(outPath);
    if (!resolvedOut.startsWith(DIST_DIR + path.sep)) {
      throw new Error(`[Static SEO] Unsafe path for blog slug: ${post.slug}`);
    }
    fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
    fs.writeFileSync(resolvedOut, doc, "utf-8");
    generatedRoutes.push(routePath);
  }

  // 3. Remove colliding root-level .html stubs that conflict with cleanUrls directories
  for (const stub of ["blog.html", "tax-planning-difc.html"]) {
    const stubPath = path.join(DIST_DIR, stub);
    if (fs.existsSync(stubPath)) {
      fs.rmSync(stubPath, { force: true });
    }
  }

  // 4. Write unified sitemap.xml (dist + public) excluding /privacy-policy and redirected slugs
  const sitemapCount = writeSitemap(generatedRoutes, postByRoute);

  console.log(
    `\n[Static SEO] Pre-rendered ${generatedRoutes.length} static HTML routes (${STATIC_ROUTES.length} core/service pages + ${generatedRoutes.length - STATIC_ROUTES.length} blog posts), verified exactly one <h1> inside <main> on every route, and updated sitemap.xml (${sitemapCount} canonical URLs).\n`
  );
}

run().catch((err) => {
  console.error("\n[Static SEO] Fatal error:", err);
  process.exit(1);
});
