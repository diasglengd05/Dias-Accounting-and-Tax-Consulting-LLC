#!/usr/bin/env node
/**
 * Builds crisp, high-converting 1200x630 OpenGraph social preview cards
 * using native ImageMagick drawing & FreeType typography (no SVG delegate required).
 * Optimized for Twitter/X, LinkedIn, and WhatsApp (< 250 KB each).
 */

import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const OG_DIR = path.join(PUBLIC_DIR, "og");
const LOGO_PATH = path.join(PUBLIC_DIR, "logo.png");
const TMP_DIR = "/tmp/dias-og-build";

fs.mkdirSync(OG_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

const CARDS = [
  {
    id: "home",
    bg: "src/assets/images/og_bg_dubai_hq_1797331405694.jpg",
    outJpg: path.join(PUBLIC_DIR, "og-image.jpg"),
    alsoPng: path.join(PUBLIC_DIR, "og-image.png"),
    eyebrow: "SHAMS-LICENSED UAE TAX CONSULTANCY  ·  LICENCE 2646813.01",
    headlineLines: ["Fixed-Fee UAE Accounting", "& Corporate Tax Advisory"],
    subline: "IFRS bookkeeping with unlimited transactions from AED 4,000/yr (+5% VAT).",
    pill: "3x CLUTCH 2026 UAE LEADER",
    footerRight: "diasuae.ae  |  +971 52 922 6958",
  },
  {
    id: "pricing",
    bg: "src/assets/images/og_bg_pricing_1797331421368.jpg",
    outJpg: path.join(OG_DIR, "pricing.jpg"),
    eyebrow: "TRANSPARENT 2026-2027 ANNUAL RETAINERS",
    headlineLines: ["UAE Accounting Packages", "From AED 4,000 / Year"],
    subline: "Starter AED 4k  ·  Growth AED 6k  ·  Enterprise & CFO AED 10k (+5% VAT).",
    pill: "UNLIMITED TRANSACTIONS  ·  ZERO SURPRISE FEES",
    footerRight: "diasuae.ae/pricing",
  },
  {
    id: "difc-tax",
    bg: "src/assets/images/og_bg_difc_1797331407159.jpg",
    outJpg: path.join(OG_DIR, "difc-tax.jpg"),
    eyebrow: "DIFC & DTEC CORPORATE TAX SPECIALISTS",
    headlineLines: ["DIFC Tax Planning &", "0% QFZP Compliance"],
    subline: "Economic substance, 5% de minimis checks & mandatory IFRS audit readiness.",
    pill: "0% QUALIFYING FREE ZONE TAX PROTECTION",
    footerRight: "diasuae.ae/tax-planning-difc",
  },
  {
    id: "sharjah-shams",
    bg: "src/assets/images/og_bg_sharjah_1797331413531.jpg",
    outJpg: path.join(OG_DIR, "sharjah-shams.jpg"),
    eyebrow: "SHARJAH MEDIA CITY HQ  ·  LICENCE 2646813.01",
    headlineLines: ["Corporate Tax & Accounting", "in Sharjah & SHAMS"],
    subline: "Fixed-fee IFRS books, 9% CT & 5% VAT for SHAMS, SAIF, Hamriyah & Mainland.",
    pill: "SHAMS  ·  SAIF ZONE  ·  HAMRIYAH  ·  SRTIP",
    footerRight: "diasuae.ae/corporate-tax-sharjah-shams",
  },
  {
    id: "dividends-audit",
    bg: "src/assets/images/og_bg_dividends_1797331410518.jpg",
    outJpg: path.join(OG_DIR, "dividends-audit.jpg"),
    eyebrow: "STATUTORY DISTRIBUTABLE PROFIT CERTIFICATION",
    headlineLines: ["Dividends Audit Dubai", "5-Day Fast-Track Turnaround"],
    subline: "Interim & final statutory IFRS dividend reports for Mainland, DIFC & Free Zones.",
    pill: "UAE FEDERAL DECREE-LAW NO. 32 COMPLIANT",
    footerRight: "diasuae.ae/dividends-audit",
  },
  {
    id: "tax-calculator",
    bg: "src/assets/images/og_bg_calculator_1797331412750.jpg",
    outJpg: path.join(OG_DIR, "tax-calculator.jpg"),
    eyebrow: "FREE 2026-2027 FTA COMPLIANCE TOOLS",
    headlineLines: ["UAE Corporate Tax &", "5% VAT Calculator"],
    subline: "Compare 9% CT above AED 375k, 0% Small Business Relief (AED 3M) & 0% QFZP.",
    pill: "INSTANT AED ESTIMATE  ·  NO SIGN-UP REQUIRED",
    footerRight: "diasuae.ae/uae-tax-planner",
  },
];

// Build reusable left-to-right executive dark scrim once (1200x630 RGBA)
const leftScrim = path.join(TMP_DIR, "left-scrim.png");
execFileSync("convert", [
  "-size",
  "630x1200",
  "gradient:rgba(7,13,25,0.95)-rgba(7,13,25,0.12)",
  "-rotate",
  "-90",
  leftScrim,
]);

// Build subtle bottom scrim for crisp footer readability
const bottomScrim = path.join(TMP_DIR, "bottom-scrim.png");
execFileSync("convert", [
  "-size",
  "1200x160",
  "gradient:rgba(7,13,25,0.0)-rgba(7,13,25,0.88)",
  bottomScrim,
]);

// Resize official DiasUAE logo crisply once
const resizedLogo = path.join(TMP_DIR, "logo-50.png");
execFileSync("convert", [LOGO_PATH, "-resize", "50x50", resizedLogo]);

for (const card of CARDS) {
  const bgAbs = path.join(ROOT, card.bg);
  if (!fs.existsSync(bgAbs)) {
    throw new Error(`Missing background image: ${bgAbs}`);
  }

  const baseCrop = path.join(TMP_DIR, `${card.id}-base.png`);
  const composedPng = path.join(TMP_DIR, `${card.id}-composed.png`);

  // 1. Scale & crop background to exact 1200x630
  execFileSync("convert", [
    bgAbs,
    "-resize",
    "1200x630^",
    "-gravity",
    "East",
    "-extent",
    "1200x630",
    baseCrop,
  ]);

  const headlineYStart = 236;
  const lineGap = 68;
  const sublineY = headlineYStart + card.headlineLines.length * lineGap + 18;
  const pillY = sublineY + 42;
  const pillW = Math.min(720, Math.max(360, Math.round(card.pill.length * 10.8 + 68)));

  // 2. Composite scrims, luxury border, official logo tile, authority badge, and crisp typography
  const args = [
    baseCrop,
    leftScrim,
    "-composite",
    bottomScrim,
    "-gravity",
    "South",
    "-composite",
    "-gravity",
    "NorthWest",
    // Outer luxury gold hairline border
    "-fill",
    "none",
    "-stroke",
    "rgba(197,160,89,0.42)",
    "-strokewidth",
    "1.5",
    "-draw",
    "roundrectangle 24,24 1176,606 18,18",
    // Logo tile container
    "-fill",
    "rgba(255,255,255,0.96)",
    "-stroke",
    "#C5A059",
    "-strokewidth",
    "2",
    "-draw",
    "roundrectangle 68,58 130,120 14,14",
    // Gold accent rule aligned optically with eyebrow text
    "-stroke",
    "none",
    "-fill",
    "#C5A059",
    "-draw",
    "roundrectangle 72,167 134,171 2,2",
    // Authority callout badge
    "-fill",
    "rgba(27,67,50,0.92)",
    "-stroke",
    "#C5A059",
    "-strokewidth",
    "1.5",
    "-draw",
    `roundrectangle 72,${pillY} ${72 + pillW},${pillY + 46} 8,8`,
    "-stroke",
    "none",
    "-fill",
    "#C5A059",
    "-draw",
    `circle 96,${pillY + 23} 101,${pillY + 23}`,
    // Footer horizontal divider
    "-stroke",
    "rgba(255,255,255,0.22)",
    "-strokewidth",
    "1",
    "-draw",
    "line 72,534 1128,534",
    "-stroke",
    "none",
    // Brand wordmark (vertically centered beside logo tile)
    "-font",
    "Liberation-Sans-Bold",
    "-pointsize",
    "26",
    "-fill",
    "#FFFFFF",
    "-annotate",
    "+148+66",
    "DIASUAE",
    "-font",
    "Liberation-Sans",
    "-pointsize",
    "14",
    "-fill",
    "#E5C687",
    "-annotate",
    "+148+98",
    "DIAS ACCOUNTING & TAX CONSULTING LLC",
    // Eyebrow text (aligned with gold dash)
    "-font",
    "Liberation-Sans-Bold",
    "-pointsize",
    "15",
    "-fill",
    "#E5C687",
    "-annotate",
    "+148+160",
    card.eyebrow,
  ];

  // Headline lines
  card.headlineLines.forEach((line, idx) => {
    args.push(
      "-font",
      "Liberation-Sans-Bold",
      "-pointsize",
      "54",
      "-fill",
      "#FFFFFF",
      "-annotate",
      `+72+${headlineYStart + idx * lineGap}`,
      line
    );
  });

  // Subline & pill text & footer
  args.push(
    "-font",
    "Liberation-Sans",
    "-pointsize",
    "21",
    "-fill",
    "#E2E8F0",
    "-annotate",
    `+72+${sublineY}`,
    card.subline,
    "-font",
    "Liberation-Sans-Bold",
    "-pointsize",
    "16",
    "-fill",
    "#FFFFFF",
    "-annotate",
    `+114+${pillY + 14}`,
    card.pill,
    // Footer left
    "-font",
    "Liberation-Sans-Bold",
    "-pointsize",
    "16",
    "-fill",
    "#E5C687",
    "-annotate",
    "+72+558",
    "FTA-Aligned IFRS Advisory  ·  Dubai, DIFC & Sharjah",
    // Footer right
    "-gravity",
    "NorthEast",
    "-font",
    "Liberation-Sans-Bold",
    "-pointsize",
    "17",
    "-fill",
    "#FFFFFF",
    "-annotate",
    "+72+558",
    card.footerRight,
    // Composite official DiasUAE logo inside the rounded white tile
    "-gravity",
    "NorthWest",
    resizedLogo,
    "-geometry",
    "+74+64",
    "-composite",
    composedPng
  );

  execFileSync("convert", args);

  // 3. Export progressive JPEG (< 200 KB — fast on Twitter, LinkedIn & WhatsApp)
  execFileSync("convert", [
    composedPng,
    "-strip",
    "-interlace",
    "Plane",
    "-sampling-factor",
    "4:2:0",
    "-quality",
    "86",
    card.outJpg,
  ]);

  const jpgSizeKb = (fs.statSync(card.outJpg).size / 1024).toFixed(1);
  console.log(`[OG Build] ${path.relative(ROOT, card.outJpg)} -> 1200x630 (${jpgSizeKb} KB)`);

  if (card.alsoPng) {
    // Compact 8-bit palette PNG (< 250 KB) for any legacy /og-image.png reference
    execFileSync("convert", [
      composedPng,
      "-strip",
      "-dither",
      "None",
      "-colors",
      "128",
      "-depth",
      "8",
      `PNG8:${card.alsoPng}`,
    ]);
    const pngSizeKb = (fs.statSync(card.alsoPng).size / 1024).toFixed(1);
    console.log(`[OG Build] ${path.relative(ROOT, card.alsoPng)} -> 1200x630 (${pngSizeKb} KB)`);
  }
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
console.log("[OG Build] All 6 OpenGraph social cards generated cleanly.");
