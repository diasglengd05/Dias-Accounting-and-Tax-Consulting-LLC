import React, { useState, useEffect, useRef, useTransition, Suspense } from "react";
import {
  Calculator,
  TrendingUp,
  Percent,
  Building2,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  FileSpreadsheet,
  ShieldCheck,
  FileCheck,
  Clock,
  Star,
  ChevronDown,
  MessageCircle,
} from "lucide-react";

// Imports from our modular files
import { Service, BlogPost } from "./types";
import type { BloggerPost } from "./utils/bloggerFeed";
import type { BloggerPostPreview } from "./utils/bloggerPreviews";
import { normalizeSlugParam } from "./utils/slugUtils";
import {
  ANONYMIZED_CLIENT_ENGAGEMENTS,
  faqsData,
  FEATURED_GOOGLE_REVIEW,
  GOOGLE_BUSINESS_URL,
  GOOGLE_RATING_STATS,
} from "./data/staticData";
import PageNavigation from "./components/PageNavigation";
import PageFooter from "./components/PageFooter";
import useDynamicSEO from "./hooks/useDynamicSEO";
import { LanguageProvider, useLanguage } from "./i18n/LanguageContext";
import LazyMount from "./components/LazyMount";
import { ClutchAwardBadge, ClutchRatingWidget } from "./components/ClutchBadges";
import {
  PRESTIGE_AWARD_LABEL,
  PRESTIGE_BADGE_ALT,
  PRESTIGE_BADGE_SRC,
  PRESTIGE_BLOG_PATH,
} from "./components/PrestigeAwards";
import OfficialRecognitionSection from "./components/OfficialRecognitionSection";
import TaxAgentReviewStrip from "./components/TaxAgentReviewStrip";
import PageMainTransition, { RouteTransitionProvider } from "./components/PageMainTransition";
import PricingSection from "./components/PricingSection";
import OutsourcedVsInHouseTable from "./components/OutsourcedVsInHouseTable";
import SameDayQuoteBox from "./components/SameDayQuoteBox";
import MonthlyPackageConversionStrip from "./components/MonthlyPackageConversionStrip";
import { CLIENT_LAZY_PAGES, type RoutePageRegistry } from "./routes/lazyRoutePages";
import { lazyWithRetry } from "./utils/lazyWithRetry";

// Lazy-loaded below-the-fold & modal components for minimal initial mobile JS bundle
const GoogleOfficeMap = lazyWithRetry(() => import("./components/GoogleOfficeMap"));
const GooglePreferredSourceModal = lazyWithRetry(() => import("./components/GooglePreferredSourceModal"));
const BlogModal = lazyWithRetry(() => import("./components/BlogModal"));
const ServiceModal = lazyWithRetry(() => import("./components/ServiceModal"));
const Scheduler = lazyWithRetry(() => import("./components/Scheduler"));
const PrivacyPolicyModal = lazyWithRetry(() => import("./components/PrivacyPolicyModal"));
const TaxHealthCheckModal = lazyWithRetry(() => import("./components/TaxHealthCheckModal"));
const LeadMagnetDownloadModal = lazyWithRetry(() => import("./components/LeadMagnetDownloadModal"));
const TaxAiAdvisorModal = lazyWithRetry<React.ComponentType<any>>(() => import("./components/TaxAiAdvisorModal"));
const SeoEngineDashboardModal = lazyWithRetry(() => import("./components/SeoEngineDashboardModal"));
const MobileConversionBar = lazyWithRetry(() => import("./components/MobileConversionBar"));
const CookieConsentBanner = lazyWithRetry(() => import("./components/CookieConsentBanner"));
const HomepageInsightsSection = lazyWithRetry(() => import("./components/HomepageInsightsSection"));
const ScopeInstantQuoteBuilder = lazyWithRetry(() => import("./components/ScopeInstantQuoteBuilder"));

const normalizeAppPath = (rawPath: string): string => {
  const pathOnly = (rawPath || "/").split("?")[0];
  const lower = pathOnly.toLowerCase().replace(/\/+$/, "") || "/";
  if (lower === "/home" || lower === "/home.html" || lower === "/index.html") {
    return "/";
  }
  if (lower === "/blogs") {
    return "/blog";
  }
  if (
    lower === "/blog/draft-top-tax-mistakes-uae-companies-make" ||
    lower === "/blogs/draft-top-tax-mistakes-uae-companies-make"
  ) {
    return "/blog/top-tax-mistakes-uae-companies-make";
  }
  if (
    lower === "/blog/draft-free-zone-qualifying-income" ||
    lower === "/blogs/draft-free-zone-qualifying-income"
  ) {
    return "/blog/free-zone-qualifying-income";
  }
  if (
    lower === "/blog/draft-claim-small-business-relief" ||
    lower === "/blogs/draft-claim-small-business-relief"
  ) {
    return "/blog/claim-small-business-relief";
  }
  if (
    lower === "/blog/draft-vat-registration-checklist" ||
    lower === "/blogs/draft-vat-registration-checklist"
  ) {
    return "/blog/vat-compliance-checklist";
  }
  if (
    lower === "/blog/draft-backlog-bookkeeping-penalty-shield" ||
    lower === "/blogs/draft-backlog-bookkeeping-penalty-shield"
  ) {
    return "/services/backlog-accounting";
  }
  if (/^\/blogs?\/draft-.+$/.test(lower)) {
    return "/blog";
  }
  if (
    lower === "/blog/uae-tax-residency-certificate-trc-fees-emaratax-guide-2026" ||
    lower === "/blogs/uae-tax-residency-certificate-trc-fees-emaratax-guide-2026"
  ) {
    return "/blog/uae-tax-residency-certificate-trc-corporate-individual-guide-2026-2027";
  }
  if (
    lower === "/blog/uae-wps-payroll-gratuity-dews-savings-scheme-ifrs-2026" ||
    lower === "/blogs/uae-wps-payroll-gratuity-dews-savings-scheme-ifrs-2026"
  ) {
    return "/blog/uae-wps-payroll-gratuity-dews-savings-scheme-ifrs-2026-2027";
  }
  if (
    lower === "/blog/uae-corporate-tax-deregistration-liquidation-penalties-2026" ||
    lower === "/blogs/uae-corporate-tax-deregistration-liquidation-penalties-2026"
  ) {
    return "/blog/uae-corporate-tax-deregistration-guide-deadline-liquidation-penalties-2026-2027";
  }
  if (
    lower === "/blog/uae-connected-person-transfer-pricing-rules-director-salary-2026" ||
    lower === "/blogs/uae-connected-person-transfer-pricing-rules-director-salary-2026"
  ) {
    return "/blog/uae-transfer-pricing-related-party-connected-persons-guide-2026-2027";
  }
  if (
    lower === "/blog/uae-e-invoicing-mandate-peppol-asp-erp-readiness-2026" ||
    lower === "/blogs/uae-e-invoicing-mandate-peppol-asp-erp-readiness-2026"
  ) {
    return "/blog/uae-tax-2027-guide-new-laws-deadlines-e-invoicing-fta-penalties";
  }
  if (
    lower === "/blog/uae-mandatory-e-invoicing-2027-deadlines-asp-penalties-guide" ||
    lower === "/blogs/uae-mandatory-e-invoicing-2027-deadlines-asp-penalties-guide"
  ) {
    return "/blog/uae-mandatory-e-invoicing-2027-guide-peppol-asp-deadlines-cabinet-decision-173-penalties";
  }
  if (
    lower === "/blog/ifc-dtec-dividend-audit-rules-0-corporate-tax-compliance-guide-2026" ||
    lower === "/blogs/ifc-dtec-dividend-audit-rules-0-corporate-tax-compliance-guide-2026"
  ) {
    return "/dividends-audit";
  }
  if (lower.startsWith("/blogs/") || lower.startsWith("/blog/")) {
    const cleanSlug = normalizeSlugParam(pathOnly);
    return cleanSlug ? `/blog/${cleanSlug}` : "/blog";
  }
  if (
    lower === "/corporate-tax-calculator" ||
    lower === "/tax-savings" ||
    lower === "/tax-savings-assessment"
  ) {
    return "/uae-tax-planner";
  }
  return pathOnly || "/";
};

const HOMEPAGE_SERVICES = [
  {
    id: "corporate-tax-advisory",
    title: "Corporate Tax Advisory",
    desc: "EmaraTax registration, 0% Small Business Relief elections up to AED 3M, and annual 9% returns.",
    link: "/services/corporate-tax-advisory",
    icon: TrendingUp,
  },
  {
    id: "vat-compliance",
    title: "VAT Compliance",
    desc: "5% TRN registration, quarterly Form 201 filings, input VAT recovery, and FTA audit support.",
    link: "/services/vat-compliance",
    icon: Percent,
  },
  {
    id: "accounting-bookkeeping",
    title: "IFRS Bookkeeping",
    desc: "Dedicated monthly double-entry bookkeeping, bank reconciliations, and clean management reports.",
    link: "/services/accounting-bookkeeping",
    icon: Calculator,
  },
  {
    id: "tax-planning-difc",
    title: "DIFC & QFZP Tax",
    desc: "Common-law IFRS statements, 0% Free Zone substance verification, and de minimis testing.",
    link: "/tax-planning-difc",
    icon: ShieldCheck,
  },
  {
    id: "dividends-audit",
    title: "Dividend & Statutory Audits",
    desc: "Interim and final dividend solvency audits plus external auditor coordination for renewals.",
    link: "/dividends-audit",
    icon: FileCheck,
  },
  {
    id: "company-setup",
    title: "UAE Company Setup",
    desc: "Turnkey SHAMS, IFZA, DMCC, and Dubai Mainland licensing with Day-1 EmaraTax registration.",
    link: "/company-setup",
    icon: Building2,
  },
];

const SOFTWARE_ECOSYSTEM = [
  "Zoho Books",
  "Xero",
  "QuickBooks",
  "Wafeq",
  "EmaraTax (FTA)",
  "SHAMS",
  "DIFC",
  "Dubai DET",
];

function MainApp({
  initialPath,
  initialBloggerPosts,
  initialBloggerPreviews,
  routePages,
}: {
  initialPath?: string;
  initialBloggerPosts?: BloggerPost[];
  initialBloggerPreviews?: BloggerPostPreview[];
  routePages?: RoutePageRegistry;
}) {
  const Pages = routePages ?? CLIENT_LAZY_PAGES;
  const { language } = useLanguage();
  const isAr = language === "ar";

  // Navigation state
  const [activeSection, setActiveSection] = useState("home");

  // Dedicated SEO Landing Pages Path State & Seamless View Transitions
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (initialPath) {
      return normalizeAppPath(initialPath);
    }
    if (typeof window !== "undefined") {
      return normalizeAppPath(window.location.pathname);
    }
    return "/";
  });
  const [hasNavigated, setHasNavigated] = useState(false);
  const [isRoutePending, startRouteTransition] = useTransition();
  const [isPageLoadingPulse, setIsPageLoadingPulse] = useState(false);
  // Defer non-critical mobile footer & conversion bar chunks until after the main hero finishes hydrating
  const [isHeroHydrated, setIsHeroHydrated] = useState(false);
  const normalizedRouteKey = currentPath.toLowerCase().replace(/\/+$/, "") || "/";
  const currentRouteKeyRef = useRef(normalizedRouteKey);
  const pendingHashRef = useRef<string | null>(null);

  useEffect(() => {
    currentRouteKeyRef.current = normalizedRouteKey;
  }, [normalizedRouteKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    let rafId: number | undefined;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const markHydrated = () => {
      if (!cancelled) {
        setIsHeroHydrated(true);
      }
    };

    // Wait until after the hero's initial hydrated paint before loading non-critical bars
    rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const winWithIdle = window as Window & {
        requestIdleCallback?: (cb: () => void, options?: { timeout?: number }) => number;
      };
      if (typeof winWithIdle.requestIdleCallback === "function") {
        idleId = winWithIdle.requestIdleCallback(markHydrated, { timeout: 1200 });
      } else {
        timeoutId = window.setTimeout(markHydrated, 120);
      }
    });

    return () => {
      cancelled = true;
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      if (idleId !== undefined) {
        const winWithCancelIdle = window as Window & {
          cancelIdleCallback?: (id: number) => void;
        };
        winWithCancelIdle.cancelIdleCallback?.(idleId);
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  // Subtle single-turn loading animation for the header emblem on initial page load and route changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsPageLoadingPulse(true);
    let settled = false;
    const stopTimer = window.setTimeout(() => {
      if (!settled) setIsPageLoadingPulse(false);
    }, 1150);

    return () => {
      settled = true;
      window.clearTimeout(stopTimer);
    };
  }, [normalizedRouteKey]);

  useEffect(() => {
    const syncAndConsolidateHome = () => {
      const raw = window.location.pathname;
      const normalized = normalizeAppPath(raw);
      if (normalized !== raw) {
        const nextHash = window.location.hash === "#home" ? "" : window.location.hash;
        window.history.replaceState(null, "", `${normalized}${window.location.search}${nextHash}`);
      }
      const nextKey = normalized.toLowerCase().replace(/\/+$/, "") || "/";
      if (nextKey !== currentRouteKeyRef.current) {
        setHasNavigated(true);
        startRouteTransition(() => {
          setCurrentPath(normalized);
        });
      }
    };

    syncAndConsolidateHome();
    window.addEventListener("popstate", syncAndConsolidateHome);
    return () => window.removeEventListener("popstate", syncAndConsolidateHome);
  }, []);

  // Reset scroll cleanly when navigating between routes
  useEffect(() => {
    if (!hasNavigated || typeof window === "undefined") return;

    const targetHash =
      pendingHashRef.current ||
      (window.location.hash &&
      window.location.hash !== "#home" &&
      window.location.hash !== "#seo-engine" &&
      window.location.hash !== "#admin-seo"
        ? window.location.hash.replace(/^#/, "")
        : null);
    pendingHashRef.current = null;

    if (targetHash) {
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetHash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [normalizedRouteKey, hasNavigated]);

  const navigateTo = (path: string) => {
    if (typeof window !== "undefined") {
      const [rawBeforeHash, hashPart] = path.split("#");
      const [rawPathPart, queryPart] = (rawBeforeHash || "/").split("?");
      const normalized = normalizeAppPath(rawPathPart || "/");
      const nextKey = normalized.toLowerCase().replace(/\/+$/, "") || "/";
      const isSameRoute = nextKey === currentRouteKeyRef.current;
      const searchStr = queryPart ? `?${queryPart}` : "";
      const fullUrl = `${normalized}${searchStr}${hashPart ? `#${hashPart}` : ""}`;

      window.history.pushState(null, "", fullUrl);

      if (isSameRoute) {
        if (hashPart) {
          window.setTimeout(() => {
            const el = document.getElementById(hashPart);
            if (el) {
              el.scrollIntoView({ behavior: "smooth" });
            }
          }, 40);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      pendingHashRef.current = hashPart || null;
      setHasNavigated(true);
      startRouteTransition(() => {
        setCurrentPath(normalized);
      });
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  // Lead generation modals
  const [taxHealthModalOpen, setTaxHealthModalOpen] = useState(false);
  const [leadMagnetModalOpen, setLeadMagnetModalOpen] = useState(false);
  const [googlePreferredModalOpen, setGooglePreferredModalOpen] = useState(false);
  const [taxAiModalOpen, setTaxAiModalOpen] = useState(false);
  const [taxAiInitialQuery, setTaxAiInitialQuery] = useState("");
  const [taxAiInitialCategory, setTaxAiInitialCategory] = useState("corporate-tax");

  const handleOpenTaxAi = (query?: string, category?: string) => {
    if (query !== undefined) setTaxAiInitialQuery(query);
    if (category !== undefined) setTaxAiInitialCategory(category);
    setTaxAiModalOpen(true);
  };

  // Pricing duration & path state
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("annual");
  const [pricingPath, setPricingPath] = useState<"prospective" | "retrospective">("prospective");

  // Selected details for modals
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [seoDashboardOpen, setSeoDashboardOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  // Dynamically update document head title and SEO meta tags on homepage & modal states
  useDynamicSEO({
    activeSection,
    selectedService,
    selectedBlog,
    language,
    enabled: currentPath === "/" || currentPath === "",
  });

  // Target service for scheduler preselection
  const [preselectedServiceTitle, setPreselectedServiceTitle] = useState("");

  // Open on the Home page by default, or scroll to specific hash if directly targeted in URL
  useEffect(() => {
    const hash = window.location.hash;
    if (hash === "#seo-engine" || hash === "#admin-seo" || window.location.search.includes("seo=admin")) {
      setSeoDashboardOpen(true);
    }

    const handleHash = () => {
      const currentHash = window.location.hash;
      if (currentHash === "#seo-engine" || currentHash === "#admin-seo") {
        setSeoDashboardOpen(true);
      }
    };
    window.addEventListener("hashchange", handleHash);

    if (hash && hash !== "#home" && hash !== "#seo-engine" && hash !== "#admin-seo") {
      const targetId = hash.replace("#", "");
      const scrollToTarget = () => {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth" });
        }
      };
      const timer = setTimeout(scrollToTarget, 100);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("hashchange", handleHash);
      };
    } else if (hash !== "#seo-engine" && hash !== "#admin-seo") {
      // Default: ensure viewport starts cleanly at the top on home page
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }

    return () => {
      window.removeEventListener("hashchange", handleHash);
    };
  }, []);

  // Set up active section observer using a highly performant IntersectionObserver
  useEffect(() => {
    const sections = ["home", "company-setup", "services", "pricing", "why-choose-us", "testimonials", "faqs", "blogs", "contact"];
    const observerOptions = {
      root: null,
      rootMargin: "-40% 0px -40% 0px", // Focus on the middle band of the screen
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  // Set up body scroll-locking and Escape key handler for Blog Reader modal
  useEffect(() => {
    if (selectedBlog) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setSelectedBlog(null);
        }
      };
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        document.body.style.overflow = originalStyle;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [selectedBlog]);

  // Deep-linking support for SEO Blog articles (#blog-[id]) & SEO Engine (#seo-engine)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;

      if (hash && hash.startsWith("#blog-")) {
        const targetBlogId = hash.replace("#blog-", "").trim().toLowerCase();
        if (targetBlogId) {
          navigateTo(`/blog/${targetBlogId}`);
        }
      } else if (hash === "#seo-engine" || hash === "#cloud-function") {
        setSeoDashboardOpen(true);
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("popstate", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("popstate", handleHashChange);
    };
  }, []);

  const handlePreselectedCallBooking = (serviceTitle?: string) => {
    setPreselectedServiceTitle(serviceTitle || "Consultation Request");
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const renderPageFallback = (label: string) => (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] font-sans text-[#0D1B2A] antialiased">
      <PageNavigation
        currentPath={currentPath}
        onNavigate={navigateTo}
        onOpenAudit={() => setTaxHealthModalOpen(true)}
      />
      <div
        data-page-transition="content"
        className="flex-1 flex flex-col items-center justify-center gap-3 text-[#475569] text-sm px-4"
      >
        <div
          className="w-6 h-6 rounded-full border-2 border-[#E2E8F0] border-t-[#C5A059] animate-spin"
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
    </div>
  );

  const renderRouteView = (): React.ReactNode => {
    // Dedicated Landing Page Routes (all lazy-loaded in client bundle; synchronous in SSG)
    if (currentPath === "/small-business-tax-relief") {
      const Page = Pages.SmallBusinessTaxReliefPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Small Business Relief Hub...")}>
          <Page onNavigate={navigateTo} />
        </Suspense>
      );
    }

    if (
      currentPath === "/difc-dtec-accounting" ||
      currentPath === "/dtec-accounting" ||
      currentPath === "/accounting-services-in-dtec" ||
      currentPath === "/tax-planning-difc" ||
      currentPath === "/tax-planning-difc.html"
    ) {
      const Page = Pages.DifcDtecAccountingPage;
      return (
        <Suspense fallback={renderPageFallback("Loading DIFC & DTEC Tax Planning...")}>
          <Page onNavigate={navigateTo} />
        </Suspense>
      );
    }

    if (currentPath === "/dubai-free-zone-accounting-corporate-tax") {
      const Page = Pages.DubaiFreeZoneTaxPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Dubai Free Zone Accounting...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/corporate-tax-sharjah-shams") {
      const Page = Pages.SharjahShamsTaxPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Sharjah & SHAMS Tax Services...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (
      currentPath === "/dividends-audit" ||
      currentPath === "/dividends-audit-dubai" ||
      currentPath === "/dividends-audit-uae"
    ) {
      const Page = Pages.DividendsAuditPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Dividend Audit Hub...")}>
          <Page onNavigate={navigateTo} />
        </Suspense>
      );
    }

    const normalizedCurrentPath = currentPath.toLowerCase().replace(/\/+$/, "") || "/";

    if (
      normalizedCurrentPath === "/services/business-incorporation" ||
      normalizedCurrentPath === "/services/business-incorporation-services" ||
      normalizedCurrentPath === "/business-incorporation-services" ||
      normalizedCurrentPath === "/business-incorporation"
    ) {
      const Page = Pages.ServiceDetailPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Business Incorporation Services...")}>
          <Page
            serviceId="business-incorporation"
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/services") {
      const Page = Pages.ServicesPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Services...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath.startsWith("/services/") || currentPath.startsWith("/service/")) {
      const rawServiceId = currentPath
        .replace(/^\/(services|service)\//, "")
        .split("/")[0]
        .split("?")[0]
        .split("#")[0];
      const Page = Pages.ServiceDetailPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Service Details...")}>
          <Page
            serviceId={rawServiceId}
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/company-setup") {
      const Page = Pages.CompanySetupPage;
      return (
        <Suspense fallback={renderPageFallback("Loading UAE Company Setup...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/pricing") {
      const Page = Pages.PricingPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Fixed-Fee Pricing...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/partners") {
      const Page = Pages.PartnersPage;
      return (
        <Suspense fallback={renderPageFallback("Loading UAE Business Ecosystem & Partners...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (
      currentPath === "/uae-tax-planner" ||
      currentPath === "/tax-planner" ||
      currentPath === "/tax-calculator" ||
      currentPath === "/calculator" ||
      currentPath === "/corporate-tax-calculator" ||
      currentPath === "/tax-savings" ||
      currentPath === "/tax-savings-assessment"
    ) {
      const Page = Pages.TaxPlannerPage;
      return (
        <Suspense fallback={renderPageFallback("Loading 2026 UAE Tax Calculator...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (
      currentPath === "/uae-vat-calculator" ||
      currentPath === "/vat-calculator" ||
      currentPath === "/vat-planner"
    ) {
      const Page = Pages.VatPlannerPage;
      return (
        <Suspense fallback={renderPageFallback("Loading UAE VAT Calculator...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (
      currentPath === "/fta-deadlines" ||
      currentPath === "/tax-deadlines" ||
      currentPath === "/deadline-calculator"
    ) {
      const Page = Pages.FtaDeadlinesPage;
      return (
        <Suspense fallback={renderPageFallback("Loading FTA Deadlines Calendar...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/about") {
      const Page = Pages.AboutPage;
      return (
        <Suspense fallback={renderPageFallback("Loading About Dias...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => navigateTo("/privacy-policy")}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/why-choose-us") {
      const Page = Pages.WhyChooseUsPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Why Dias Hub...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/privacy-policy" || currentPath === "/privacy") {
      const Page = Pages.PrivacyPolicyPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Privacy Policy...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (
      currentPath === "/terms" ||
      currentPath === "/terms-of-service" ||
      currentPath === "/terms-and-conditions"
    ) {
      const Page = Pages.TermsPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Terms of Engagement...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath.startsWith("/blog/") || currentPath.startsWith("/blogs/")) {
      const blogSlug = normalizeSlugParam(currentPath);
      if (!blogSlug) {
        const Page = Pages.BlogsPage;
        return (
          <Suspense fallback={renderPageFallback("Loading Tax & IFRS Insights...")}>
            <Page
              initialPosts={initialBloggerPosts}
              onNavigate={navigateTo}
              onOpenAudit={() => setTaxHealthModalOpen(true)}
              onOpenPrivacy={() => setPrivacyOpen(true)}
              onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
            />
          </Suspense>
        );
      }
      const DetailPage = Pages.BlogDetailPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Article...")}>
          <DetailPage
            blogSlug={blogSlug}
            initialPosts={initialBloggerPosts}
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/blog" || currentPath === "/blogs" || currentPath === "/insights") {
      const Page = Pages.BlogsPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Tax & IFRS Insights...")}>
          <Page
            initialPosts={initialBloggerPosts}
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/testimonials" || currentPath === "/reviews") {
      const Page = Pages.TestimonialsPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Verified Client Reviews...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/faqs" || currentPath === "/faq") {
      const Page = Pages.FaqsPage;
      return (
        <Suspense fallback={renderPageFallback("Loading UAE Tax FAQs...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

    if (currentPath === "/contact" || currentPath === "/book-consultation") {
      const Page = Pages.ContactPage;
      return (
        <Suspense fallback={renderPageFallback("Loading Contact Desk...")}>
          <Page
            onNavigate={navigateTo}
            onOpenAudit={() => setTaxHealthModalOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
          />
        </Suspense>
      );
    }

  if (currentPath === "/admin" || currentPath === "/inquiry-sheet" || currentPath === "/admin/sheet" || currentPath === "/inquiries") {
    return (
      <main
        id="main-content"
        data-page-transition="content"
        className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center text-[#0D1B2A] p-6 space-y-6 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] text-[#1B4332] flex items-center justify-center shadow-xs">
          <FileSpreadsheet className="w-8 h-8" />
        </div>
        <div className="space-y-2 max-w-md">
          <h1 className="font-display text-2xl font-bold text-[#0D1B2A]">DiasUAE Inquiries Spreadsheet</h1>
          <p className="text-[#475569] text-xs leading-relaxed">
            Direct access to the live Google Sheets database for all consultation inquiries and lead submissions.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="https://docs.google.com/spreadsheets/d/12DjTgoDGdU05oRWFiiQFJ5fLhW4G9rctepWBuOXGDuY/edit"
            target="_blank"
            rel="noopener noreferrer"
            referrerPolicy="no-referrer"
            className="inline-flex items-center justify-center gap-2 bg-[#1B4332] hover:bg-[#143326] text-white font-display font-semibold px-6 py-3 rounded-xl text-xs shadow-xs transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Open Google Spreadsheet</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="/api/inquiries/export-csv"
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F8FAFC] text-[#0D1B2A] hover:text-[#1B4332] border border-[#CBD5E1] hover:border-[#1B4332] font-display font-semibold px-6 py-3 rounded-xl text-xs transition-colors"
          >
            <span>Download Inquiries CSV</span>
          </a>
          <button
            onClick={() => {
              navigateTo("/");
              setTimeout(() => {
                window.location.hash = "#portal";
                const el = document.getElementById("contact");
                el?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F8FAFC] text-[#0D1B2A] border border-[#CBD5E1] font-display font-medium px-6 py-3 rounded-xl text-xs transition-all cursor-pointer"
          >
            <span>Open In-App Inquiries Hub</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] font-sans text-[#0D1B2A] antialiased selection:bg-[#1B4332]/15 selection:text-[#0D1B2A]">
      {/* Skip to Main Content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#1B4332] focus:text-white focus:font-semibold focus:rounded-xl focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Clean Sticky Header */}
      <PageNavigation
        currentPath={currentPath}
        onNavigate={navigateTo}
        onOpenAudit={() => setTaxHealthModalOpen(true)}
      />

      <PageMainTransition id="main-content" role="main">
        {/* 1. Executive Hero Section */}
        <section
          id="home"
          className="relative bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#FFFFFF] text-[#0D1B2A] border-b border-[#E2E8F0] py-16 sm:py-20 lg:py-28 scroll-mt-20 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(197,160,89,0.09),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(27,67,50,0.05),transparent_55%)]"
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Left 7 Cols: Value Proposition */}
              <div className="lg:col-span-7 space-y-7 text-left rtl:text-right">
                <div className="space-y-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#856422]">
                    {isAr
                      ? "دياس الإمارات · استشارات محاسبية وضريبية مرخصة في شمس · فائز بجائزة كلاتش 2026 ثلاث مرات"
                      : "DIASUAE · SHAMS-Licensed UAE Accounting & Tax Consultancy · 3x CLUTCH 2026 UAE LEADER"}
                  </p>

                  <h1
                    className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#0D1B2A] leading-[1.1]"
                    style={{ textWrap: "balance" } as React.CSSProperties}
                  >
                    {isAr ? (
                      "المحاسبة والاستشارات الضريبية في الإمارات المصممة لنمو الأعمال"
                    ) : (
                      <>
                        UAE Accounting &amp; Tax Advisory Built for{" "}
                        <span className="bg-gradient-to-r from-[#1B4332] via-[#047857] to-[#856422] bg-clip-text text-transparent">
                          Growing Businesses
                        </span>
                      </>
                    )}
                  </h1>

                  <p className="text-base sm:text-lg text-[#475569] leading-[1.65] max-w-[62ch]">
                    {isAr
                      ? "تقدم دياس الإمارات (دياس للمحاسبة والاستشارات الضريبية ذ.م.م) مسك الدفاتر وفق معايير IFRS بمعاملات غير محدودة، والامتثال لضريبة القيمة المضافة 5%، وإقرارات ضريبة الشركات 9% في دبي ومركز دبي المالي العالمي ومدينة الشارقة للإعلام بباقات سنوية ثابتة تبدأ من 4,000 درهم سنوياً."
                      : "DiasUAE (Dias Accounting and Tax Consulting LLC) delivers senior-led IFRS bookkeeping, 5% VAT compliance, and 9% Corporate Tax filings across Dubai, DIFC, and SHAMS—on fixed monthly packages from AED 4,000/year."}
                  </p>
                </div>

                {/* Primary & Secondary Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                  <a
                    href="/pricing"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      navigateTo("/pricing");
                    }}
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm sm:text-base px-6 py-3.5 transition-colors whitespace-nowrap shadow-xs"
                  >
                    <span>{isAr ? "استكشف الباقات الشهرية" : "Explore Monthly Packages"}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </a>

                  <a
                    href="https://wa.me/971529226958?text=Hi%20DiasUAE%2C%20I%20would%20like%20a%20free%2015-minute%20accounting%20and%20tax%20review."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0D1B2A] border border-[#CBD5E1] hover:border-[#1B4332]/50 font-semibold text-sm sm:text-base px-6 py-3.5 transition-colors whitespace-nowrap shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4 text-[#1B4332]" />
                    <span>{isAr ? "مراجعة ضريبية مجانية (15 دقيقة)" : "Free 15-Min Tax Review"}</span>
                  </a>
                </div>

                {/* Subtle Single-Line Trust Bar */}
                <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-2.5 text-sm text-[#475569]">
                  <span className="font-medium text-[#0D1B2A]">
                    {isAr ? "استشارات محاسبية وضريبية مرخصة · رخصة شمس 2646813.01" : "SHAMS-Licensed UAE Accounting & Tax Consultancy · SHAMS Licence 2646813.01"}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">•</span>
                  <ClutchRatingWidget />
                  <span aria-hidden="true" className="text-slate-300">•</span>
                  <a
                    href={GOOGLE_BUSINESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0D1B2A] transition-colors tabular-nums"
                  >
                    <span className="font-medium text-[#0D1B2A]">
                      {GOOGLE_RATING_STATS.rating.toFixed(1)}<span className="text-[#C5A059]">★</span> Google Rating
                    </span>{" "}
                    ({GOOGLE_RATING_STATS.reviewCount} Reviews)
                  </a>
                  <span aria-hidden="true" className="text-slate-300 hidden sm:inline">•</span>
                  <span className="tabular-nums text-[#475569]">
                    {isAr ? "+50 شركة وإقرار في الإمارات" : "50+ UAE Businesses & Filings"}
                  </span>
                </div>

                {/* Official Prestige Awards 2026/27 & 3x Clutch 2026 Award Badges Strip */}
                <div className="pt-2 flex flex-wrap items-center gap-3.5 sm:gap-4">
                  <a
                    href={PRESTIGE_BLOG_PATH}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      navigateTo(PRESTIGE_BLOG_PATH);
                    }}
                    aria-label={PRESTIGE_AWARD_LABEL}
                    className="h-[72px] w-[96px] sm:h-[76px] sm:w-[100px] rounded-xl bg-[#FFFFFF] border border-[#C5A059] p-1.5 flex items-center justify-center shrink-0"
                  >
                    <img
                      src={PRESTIGE_BADGE_SRC}
                      alt={PRESTIGE_BADGE_ALT}
                      width={1535}
                      height={1159}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  </a>
                  <ClutchAwardBadge eager={true} size="sm" />
                  <div className="text-xs text-[#475569] leading-snug max-w-[300px]">
                    <p className="font-semibold text-[#070D19]">
                      {isAr
                        ? "فائز بجائزة برستيج الشرق الأوسط 2026/27 · كلاتش 2026 (3 مرات)"
                        : "Middle East Prestige Awards 2026/27 Winner · 3x Clutch 2026 UAE Leader"}
                    </p>
                    <p className="mt-0.5">
                      {isAr
                        ? "أفضل استشارات مالية دولية جديدة · القانون الضريبي الدولي · مخاطر مالية · التوقعات المالية"
                        : "New International Financial Consultancy of the Year · Tax Law · Risk · Forecasting"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Calm Executive 2026 UAE Compliance Snapshot */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-white/95 border border-[#E2E8F0] p-7 sm:p-8 space-y-6 shadow-[0_8px_28px_-12px_rgba(13,27,42,0.08)]">
                  <div className="space-y-1">
                    <h2 className="font-display text-base font-semibold text-[#0D1B2A]">
                      {isAr ? "ملخص الامتثال الضريبي 2026" : "2026 UAE Compliance Snapshot"}
                    </h2>
                    <p className="text-sm text-[#475569]">
                      {isAr
                        ? "الأطر الرئيسية لضريبة الشركات والقيمة المضافة في الإمارات"
                        : "Key statutory thresholds managed for every retainer client."}
                    </p>
                  </div>

                  <dl className="divide-y divide-[#E2E8F0] text-sm">
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[#475569]">Corporate Tax Rate</dt>
                      <dd className="font-semibold text-[#0D1B2A] text-right tabular-nums">
                        0% to AED 375k · 9% above
                      </dd>
                    </div>
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[#475569]">Small Business Relief</dt>
                      <dd className="font-semibold text-[#1B4332] text-right tabular-nums">
                        0% up to AED 3M revenue
                      </dd>
                    </div>
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[#475569]">VAT Registration</dt>
                      <dd className="font-semibold text-[#0D1B2A] text-right tabular-nums">
                        5% · Mandatory &gt; AED 375k
                      </dd>
                    </div>
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[#475569]">Fixed Retainers</dt>
                      <dd className="font-semibold text-[#1B4332] text-right tabular-nums">
                        From AED 4,000/year
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-1">
                    <a
                      href="/uae-tax-planner"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo("/uae-tax-planner");
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#143326] transition-colors"
                    >
                      <span>{isAr ? "احسب التزامك الضريبي" : "Estimate your 2026 tax liability"}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Compact Above-the-Fold Same-Day Fixed Fee Quote Card */}
            <div className="mt-10 lg:mt-12">
              <SameDayQuoteBox
                idPrefix="home-quote"
                defaultJurisdiction="Dubai Mainland"
                defaultService="Fixed-Fee Accounting from AED 4,000/year"
              />
            </div>
          </div>
        </section>

        {/* 2. Clean Horizontal Stats Strip */}
        <section
          aria-label="Key Practice Metrics"
          className="bg-slate-50 border-y border-slate-200 py-12 lg:py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight tabular-nums">
                  15+ Years
                </p>
                <p className="text-sm text-slate-500 mt-1.5">
                  UAE tax &amp; IFRS practice
                </p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight tabular-nums">
                  50+
                </p>
                <p className="text-sm text-slate-500 mt-1.5">
                  UAE filings &amp; entities advised
                </p>
              </div>
              <div>
                <a
                  href={GOOGLE_BUSINESS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-block"
                >
                  <p className="text-3xl sm:text-4xl font-bold text-slate-900 group-hover:text-[#1B4332] transition-colors tracking-tight tabular-nums">
                    {GOOGLE_RATING_STATS.rating.toFixed(1)} <span className="text-[#C5A059]">★</span>
                  </p>
                  <p className="text-sm text-slate-500 mt-1.5">
                    Google Rating ({GOOGLE_RATING_STATS.reviewCount} Reviews)
                  </p>
                </a>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight tabular-nums">
                  AED 4,000/year
                </p>
                <p className="text-sm text-slate-500 mt-1.5">
                  Starting fixed monthly retainer
                </p>
              </div>
            </div>

            {/* Statutory Accreditation Strip */}
            <div className="mt-10 pt-8 border-t border-slate-200">
              <div className="flex items-start gap-4 rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6">
                <div className="w-11 h-11 rounded-xl bg-[#1B4332]/10 border border-[#1B4332]/20 flex items-center justify-center text-[#1B4332] shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332]">
                    Statutory Accreditation
                  </p>
                  <p className="text-sm sm:text-base font-bold text-[#0D1B2A]">
                    SHAMS-Licensed UAE Accounting & Tax Consultancy · United Arab Emirates
                  </p>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Licensed in Sharjah Media City (Trade Licence SHAMS 2646813.01) and led by Glen Dias, Founder, DiasUAE (UAE Accounting & Tax Consultant).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Official 2026 Recognition (Clutch UAE Awards) */}
        <OfficialRecognitionSection id="homepage-official-2026-recognition" />

        {/* 3. Core Services Grid (Clean 3-Column Layout) */}
        <section
          id="services"
          className="bg-white py-20 lg:py-28 scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <h2 className="text-3xl sm:text-4xl font-bold text-[#0D1B2A] tracking-tight">
                  {isAr ? "خدماتنا المحاسبية والضريبية" : "Core Accounting & Tax Services"}
                </h2>
                <p className="text-base sm:text-lg text-[#475569] leading-[1.6] max-w-[60ch]">
                  {isAr
                    ? "حلول امتثال متكاملة للشركات في دبي والشارقة وكافة المناطق الحرة بإشراف استشاريي محاسبة وضرائب مرخصين في الإمارات."
                    : "End-to-end compliance for Dubai Mainland, DIFC, SHAMS, and UAE Free Zone companies, signed off by UAE-Licensed Accounting & Tax Consultants."}
                </p>
              </div>

              <a
                href="/services"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/services");
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#143326] transition-colors shrink-0"
              >
                <span>{isAr ? "عرض جميع الخدمات" : "View all services"}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {HOMEPAGE_SERVICES.map((service) => {
                const IconComponent = service.icon;
                return (
                  <a
                    key={service.id}
                    href={service.link}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(service.link);
                    }}
                    className="group bg-white border border-[#E2E8F0] hover:border-slate-300 rounded-2xl p-7 flex flex-col justify-between transition-all shadow-xs hover:shadow-sm"
                  >
                    <div className="space-y-4">
                      <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#1B4332]">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#475569] leading-[1.6]">
                        {service.desc}
                      </p>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                        <span>{isAr ? "اعرف المزيد" : "Learn more"}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Core UAE Tax & Audit Services Internal Link Hub */}
            <div
              aria-label="Core UAE Tax and Audit Services"
              className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-8 space-y-6 text-[#0D1B2A] shadow-xs"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
                    SHAMS-Licensed Specialist Desks · Dubai &amp; Sharjah
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0D1B2A] tracking-tight">
                    Core UAE Tax &amp; Audit Services
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Go straight to our flagship statutory audit, DIFC &amp; Free Zone 0% QFZP, 5% VAT, 9% Corporate Tax, UAE Tax Residency Certificate (TRC) guide, and fixed-fee package hubs.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <a
                  href="/dividends-audit"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/dividends-audit");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      5-Business-Day Turnaround
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      5-Day Statutory Dividends Audit in Dubai
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="/tax-planning-difc"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/tax-planning-difc");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      0% QFZP &amp; 5% De Minimis
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      DIFC Tax Planning &amp; Compliance Services
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="/dubai-free-zone-accounting-corporate-tax"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/dubai-free-zone-accounting-corporate-tax");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      DMCC · IFZA · DIFC · Meydan · JAFZA
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      Dubai Free Zone Accounting &amp; 0% Corporate Tax
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="/corporate-tax-sharjah-shams"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/corporate-tax-sharjah-shams");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      SHAMS Licence 2646813.01 · Sharjah Desk
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      Sharjah, SHAMS, SAIF Zone &amp; Hamriyah Corporate Tax &amp; Accounting
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="/blog/uae-tax-residency-certificate-trc-corporate-individual-guide-2026-2027"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/blog/uae-tax-residency-certificate-trc-corporate-individual-guide-2026-2027");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      EmaraTax Treaty Relief · 2026
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      UAE Tax Residency Certificate (TRC) 2026 Guide
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="/services/vat-compliance"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/services/vat-compliance");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      Form 201 &amp; 2027 E-Invoicing
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      UAE 5% VAT Compliance &amp; Form 201 Filing
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="/services/corporate-tax-advisory"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/services/corporate-tax-advisory");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      EmaraTax &amp; 0% SBR Filing
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      UAE 9% Corporate Tax Advisory
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="/pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("/pricing");
                  }}
                  className="group rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex items-center justify-between gap-3 transition-all shadow-xs"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      Unlimited Transactions · Zero Hidden Fees
                    </span>
                    <span className="text-sm font-bold text-[#0D1B2A] group-hover:text-[#1B4332] transition-colors">
                      Fixed-Fee UAE Accounting Packages from AED 4,000/year
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </a>

                <div className="sm:col-span-2 lg:col-span-3 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1B4332] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all shadow-xs">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#856422]">
                      Interactive FTA Tools
                    </span>
                    <a
                      href="/uae-tax-planner"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo("/uae-tax-planner");
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0D1B2A] hover:text-[#1B4332] transition-colors"
                    >
                      <span>Free 2026 UAE Corporate Tax &amp; VAT Calculators</span>
                      <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0" />
                    </a>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-medium text-[#475569] pt-1 border-t border-slate-100">
                    <a
                      href="/uae-tax-planner"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo("/uae-tax-planner");
                      }}
                      className="text-[#1B4332] hover:underline"
                    >
                      Corporate Tax Planner
                    </a>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <a
                      href="/uae-vat-calculator"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo("/uae-vat-calculator");
                      }}
                      className="text-[#1B4332] hover:underline"
                    >
                      5% VAT Form 201 Calculator
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Monochrome Software & Jurisdiction Ecosystem Strip */}
        <section
          aria-label="Supported Accounting Platforms and UAE Authorities"
          className="bg-slate-50 border-y border-slate-200 py-12 lg:py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <p className="text-center text-sm font-medium text-slate-500">
              {isAr
                ? "المنصات المحاسبية والجهات التنظيمية التي نعمل معها يومياً"
                : "Cloud accounting platforms & UAE regulatory portals we manage daily"}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {SOFTWARE_ECOSYSTEM.map((name) => (
                <span
                  key={name}
                  className="text-base sm:text-lg font-semibold tracking-tight text-slate-400 hover:text-slate-700 transition-colors select-none"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Pricing Section (Single-Source-of-Truth Shared Component) */}
        <PricingSection
          headingLevel="h2"
          billingPeriod={billingPeriod}
          setBillingPeriod={setBillingPeriod}
          pricingPath={pricingPath}
          setPricingPath={setPricingPath}
          onNavigate={navigateTo}
          language={language}
          onPreselectedCallBooking={handlePreselectedCallBooking}
        />

        {/* 5.25 AI Mode Cost & Governance Comparison: Outsourced Senior UAE Tax & Accounting Advisers vs. In-House Accountant */}
        <OutsourcedVsInHouseTable onNavigate={navigateTo} showPricingLink />

        {/* 5.5 Step-by-Step Guided Scope Selector Underneath Pricing (lazy-mounted below the fold) */}
        <LazyMount minHeight={480} sectionId="instant-quote">
          <React.Suspense
            fallback={
              <div className="py-16 min-h-[480px] bg-white border-t border-slate-200 flex items-center justify-center text-sm text-slate-400">
                Loading instant quote builder...
              </div>
            }
          >
            <ScopeInstantQuoteBuilder
              id="instant-quote"
              onNavigate={navigateTo}
              onSelectScopeForBooking={(summary) => handlePreselectedCallBooking(summary)}
            />
          </React.Suspense>
        </LazyMount>

        {/* 6. Verified Client Feedback & Anonymized Engagement Snapshots */}
        <section
          id="testimonials"
          className="py-20 lg:py-28 bg-white border-t border-slate-200 scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                  SHAMS-Licensed UAE Accounting & Tax Consultancy · 3x Clutch 2026 UAE Leader
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#0D1B2A] tracking-tight">
                  Verified Client Reviews &amp; UAE Engagement Outcomes
                </h2>
                <p className="text-base sm:text-lg text-[#475569] leading-[1.6] max-w-[62ch]">
                  {GOOGLE_RATING_STATS.rating.toFixed(1)} ★ Google Rating ({GOOGLE_RATING_STATS.reviewCount} live reviews) alongside independent 3x Clutch 2026 UAE Leader recognition across Mainland, DIFC, and Free Zone engagements.
                </p>
              </div>
              <a
                href="/testimonials"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/testimonials");
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#143326] transition-colors shrink-0"
              >
                <span>View verified reviews &amp; awards</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Featured Live Google Review */}
            <blockquote className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-[#C5A059]" aria-label="5.0 out of 5 stars">
                      {[...Array(FEATURED_GOOGLE_REVIEW.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#C5A059] text-[#C5A059]" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-[#0D1B2A] tabular-nums">5.0 ★</span>
                  </div>
                  <span className="text-xs font-semibold text-[#1B4332]">
                    {FEATURED_GOOGLE_REVIEW.verifiedLabel}
                  </span>
                </div>
                <p className="text-base sm:text-lg text-[#0D1B2A] leading-[1.65] font-medium max-w-[70ch]">
                  &ldquo;{FEATURED_GOOGLE_REVIEW.quote}&rdquo;
                </p>
              </div>
              <footer className="pt-5 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#0D1B2A]">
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
                  className="text-xs font-semibold text-[#1B4332] hover:text-[#143326] underline underline-offset-4 transition-colors"
                >
                  See all {GOOGLE_RATING_STATS.reviewCount} live reviews on Google Business Profile →
                </a>
              </footer>
            </blockquote>

            {/* Anonymized UAE Client Engagement Snapshots */}
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#856422]">
                Anonymized UAE Client Engagement Snapshots
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {ANONYMIZED_CLIENT_ENGAGEMENTS.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-xs"
                  >
                    <div className="space-y-2.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#856422]">
                        {item.category}
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#0D1B2A] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#475569] leading-[1.65]">
                        {item.summary}
                      </p>
                    </div>
                    <p className="pt-3.5 border-t border-[#E2E8F0] text-xs font-medium text-[#1B4332]">
                      {item.jurisdiction}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Insights Preview (Metadata only — zero full blog HTML on /) */}
        <LazyMount minHeight={360} sectionId="blogs">
          <React.Suspense
            fallback={
              <div className="py-20 min-h-[360px] text-center text-sm text-slate-400">
                Loading insights...
              </div>
            }
          >
            <HomepageInsightsSection
              initialPreviews={initialBloggerPreviews}
              onNavigate={navigateTo}
            />
          </React.Suspense>
        </LazyMount>

        {/* 8. Frequently Asked Questions */}
        <section
          id="faqs"
          className="py-20 lg:py-28 bg-white border-t border-slate-200 scroll-mt-20"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="space-y-3 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-base text-slate-600 leading-[1.6] max-w-[58ch] mx-auto">
                Clear answers on UAE Corporate Tax, 5% VAT registration, IFRS bookkeeping, and fixed retainers.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {(faqsData || []).slice(0, 6).map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      className="w-full min-h-[56px] py-5 text-left rtl:text-right flex items-center justify-between gap-4 cursor-pointer focus:outline-none focus-visible:text-[#1B4332]"
                      aria-expanded={isOpen}
                      aria-controls={`home-faq-panel-${faq.id}`}
                    >
                      <span className="text-base font-semibold text-[#0D1B2A]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#1B4332]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {/* Keep all FAQ answers mounted in the DOM for 1:1 FAQPage JSON-LD parity */}
                    <div
                      id={`home-faq-panel-${faq.id}`}
                      aria-hidden={!isOpen}
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-6 pr-8 text-base text-[#475569] leading-[1.6] max-w-[65ch]">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <a
                href="/faqs"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/faqs");
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#143326] transition-colors"
              >
                <span>View all FAQs</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* 9. Consultation & Contact Section */}
        <section
          id="contact"
          className="py-20 lg:py-28 bg-[#F8FAFC] border-t border-[#E2E8F0] scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0D1B2A] tracking-tight">
                Schedule a Free Consultation
              </h2>
              <p className="text-base sm:text-lg text-[#475569] leading-[1.6] max-w-[60ch]">
                Share your company details and tax requirements. A senior advisor will respond within 2 business hours.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left 7 Cols: Scheduler Form */}
              <div className="lg:col-span-7">
                <LazyMount minHeight={520} sectionId="contact">
                  <React.Suspense
                    fallback={
                      <div className="bg-white rounded-2xl p-8 border border-[#E2E8F0] min-h-[520px] flex items-center justify-center text-[#475569] text-sm">
                        Loading consultation form...
                      </div>
                    }
                  >
                    <Scheduler preselectedService={preselectedServiceTitle} />
                  </React.Suspense>
                </LazyMount>
              </div>

              {/* Right 5 Cols: HQ Details + Map */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-7 sm:p-8 space-y-6 shadow-xs">
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#0D1B2A]">
                      UAE Advisory Desk
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      Licensed in Sharjah Media City (SHAMS), serving Mainland and Free Zone businesses across Dubai, Sharjah, and all UAE Emirates.
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-100 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[#1B4332] shrink-0 mt-1" />
                      <div>
                        <p className="font-medium text-[#0D1B2A]">
                          Sharjah Media City (SHAMS), Al Messaned, Sharjah, UAE
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
                          Trade Licence SHAMS 2646813.01 · P.O. Box 515000
                        </p>
                      </div>
                    </div>

                    <a
                      href="tel:+971529226958"
                      className="flex items-center gap-3 text-[#0D1B2A] hover:text-[#1B4332] transition-colors font-medium tabular-nums"
                    >
                      <Phone className="w-4 h-4 text-[#1B4332] shrink-0" />
                      <span>+971 52 922 6958</span>
                    </a>

                    <a
                      href="mailto:info@diasuae.ae"
                      className="flex items-center gap-3 text-[#0D1B2A] hover:text-[#1B4332] transition-colors font-medium"
                    >
                      <Mail className="w-4 h-4 text-[#1B4332] shrink-0" />
                      <span>info@diasuae.ae</span>
                    </a>

                    <div className="flex items-start gap-3 text-[#475569]">
                      <Clock className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
                      <span className="text-xs leading-relaxed tabular-nums">
                        Mon – Fri: 9:00 AM – 6:00 PM · Sat: 10:00 AM – 2:00 PM GST
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <a
                      href="https://wa.me/971529226958?text=Hi%20Dias%20Accounting%2C%20I%20would%20like%20to%20schedule%20a%20consultation."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B4332] hover:text-[#143326] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Message us on WhatsApp</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                <LazyMount minHeight={510}>
                  <React.Suspense
                    fallback={
                      <div className="h-[450px] bg-white border border-[#E2E8F0] rounded-2xl flex items-center justify-center text-xs text-[#475569]">
                        Loading office map...
                      </div>
                    }
                  >
                    <GoogleOfficeMap language={language} />
                  </React.Suspense>
                </LazyMount>
              </div>
            </div>
          </div>
        </section>

        {/* Monthly Package Internal-Link Conversion Strip */}
        <MonthlyPackageConversionStrip onNavigate={navigateTo} />

        {/* E-E-A-T Editorial Review Attribution Strip */}
        <TaxAgentReviewStrip />
      </PageMainTransition>

      {/* Clean 4-Column Executive Footer */}
      <PageFooter
        onNavigate={navigateTo}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenGooglePreferred={() => setGooglePreferredModalOpen(true)}
      />

      {/* Lazy-Loaded Modals (Preserved for Functional Links) */}
      <React.Suspense fallback={null}>
        {selectedService && (
          <ServiceModal
            isOpen={selectedService !== null}
            service={selectedService}
            onClose={() => setSelectedService(null)}
            onBookCall={handlePreselectedCallBooking}
          />
        )}
        {selectedBlog && (
          <BlogModal
            blog={selectedBlog}
            onNavigate={navigateTo}
            onClose={() => {
              setSelectedBlog(null);
              if (typeof window !== "undefined" && window.location.hash.startsWith("#blog-")) {
                try {
                  window.history.replaceState(null, "", window.location.pathname + window.location.search);
                } catch {
                  // Ignore
                }
              }
            }}
            onContact={() => {
              setSelectedBlog(null);
              setTimeout(() => {
                const el = document.getElementById("contact");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }, 120);
            }}
          />
        )}
        {taxHealthModalOpen && (
          <TaxHealthCheckModal isOpen={taxHealthModalOpen} onClose={() => setTaxHealthModalOpen(false)} />
        )}
        {leadMagnetModalOpen && (
          <LeadMagnetDownloadModal isOpen={leadMagnetModalOpen} onClose={() => setLeadMagnetModalOpen(false)} />
        )}
        {privacyOpen && (
          <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
        )}
        {googlePreferredModalOpen && (
          <GooglePreferredSourceModal
            isOpen={googlePreferredModalOpen}
            onClose={() => setGooglePreferredModalOpen(false)}
            businessName="Dias Accounting & Tax Consulting LLC"
          />
        )}
        {taxAiModalOpen && (
          <TaxAiAdvisorModal
            isOpen={taxAiModalOpen}
            onClose={() => setTaxAiModalOpen(false)}
            initialQuery={taxAiInitialQuery}
            initialCategory={taxAiInitialCategory}
            onOpenScheduler={() => {
              const el = document.getElementById("contact");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
          />
        )}
        {seoDashboardOpen && (
          <SeoEngineDashboardModal
            isOpen={seoDashboardOpen}
            onClose={() => setSeoDashboardOpen(false)}
          />
        )}
      </React.Suspense>
    </div>
  );
  };

  return (
    <RouteTransitionProvider
      routeKey={normalizedRouteKey}
      hasNavigated={hasNavigated}
      isPageLoading={isRoutePending || isPageLoadingPulse}
    >
      {isRoutePending && (
        <div
          className="fixed top-0 inset-x-0 z-[100] h-[2.5px] bg-[#0D1B2A]/10 overflow-hidden pointer-events-none"
          role="progressbar"
          aria-label="Loading page"
        >
          <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#c5a059] to-transparent route-progress-bar" />
        </div>
      )}
      <div
        key={normalizedRouteKey}
        className={
          hasNavigated
            ? "page-view-enter flex-1 flex flex-col"
            : "flex-1 flex flex-col"
        }
      >
        {renderRouteView()}
      </div>

      {/* Deferred Mobile Footer & Conversion Bars — loaded only after main hero finishes hydrating */}
      {isHeroHydrated && (
        <Suspense fallback={null}>
          <MobileConversionBar onNavigate={navigateTo} />
          <CookieConsentBanner
            onNavigate={navigateTo}
            onOpenPrivacy={() => navigateTo("/privacy-policy")}
          />
        </Suspense>
      )}
    </RouteTransitionProvider>
  );
}

export interface AppProps {
  initialPath?: string;
  initialBloggerPosts?: BloggerPost[];
  initialBloggerPreviews?: BloggerPostPreview[];
  routePages?: RoutePageRegistry;
}

export default function App({
  initialPath,
  initialBloggerPosts,
  initialBloggerPreviews,
  routePages,
}: AppProps = {}) {
  return (
    <LanguageProvider>
      <MainApp
        initialPath={initialPath}
        initialBloggerPosts={initialBloggerPosts}
        initialBloggerPreviews={initialBloggerPreviews}
        routePages={routePages}
      />
    </LanguageProvider>
  );
}
