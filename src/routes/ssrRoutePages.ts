/**
 * Synchronous page registry imported EXCLUSIVELY by `src/entry-server.tsx`
 * during build-time SSG prerendering (`vite build --ssr`).
 * NEVER imported into the client bundle.
 */
import type { RoutePageRegistry } from "./lazyRoutePages";
import { SmallBusinessTaxReliefPage } from "../pages/SmallBusinessTaxReliefPage";
import { DifcDtecAccountingPage } from "../pages/DifcDtecAccountingPage";
import { DubaiFreeZoneTaxPage } from "../pages/DubaiFreeZoneTaxPage";
import { SharjahShamsTaxPage } from "../pages/SharjahShamsTaxPage";
import { DividendsAuditPage } from "../pages/DividendsAuditPage";
import ServicesPage from "../pages/ServicesPage";
import CompanySetupPage from "../pages/CompanySetupPage";
import PricingPage from "../pages/PricingPage";
import WhyChooseUsPage from "../pages/WhyChooseUsPage";
import AboutPage from "../pages/AboutPage";
import TermsPage from "../pages/TermsPage";
import PrivacyPolicyPage from "../pages/PrivacyPolicyPage";
import BlogsPage from "../pages/BlogsPage";
import BlogDetailPage from "../pages/BlogDetailPage";
import TestimonialsPage from "../pages/TestimonialsPage";
import FaqsPage from "../pages/FaqsPage";
import ContactPage from "../pages/ContactPage";
import TaxPlannerPage from "../pages/TaxPlannerPage";
import ServiceDetailPage from "../pages/ServiceDetailPage";
import VatPlannerPage from "../pages/VatPlannerPage";
import FtaDeadlinesPage from "../pages/FtaDeadlinesPage";
import PartnersPage from "../pages/PartnersPage";

export const SSR_ROUTE_PAGES: RoutePageRegistry = {
  SmallBusinessTaxReliefPage,
  DifcDtecAccountingPage,
  DubaiFreeZoneTaxPage,
  SharjahShamsTaxPage,
  DividendsAuditPage,
  ServicesPage,
  CompanySetupPage,
  PricingPage,
  WhyChooseUsPage,
  AboutPage,
  TermsPage,
  PrivacyPolicyPage,
  BlogsPage,
  BlogDetailPage,
  TestimonialsPage,
  FaqsPage,
  ContactPage,
  TaxPlannerPage,
  ServiceDetailPage,
  VatPlannerPage,
  FtaDeadlinesPage,
  PartnersPage,
};
