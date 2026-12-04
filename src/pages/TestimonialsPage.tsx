import React, { useEffect } from "react";
import {
  Award,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  PenLine,
  ShieldCheck,
  Star,
} from "lucide-react";
import PageNavigation from "../components/PageNavigation";
import PageFooter from "../components/PageFooter";
import PageMainTransition from "../components/PageMainTransition";
import SectionCTA from "../components/editorial/SectionCTA";
import {
  ANONYMIZED_CLIENT_ENGAGEMENTS,
  FEATURED_GOOGLE_REVIEW,
  GOOGLE_BUSINESS_URL,
  GOOGLE_RATING_STATS,
  GOOGLE_WRITE_REVIEW_URL,
} from "../data/staticData";
import {
  applyPageSEO,
  buildBreadcrumbSchema,
  removeJsonLd,
  upsertJsonLd,
} from "../lib/seo";
import {
  CLUTCH_AWARDS_2026,
  CLUTCH_PROFILE_URL,
  ClutchAwardBadge,
  ClutchRatingWidget,
} from "../components/ClutchBadges";
import OfficialRecognitionSection from "../components/OfficialRecognitionSection";

interface TestimonialsPageProps {
  onNavigate: (path: string) => void;
  onOpenAudit?: () => void;
  onOpenPrivacy?: () => void;
  onOpenGooglePreferred?: () => void;
}

export const TestimonialsPage: React.FC<TestimonialsPageProps> = ({
  onNavigate,
  onOpenAudit,
  onOpenPrivacy,
  onOpenGooglePreferred,
}) => {
  useEffect(() => {
    applyPageSEO({
      title: "Verified Client Reviews & 3x Clutch 2026 Awards | DiasUAE",
      description:
        "Read verified Google reviews (4.2★) and 3x Clutch 2026 UAE Leader recognitions for DiasUAE — UAE-Licensed accounting and tax consultants in Dubai & Sharjah.",
      canonicalPath: "/testimonials",
      keywords:
        "dias accounting reviews, diasuae google reviews, 3x clutch 2026 uae leader, UAE Accounting & Tax Consultant testimonials dubai sharjah",
    });
    upsertJsonLd(
      "page-breadcrumb-jsonld",
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Client Reviews", path: "/testimonials" },
      ])
    );
    window.scrollTo({ top: 0, behavior: "instant" });

    return () => {
      removeJsonLd("page-breadcrumb-jsonld");
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFFFF] font-sans text-[#0D1B2A] antialiased">
      <PageNavigation
        currentPath="/testimonials"
        onNavigate={onNavigate}
        onOpenAudit={onOpenAudit}
      />

      <PageMainTransition id="main-content">
        {/* 1. Executive Light Hero & Verifiable Credentials */}
        <section className="bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#FFFFFF] pt-10 pb-14 lg:pt-14 lg:pb-16 border-b border-[#E2E8F0]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#475569] mb-8"
            >
              <button
                type="button"
                onClick={() => onNavigate("/")}
                className="hover:text-[#0D1B2A] transition-colors cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[#0D1B2A] font-semibold">Client Reviews</span>
            </nav>

            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                <span>SHAMS-Licensed UAE Accounting & Tax Consultancy · SHAMS Licence 2646813.01</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>3x Clutch 2026 UAE Leader</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#0D1B2A] tracking-tight leading-[1.15]">
                Verified Client Reviews &amp; 2026 Industry Recognition
              </h1>

              <p className="text-base sm:text-lg text-[#475569] leading-[1.65] max-w-[60ch] mx-auto">
                Transparent, independently verifiable standing across our live Google Business Profile, 3x Clutch 2026 UAE Leader awards, and UAE-licensed UAE accounting and tax engagements.
              </p>
            </div>

            {/* Top Summary Cards: 2-Column Executive Trust Grid */}
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
              {/* Card 1 — Google Business Profile */}
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_8px_28px_-16px_rgba(13,27,42,0.08)]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                      <ShieldCheck className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
                      <span>Google Business Profile</span>
                    </span>
                    <span className="text-xs font-medium text-[#475569] tabular-nums">
                      Live Public Profile
                    </span>
                  </div>

                  <div className="flex items-end gap-4 pt-1">
                    <span className="font-display text-5xl sm:text-6xl font-extrabold text-[#0D1B2A] tracking-tight tabular-nums leading-none">
                      {GOOGLE_RATING_STATS.rating.toFixed(1)}
                    </span>
                    <div className="pb-1 space-y-1">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`${GOOGLE_RATING_STATS.rating.toFixed(1)} out of 5 stars on Google`}
                      >
                        {Array.from({ length: 4 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-5 h-5 fill-[#C5A059] text-[#C5A059]"
                            aria-hidden="true"
                          />
                        ))}
                        <Star
                          className="w-5 h-5 text-[#C5A059] fill-[#C5A059]/30"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="text-sm font-semibold text-[#0D1B2A] tabular-nums">
                        Based on {GOOGLE_RATING_STATS.reviewCount} Google Reviews
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#475569] leading-[1.65]">
                    Every review and our direct responses can be inspected publicly on the official Dias Accounting and Tax Consulting LLC Google Business Profile.
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <a
                    href={GOOGLE_BUSINESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm px-4 py-2.5 transition-colors shadow-xs whitespace-nowrap"
                  >
                    <span>View Live Reviews on Google</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <a
                    href={GOOGLE_WRITE_REVIEW_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F8FAFC] hover:bg-white border border-[#CBD5E1] hover:border-[#1B4332] text-[#0D1B2A] hover:text-[#1B4332] font-semibold text-sm px-4 py-2.5 transition-colors whitespace-nowrap"
                  >
                    <PenLine className="w-3.5 h-3.5 text-[#1B4332] shrink-0" aria-hidden="true" />
                    <span>Leave a Google Review</span>
                  </a>
                </div>
              </div>

              {/* Card 2 — 3x Clutch 2026 UAE Leader */}
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_8px_28px_-16px_rgba(13,27,42,0.08)]">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                      <Award className="w-4 h-4 text-[#C5A059] shrink-0" aria-hidden="true" />
                      <span>3x Clutch 2026 UAE Leader</span>
                    </span>
                    <ClutchRatingWidget />
                  </div>

                  <ClutchAwardBadge size="sm" />

                  <ul className="space-y-2 text-sm text-[#0D1B2A] pt-1">
                    {CLUTCH_AWARDS_2026.map((award) => (
                      <li key={award.id} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="font-medium leading-snug">{award.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0]">
                  <a
                    href={CLUTCH_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0D1B2A] hover:text-[#1B4332] font-semibold text-sm px-5 py-2.5 transition-colors"
                  >
                    <Award className="w-4 h-4 text-[#856422] shrink-0" aria-hidden="true" />
                    <span>Verify Profile &amp; Awards on Clutch</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#1B4332] shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Featured Live Google Review (Verbatim Third-Party Review) */}
        <section
          aria-labelledby="featured-live-google-review-heading"
          className="bg-[#FFFFFF] py-14 lg:py-16 border-b border-[#E2E8F0]"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="text-center space-y-2">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                Featured Live Google Review
              </span>
              <h2
                id="featured-live-google-review-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight"
              >
                Verified Third-Party Client Feedback
              </h2>
            </div>

            <article className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-7 sm:p-9 shadow-[0_8px_28px_-16px_rgba(13,27,42,0.06)] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label="5.0 out of 5 stars"
                  >
                    {Array.from({ length: FEATURED_GOOGLE_REVIEW.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-[#C5A059] text-[#C5A059]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-[#0D1B2A] tabular-nums">
                    5.0 ★
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#1B4332]">
                  {FEATURED_GOOGLE_REVIEW.verifiedLabel}
                </span>
              </div>

              <blockquote className="text-base sm:text-lg text-[#0D1B2A] leading-[1.7] font-medium">
                &ldquo;{FEATURED_GOOGLE_REVIEW.quote}&rdquo;
              </blockquote>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0D1B2A]">
                    {FEATURED_GOOGLE_REVIEW.reviewerName}
                  </p>
                  <p className="text-xs text-[#475569] mt-0.5">
                    5.0 ★ · {FEATURED_GOOGLE_REVIEW.verifiedLabel}
                  </p>
                </div>
                <a
                  href={GOOGLE_BUSINESS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:text-[#143326] transition-colors"
                >
                  <span>Verify on Google</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </article>

            <p className="text-center text-sm text-[#475569]">
              See all {GOOGLE_RATING_STATS.reviewCount} live reviews and our transparent responses directly on our{" "}
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#1B4332] hover:text-[#143326] underline underline-offset-4 transition-colors"
              >
                Google Business Profile
              </a>
              .
            </p>
          </div>
        </section>

        {/* 3. Anonymized UAE Client Engagement Snapshots (No fake names, no star ratings) */}
        <section
          aria-labelledby="anonymized-engagements-heading"
          className="bg-[#F8FAFC] py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                <Briefcase className="w-3.5 h-3.5 text-[#C5A059] shrink-0" aria-hidden="true" />
                <span>Representative Advisory Work</span>
              </span>
              <h2
                id="anonymized-engagements-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0D1B2A] tracking-tight"
              >
                Anonymized UAE Client Engagement Snapshots
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-[1.65]">
                In keeping with strict FTA confidentiality standards, below are anonymized summaries of core compliance and advisory outcomes delivered for UAE Mainland and Free Zone entities.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {ANONYMIZED_CLIENT_ENGAGEMENTS.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] p-7 flex flex-col justify-between gap-5 shadow-[0_6px_24px_-16px_rgba(13,27,42,0.06)]"
                >
                  <div className="space-y-3">
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
                      {item.category}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0D1B2A] leading-snug tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-[1.65]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E2E8F0] flex items-center gap-2 text-xs font-medium text-[#1B4332]">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.jurisdiction}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Official 2026 Recognition (3x Clutch UAE Leader Awards) */}
        <OfficialRecognitionSection id="testimonials-official-2026-recognition" />

        {/* 5. Understated Closing CTA Strip */}
        <SectionCTA
          variant="strip"
          title="Ready for transparent, UAE-licensed UAE compliance?"
          description="Schedule a confidential 15-minute consultation with Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant) to review your accounting, 5% VAT, or 9% Corporate Tax requirements."
          ctaLabel="Book Free Consultation"
          onCtaClick={() => onNavigate("/contact")}
        />
      </PageMainTransition>

      <PageFooter
        onNavigate={onNavigate}
        onOpenPrivacy={onOpenPrivacy}
        onOpenGooglePreferred={onOpenGooglePreferred}
      />
    </div>
  );
};

export default TestimonialsPage;
