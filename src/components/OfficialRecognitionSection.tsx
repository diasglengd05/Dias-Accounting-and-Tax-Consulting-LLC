import React from "react";
import { Award, ArrowUpRight, ShieldCheck } from "lucide-react";
import { CLUTCH_AWARDS_2026, CLUTCH_PROFILE_URL } from "./ClutchBadges";
import {
  PRESTIGE_AWARD_LABEL,
  PRESTIGE_BADGE_ALT,
  PRESTIGE_BADGE_SRC,
  PRESTIGE_BLOG_PATH,
} from "./PrestigeAwards";

interface OfficialRecognitionSectionProps {
  id?: string;
}

export const OfficialRecognitionSection: React.FC<
  OfficialRecognitionSectionProps
> = ({ id = "official-2026-recognition" }) => {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="bg-[#FFFFFF] text-[#070D19] border-y border-[#E2E8F0] py-14 lg:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Clean Minimal Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#856422]">
              <Award className="w-4 h-4 text-[#C5A059] shrink-0" aria-hidden="true" />
              <span>Prestige Awards 2026/27 Winner · 3x Clutch 2026 UAE Leader</span>
            </div>
            <h2
              id={`${id}-heading`}
              className="font-display text-2xl sm:text-3xl font-bold text-[#070D19] tracking-tight leading-tight"
            >
              Awards &amp; Recognition
            </h2>
          </div>

          <a
            href={CLUTCH_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start sm:self-end rounded-xl bg-[#FFFFFF] hover:bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#1B4332]/50 px-4 py-2 text-xs sm:text-sm font-semibold text-[#070D19] hover:text-[#1B4332] transition-colors"
          >
            <ShieldCheck
              className="w-4 h-4 text-[#1B4332] shrink-0"
              aria-hidden="true"
            />
            <span>Verify on Clutch</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-[#1B4332] shrink-0"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Balanced Centered 4-Card Grid: Prestige Awards 2026/27 + 3 Clutch 2026 Hexagonal Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch justify-items-center">
          <a
            href={PRESTIGE_BLOG_PATH}
            aria-label={PRESTIGE_AWARD_LABEL}
            className="w-full h-full rounded-2xl bg-[#FFFFFF] border border-[#C5A059] hover:border-[#1B4332] transition-colors p-6 flex flex-col items-center text-center gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
          >
            <div className="h-[96px] w-[128px] shrink-0 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-1.5 flex items-center justify-center">
              <img
                src={PRESTIGE_BADGE_SRC}
                alt={PRESTIGE_BADGE_ALT}
                width={1535}
                height={1159}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-2.5">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
                  2026/27 Winner
                </p>
                <h3 className="font-display text-base font-bold text-[#070D19] leading-snug tracking-tight">
                  {PRESTIGE_AWARD_LABEL}
                </h3>
              </div>
              <span className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#1B4332] pt-2">
                <span>Read award announcement</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#1B4332]" aria-hidden="true" />
              </span>
            </div>
          </a>

          {CLUTCH_AWARDS_2026.map((award) => (
            <a
              key={award.id}
              href={CLUTCH_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={award.ariaLabel}
              className="w-full h-full rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#C5A059] transition-colors p-6 flex flex-col items-center text-center gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
            >
              {/* Official Equal-Height Hexagonal Badge PNG */}
              <div className="h-[96px] w-[96px] shrink-0 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-2 flex items-center justify-center">
                <img
                  src={award.imageSrc}
                  alt={award.imageAlt}
                  width={88}
                  height={88}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Clean, Uncluttered Award Details */}
              <div className="flex-1 flex flex-col justify-between space-y-2.5">
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
                    {award.shortLabel}
                  </p>
                  <h3 className="font-display text-base font-bold text-[#070D19] leading-snug tracking-tight">
                    {award.title}
                  </h3>
                </div>
                <span className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#475569] pt-2">
                  <span>View verified Clutch profile</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#1B4332]" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OfficialRecognitionSection;
