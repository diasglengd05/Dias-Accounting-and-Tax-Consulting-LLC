import React, { useEffect } from "react";
import { Award, ArrowUpRight } from "lucide-react";

declare global {
  interface Window {
    CLUTCHCO?: {
      Init?: () => void;
    };
  }
}

export const CLUTCH_PROFILE_URL =
  "https://clutch.co/profile/dias-accounting-tax-consulting";

export interface ClutchAwardItem {
  id: string;
  title: string;
  shortLabel: string;
  imageSrc: string;
  imageAlt: string;
  ariaLabel: string;
}

export const CLUTCH_AWARDS_2026: ClutchAwardItem[] = [
  {
    id: "clutch-international-tax-law-uae-2026",
    title: "Top International Tax Law Firm — United Arab Emirates 2026 (Clutch)",
    shortLabel: "Top International Tax Law Firm · UAE 2026",
    imageSrc: "/clutch-international-tax-law-uae-2026.png",
    imageAlt:
      "Top Clutch International Tax Law Firm United Arab Emirates 2026 — DiasUAE",
    ariaLabel:
      "Top Clutch International Tax Law Firm United Arab Emirates 2026 — View verified DiasUAE profile on Clutch",
  },
  {
    id: "clutch-risk-advisory-2026",
    title:
      "Top Financial Risk Advisory Consultants Company — United Arab Emirates 2026 (Clutch)",
    shortLabel: "Top Financial Risk Advisory Consultants · UAE 2026",
    imageSrc: "/awards/clutch-risk-advisory-2026.png",
    imageAlt:
      "Clutch Top Financial Risk Advisory Consultants Company — United Arab Emirates (2026)",
    ariaLabel:
      "Clutch Top Financial Risk Advisory Consultants — UAE 2026 (Opens Clutch profile)",
  },
  {
    id: "clutch-financial-forecast-2026",
    title:
      "Top Financial Forecast Consultants Company — United Arab Emirates 2026 (Clutch)",
    shortLabel: "Top Financial Forecast Consultants · UAE 2026",
    imageSrc: "/awards/clutch-financial-forecast-2026.png",
    imageAlt:
      "Clutch Top Financial Forecast Consultants Company — United Arab Emirates (2026)",
    ariaLabel:
      "Clutch Top Financial Forecast Consultants — UAE 2026 (Opens Clutch profile)",
  },
];

export const CLUTCH_AWARD_CAPTION =
  "3x Clutch 2026 UAE Leader — Recognized as a Top International Tax Law Firm, Top Financial Risk Advisory Consultants Company, and Top Financial Forecast Consultants Company in the United Arab Emirates (2026).";

export const ClutchRatingWidget: React.FC = () => {
  useEffect(() => {
    try {
      window.CLUTCHCO?.Init?.();
    } catch {
      // Ignore third-party widget initialization errors
    }
  }, []);

  return (
    <a
      href={CLUTCH_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="3x Clutch 2026 UAE Leader — View verified Dias Accounting profile on Clutch"
      className="group inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] hover:bg-[#FFFFFF] border border-[#C5A059]/60 hover:border-[#C5A059] px-3 py-1 text-xs font-semibold text-[#0D1B2A] transition-all shadow-xs"
    >
      <Award
        className="w-3.5 h-3.5 text-[#856422] shrink-0"
        aria-hidden="true"
      />
      <span>3x Clutch 2026 UAE Leader</span>
      <ArrowUpRight
        className="w-3.5 h-3.5 text-[#856422] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
        aria-hidden="true"
      />
    </a>
  );
};

interface ClutchAwardBadgeProps {
  /** Set true only inside above-the-fold hero sections; defaults to lazy loading. */
  eager?: boolean;
  /** Controls equal hexagonal badge dimensions across desktop and mobile. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const BADGE_SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-[72px] w-[72px] sm:h-[76px] sm:w-[76px]",
  md: "h-[72px] w-[72px] sm:h-[82px] sm:w-[82px]",
  lg: "h-[76px] w-[76px] sm:h-[88px] sm:w-[88px]",
};

export const ClutchAwardBadge: React.FC<ClutchAwardBadgeProps> = ({
  eager = false,
  size = "md",
  className = "",
}) => {
  const sizeClass = BADGE_SIZE_CLASSES[size];

  return (
    <div
      className={`flex flex-wrap items-center gap-3 sm:gap-3.5 shrink-0 ${className}`.trim()}
    >
      {CLUTCH_AWARDS_2026.map((award) => (
        <a
          key={award.id}
          href={CLUTCH_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={award.ariaLabel}
          className={`${sizeClass} rounded-xl bg-white border border-[#c5a059]/45 hover:border-[#c5a059] hover:-translate-y-0.5 p-1.5 flex items-center justify-center shadow-xs transition-all shrink-0`}
        >
          <img
            src={award.imageSrc}
            alt={award.imageAlt}
            width={88}
            height={88}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="w-full h-full object-contain"
          />
        </a>
      ))}
    </div>
  );
};

export default ClutchAwardBadge;
