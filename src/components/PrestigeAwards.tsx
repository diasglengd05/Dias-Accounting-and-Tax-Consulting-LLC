import React from "react";
import { CLUTCH_PROFILE_URL } from "./ClutchBadges";

export const PRESTIGE_BADGE_SRC = "/awards/prestige-awards-2026-27-badge.jpg";
export const PRESTIGE_BADGE_ALT =
  "Middle East Prestige Awards 2026/27 Winner — New International Financial Consultancy of the Year";

export const PRESTIGE_BANNER_SRC = "/awards/prestige-awards-2026-27-banner.jpg";
export const PRESTIGE_BANNER_ALT =
  "Prestige Awards 2026/27 Winner — Dias Accounting and Tax Consulting LLC";

export const PRESTIGE_AWARD_LABEL =
  "Middle East Prestige Awards 2026/27 — New International Financial Consultancy of the Year";

export const PRESTIGE_BLOG_PATH =
  "/blog/diasuae-wins-middle-east-prestige-awards-2026-27-new-international-financial-consultancy-of-the-year";

const CLUTCH_PRIMARY_BADGE_SRC = "/clutch-international-tax-law-uae-2026.png";
const CLUTCH_PRIMARY_BADGE_ALT =
  "Top Clutch International Tax Law Firm United Arab Emirates 2026 — DiasUAE";

interface AwardTrustBarProps {
  /** Set true only when placed above the fold. Defaults to lazy loading. */
  eager?: boolean;
  onNavigate?: (path: string) => void;
  className?: string;
}

/**
 * Compact, flat trust bar for high-intent commercial pages showing
 * Prestige Awards 2026/27 Winner + Clutch 2026 badge thumbnails.
 */
export const AwardTrustBar: React.FC<AwardTrustBarProps> = ({
  eager = false,
  onNavigate,
  className = "",
}) => {
  const handlePrestigeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      !onNavigate ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    onNavigate(PRESTIGE_BLOG_PATH);
  };

  return (
    <div
      aria-label="Official Awards and UAE Licensing"
      className={`rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 ${className}`.trim()}
    >
      <div className="flex items-center gap-2.5 shrink-0">
        <a
          href={PRESTIGE_BLOG_PATH}
          onClick={handlePrestigeClick}
          aria-label={PRESTIGE_AWARD_LABEL}
          className="h-11 w-[58px] rounded-lg bg-[#FFFFFF] border border-[#C5A059] p-1 flex items-center justify-center shrink-0"
        >
          <img
            src={PRESTIGE_BADGE_SRC}
            alt={PRESTIGE_BADGE_ALT}
            width={1535}
            height={1159}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="w-full h-full object-contain"
          />
        </a>
        <a
          href={CLUTCH_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="3x Clutch 2026 UAE Leader — View verified DiasUAE profile on Clutch"
          className="h-11 w-11 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] p-1 flex items-center justify-center shrink-0"
        >
          <img
            src={CLUTCH_PRIMARY_BADGE_SRC}
            alt={CLUTCH_PRIMARY_BADGE_ALT}
            width={88}
            height={88}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="w-full h-full object-contain"
          />
        </a>
      </div>
      <p className="text-xs sm:text-[13px] font-semibold text-[#070D19] leading-snug text-center sm:text-left">
        Middle East Prestige Awards 2026/27 Winner · 3x Clutch 2026 UAE Leader · SHAMS Licence 2646813.01
      </p>
    </div>
  );
};

interface PrestigeBannerStripProps {
  onNavigate?: (path: string) => void;
  className?: string;
}

/**
 * Wide horizontal Prestige Awards 2026/27 Winner banner strip,
 * rendered flat and unaltered inside a clean white bordered frame.
 */
export const PrestigeBannerStrip: React.FC<PrestigeBannerStripProps> = ({
  onNavigate,
  className = "",
}) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      !onNavigate ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    onNavigate(PRESTIGE_BLOG_PATH);
  };

  return (
    <a
      href={PRESTIGE_BLOG_PATH}
      onClick={handleClick}
      aria-label={PRESTIGE_AWARD_LABEL}
      className={`block w-full rounded-xl bg-[#FFFFFF] border border-[#C5A059] p-2 sm:p-3 ${className}`.trim()}
    >
      <img
        src={PRESTIGE_BANNER_SRC}
        alt={PRESTIGE_BANNER_ALT}
        width={1248}
        height={289}
        loading="lazy"
        decoding="async"
        className="w-full h-auto object-contain block"
      />
    </a>
  );
};

interface PrestigeBadgeThumbnailProps {
  onNavigate?: (path: string) => void;
  className?: string;
}

/**
 * Flat unaltered Prestige Awards 2026/27 badge thumbnail for footers and recognition cards.
 */
export const PrestigeBadgeThumbnail: React.FC<PrestigeBadgeThumbnailProps> = ({
  onNavigate,
  className = "",
}) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      !onNavigate ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    onNavigate(PRESTIGE_BLOG_PATH);
  };

  return (
    <a
      href={PRESTIGE_BLOG_PATH}
      onClick={handleClick}
      aria-label={PRESTIGE_AWARD_LABEL}
      className={`h-[72px] w-[96px] sm:h-[76px] sm:w-[100px] rounded-lg bg-[#FFFFFF] border border-[#C5A059] p-1.5 flex items-center justify-center shrink-0 ${className}`.trim()}
    >
      <img
        src={PRESTIGE_BADGE_SRC}
        alt={PRESTIGE_BADGE_ALT}
        width={1535}
        height={1159}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-contain"
      />
    </a>
  );
};

export default AwardTrustBar;
