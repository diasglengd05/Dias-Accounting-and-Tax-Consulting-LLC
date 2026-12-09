import React from "react";

export interface RoutePageRegistry {
  SmallBusinessTaxReliefPage: React.ComponentType<any>;
  DifcDtecAccountingPage: React.ComponentType<any>;
  SharjahShamsTaxPage: React.ComponentType<any>;
  DividendsAuditPage: React.ComponentType<any>;
  ServicesPage: React.ComponentType<any>;
  CompanySetupPage: React.ComponentType<any>;
  PricingPage: React.ComponentType<any>;
  WhyChooseUsPage: React.ComponentType<any>;
  AboutPage: React.ComponentType<any>;
  TermsPage: React.ComponentType<any>;
  PrivacyPolicyPage: React.ComponentType<any>;
  BlogsPage: React.ComponentType<any>;
  BlogDetailPage: React.ComponentType<any>;
  TestimonialsPage: React.ComponentType<any>;
  FaqsPage: React.ComponentType<any>;
  ContactPage: React.ComponentType<any>;
  TaxPlannerPage: React.ComponentType<any>;
  ServiceDetailPage: React.ComponentType<any>;
  VatPlannerPage: React.ComponentType<any>;
  FtaDeadlinesPage: React.ComponentType<any>;
  PartnersPage: React.ComponentType<any>;
}

const loaders = {
  SmallBusinessTaxReliefPage: () =>
    import("../pages/SmallBusinessTaxReliefPage").then((m) => ({
      default: m.SmallBusinessTaxReliefPage,
    })),
  DifcDtecAccountingPage: () =>
    import("../pages/DifcDtecAccountingPage").then((m) => ({
      default: m.DifcDtecAccountingPage,
    })),
  SharjahShamsTaxPage: () =>
    import("../pages/SharjahShamsTaxPage").then((m) => ({
      default: m.SharjahShamsTaxPage,
    })),
  DividendsAuditPage: () =>
    import("../pages/DividendsAuditPage").then((m) => ({
      default: m.DividendsAuditPage,
    })),
  ServicesPage: () => import("../pages/ServicesPage"),
  CompanySetupPage: () => import("../pages/CompanySetupPage"),
  PricingPage: () => import("../pages/PricingPage"),
  WhyChooseUsPage: () => import("../pages/WhyChooseUsPage"),
  AboutPage: () => import("../pages/AboutPage"),
  TermsPage: () => import("../pages/TermsPage"),
  PrivacyPolicyPage: () => import("../pages/PrivacyPolicyPage"),
  BlogsPage: () => import("../pages/BlogsPage"),
  BlogDetailPage: () => import("../pages/BlogDetailPage"),
  TestimonialsPage: () => import("../pages/TestimonialsPage"),
  FaqsPage: () => import("../pages/FaqsPage"),
  ContactPage: () => import("../pages/ContactPage"),
  TaxPlannerPage: () => import("../pages/TaxPlannerPage"),
  ServiceDetailPage: () => import("../pages/ServiceDetailPage"),
  VatPlannerPage: () => import("../pages/VatPlannerPage"),
  FtaDeadlinesPage: () => import("../pages/FtaDeadlinesPage"),
  PartnersPage: () => import("../pages/PartnersPage"),
};

/**
 * Client-side route-level code splitting: every secondary route is dynamically
 * imported via React.lazy so ONLY the Homepage, Navbar, and Footer live in the
 * initial `/` mobile bundle.
 */
export const CLIENT_LAZY_PAGES: RoutePageRegistry = {
  SmallBusinessTaxReliefPage: React.lazy(loaders.SmallBusinessTaxReliefPage),
  DifcDtecAccountingPage: React.lazy(loaders.DifcDtecAccountingPage),
  SharjahShamsTaxPage: React.lazy(loaders.SharjahShamsTaxPage),
  DividendsAuditPage: React.lazy(loaders.DividendsAuditPage),
  ServicesPage: React.lazy(loaders.ServicesPage),
  CompanySetupPage: React.lazy(loaders.CompanySetupPage),
  PricingPage: React.lazy(loaders.PricingPage),
  WhyChooseUsPage: React.lazy(loaders.WhyChooseUsPage),
  AboutPage: React.lazy(loaders.AboutPage),
  TermsPage: React.lazy(loaders.TermsPage),
  PrivacyPolicyPage: React.lazy(loaders.PrivacyPolicyPage),
  BlogsPage: React.lazy(loaders.BlogsPage),
  BlogDetailPage: React.lazy(loaders.BlogDetailPage),
  TestimonialsPage: React.lazy(loaders.TestimonialsPage),
  FaqsPage: React.lazy(loaders.FaqsPage),
  ContactPage: React.lazy(loaders.ContactPage),
  TaxPlannerPage: React.lazy(loaders.TaxPlannerPage),
  ServiceDetailPage: React.lazy(loaders.ServiceDetailPage),
  VatPlannerPage: React.lazy(loaders.VatPlannerPage),
  FtaDeadlinesPage: React.lazy(loaders.FtaDeadlinesPage),
  PartnersPage: React.lazy(loaders.PartnersPage),
};

/**
 * On direct browser landing to a pre-rendered secondary route (e.g. `/pricing`),
 * resolves ONLY that single route's lazy chunk before `hydrateRoot` so SSR HTML
 * hydrates cleanly with zero Suspense fallback flash. Does nothing on `/`.
 */
export async function preloadInitialRouteChunk(rawPathname: string): Promise<void> {
  const path = (rawPathname || "/").split("?")[0].toLowerCase().replace(/\/+$/, "") || "/";
  if (path === "/" || path === "/home" || path === "/home.html" || path === "/index.html") {
    return;
  }

  let loader: (() => Promise<unknown>) | undefined;
  if (path === "/small-business-tax-relief") {
    loader = loaders.SmallBusinessTaxReliefPage;
  } else if (
    path === "/difc-dtec-accounting" ||
    path === "/dtec-accounting" ||
    path === "/accounting-services-in-dtec" ||
    path === "/tax-planning-difc" ||
    path === "/tax-planning-difc.html"
  ) {
    loader = loaders.DifcDtecAccountingPage;
  } else if (path === "/corporate-tax-sharjah-shams") {
    loader = loaders.SharjahShamsTaxPage;
  } else if (
    path === "/dividends-audit" ||
    path === "/dividends-audit-dubai" ||
    path === "/dividends-audit-uae"
  ) {
    loader = loaders.DividendsAuditPage;
  } else if (
    path === "/services/business-incorporation" ||
    path === "/services/business-incorporation-services" ||
    path === "/business-incorporation-services" ||
    path === "/business-incorporation" ||
    path.startsWith("/services/") ||
    path.startsWith("/service/")
  ) {
    loader = loaders.ServiceDetailPage;
  } else if (path === "/services") {
    loader = loaders.ServicesPage;
  } else if (path === "/company-setup") {
    loader = loaders.CompanySetupPage;
  } else if (path === "/pricing") {
    loader = loaders.PricingPage;
  } else if (path === "/partners") {
    loader = loaders.PartnersPage;
  } else if (
    path === "/uae-tax-planner" ||
    path === "/tax-planner" ||
    path === "/tax-calculator" ||
    path === "/calculator" ||
    path === "/corporate-tax-calculator" ||
    path === "/tax-savings" ||
    path === "/tax-savings-assessment"
  ) {
    loader = loaders.TaxPlannerPage;
  } else if (
    path === "/uae-vat-calculator" ||
    path === "/vat-calculator" ||
    path === "/vat-planner"
  ) {
    loader = loaders.VatPlannerPage;
  } else if (
    path === "/fta-deadlines" ||
    path === "/tax-deadlines" ||
    path === "/deadline-calculator"
  ) {
    loader = loaders.FtaDeadlinesPage;
  } else if (path === "/about") {
    loader = loaders.AboutPage;
  } else if (path === "/why-choose-us") {
    loader = loaders.WhyChooseUsPage;
  } else if (path === "/privacy-policy" || path === "/privacy") {
    loader = loaders.PrivacyPolicyPage;
  } else if (
    path === "/terms" ||
    path === "/terms-of-service" ||
    path === "/terms-and-conditions"
  ) {
    loader = loaders.TermsPage;
  } else if (path.startsWith("/blog/") || path.startsWith("/blogs/")) {
    loader = loaders.BlogDetailPage;
  } else if (path === "/blog" || path === "/blogs" || path === "/insights") {
    loader = loaders.BlogsPage;
  } else if (path === "/testimonials" || path === "/reviews") {
    loader = loaders.TestimonialsPage;
  } else if (path === "/faqs" || path === "/faq") {
    loader = loaders.FaqsPage;
  } else if (path === "/contact" || path === "/book-consultation") {
    loader = loaders.ContactPage;
  }

  if (loader) {
    await loader();
  }
}
