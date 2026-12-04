import React from "react";
import { motion } from "motion/react";
import {
  Award,
  TrendingUp,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  ShieldCheck,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export interface WhyChooseUsGridProps {
  onBookCall?: (serviceTitle?: string) => void;
}

export const WhyChooseUsGrid: React.FC<WhyChooseUsGridProps> = ({ onBookCall }) => {
  const { language, isRTL } = useLanguage();
  const isAr = language === "ar";

  const pillars = [
    {
      id: "proficiency",
      icon: Award,
      titleEn: "Proficiency",
      titleAr: "الكفاءة والاعتماد",
      descEn: "Led by certified CAs, CPAs, and registered UAE Accounting & Tax Consultants with deep UAE audit experience.",
      descAr: "فريق من المحاسبين القانونيين (CA/CPA) والوكلاء الضريبيين المعتمدين لدى الهيئة.",
      badgeEn: "FTA Accredited",
      badgeAr: "معتمد رسمياً",
    },
    {
      id: "insights",
      icon: TrendingUp,
      titleEn: "Actionable Insights",
      titleAr: "رؤى مالية ذكية",
      descEn: "Monthly financial dashboards that pinpoint cash leaks, trim tax overhead, and boost profit margins.",
      descAr: "تقارير مالية دورية تكشف مواطن الهدر المالي وترفع هوامش أرباحك الصافية.",
      badgeEn: "Growth Focused",
      badgeAr: "توجيه النمو",
    },
    {
      id: "knowledge",
      icon: BookOpen,
      titleEn: "In-Depth Knowledge",
      titleAr: "معرفة قانونية شاملة",
      descEn: "Real-time compliance with latest FTA cabinet decisions, QFZP rulings, and corporate tax regulations.",
      descAr: "متابعة فورية لأحدث لوائح الهيئة الاتحادية وقرارات مجلس الوزراء وضريبة الشركات.",
      badgeEn: "100% Up to Date",
      badgeAr: "محدث باستمرار",
    },
    {
      id: "accuracy",
      icon: ShieldCheck,
      titleEn: "Uncompromising Accuracy",
      titleAr: "دقة متناهية بلا أخطاء",
      descEn: "Triple-checked review by senior audit managers to guarantee 100% FTA & IFRS compliance.",
      descAr: "مراجعة ثلاثية المستويات بإشراف مديري تدقيق لضمان الامتثال التام ومنع أي غرامات.",
      badgeEn: "99.4% Precision",
      badgeAr: "دقة 99.4%",
    },
    {
      id: "reliability",
      icon: Clock,
      titleEn: "Absolute Reliability",
      titleAr: "التزام ومواعيد مضمونة",
      descEn: "Dedicated client accountant on WhatsApp and phone with guaranteed SLA delivery times.",
      descAr: "محاسب خاص متاح دائماً عبر الواتساب والهاتف مع التزام صارم بكافة المواعيد القانونية.",
      badgeEn: "Guaranteed SLAs",
      badgeAr: "مواعيد مضمونة",
    },
    {
      id: "automation",
      icon: Cpu,
      titleEn: "Cloud Automation",
      titleAr: "أتمتة سحابية متقدمة",
      descEn: "Cut 80% of paperwork with live bank feeds, digital receipts, and Zoho / Xero / QuickBooks sync.",
      descAr: "ربط رقمي مباشر مع Zoho وXero وتغذية بنكية آلية تلغي 80% من المعاملات الورقية.",
      badgeEn: "Zero Paperwork",
      badgeAr: "أنظمة بلا أوراق",
    },
  ];

  return (
    <section id="why-choose-us" className="py-20 sm:py-24 bg-white relative overflow-hidden border-t border-slate-200/80 scroll-mt-20 sm:scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[2px] bg-gold-500" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-gold-600">
                {isAr ? "لماذا تختار دياس للمحاسبة؟" : "Why Choose Dias Accounting"}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-950 tracking-tight">
              {isAr
                ? "ركائز التميز الست التي تميز خدماتنا"
                : "6 Core Pillars of Institutional Excellence"}
            </h2>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed max-w-md">
            {isAr
              ? "خبرة محاسبية معتمدة، دقة تدقيق صارمة، وأتمتة سحابية تضمن الامتثال الضريبي الكامل لشركتك."
              : "Certified expertise, multi-tier audit accuracy, and automated cloud workflows that safeguard your UAE enterprise."}
          </p>
        </div>

        {/* Crisp 6 Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className="bg-slate-50/70 hover:bg-white rounded-2xl p-7 border border-slate-200/80 hover:border-gold-400 transition-all duration-200 hover:shadow-md flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-navy-950 group-hover:bg-gold-500 group-hover:border-gold-500 transition-colors shadow-2xs">
                      <Icon className="w-4 h-4 text-navy-900 group-hover:text-navy-950" />
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-slate-400">
                      <span className="text-gold-600">0{idx + 1}.</span>
                      <span>·</span>
                      <span className="uppercase tracking-wider text-slate-500">
                        {isAr ? pillar.badgeAr : pillar.badgeEn}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-bold text-navy-950 mb-2 group-hover:text-gold-700 transition-colors">
                    {isAr ? pillar.titleAr : pillar.titleEn}
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {isAr ? pillar.descAr : pillar.descEn}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/70 flex items-center gap-2 text-xs font-semibold text-slate-500 group-hover:text-navy-950 transition-colors">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{isAr ? "معايير IFRS والامتثال الضريبي" : "IFRS & FTA Audit Standard"}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Streamlined Bottom Action Bar */}
        <div className="mt-10 bg-gradient-to-br from-[#F8FAFC] via-[#FFFFFF] to-[#F8FAFC] rounded-2xl p-6 sm:p-8 text-[#0D1B2A] border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#0D1B2A]">
              {isAr ? "جاهز لضمان الامتثال المالي والضريبي لشركتك؟" : "Ready for Flawless UAE Financial & Tax Compliance?"}
            </h4>
            <p className="text-xs text-[#475569]">
              {isAr
                ? "احصل على تدقيق مجاني ومراجعة محاسبية تمهيدية مع مستشارنا المعتمد."
                : "Schedule a complimentary 30-minute diagnostic consultation with a senior UAE tax partner."}
            </p>
          </div>

          <button
            onClick={() => {
              if (onBookCall) {
                onBookCall();
              } else {
                const el = document.getElementById("contact");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="shrink-0 bg-[#1B4332] hover:bg-[#143326] text-white font-display font-bold py-3 px-5 rounded-xl shadow-xs transition-all flex items-center gap-2 text-xs cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <span>{isAr ? "تحدث مع مستشار معتمد الآن" : "Speak with an Advisor"}</span>
            <ArrowRight className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} />
          </button>
        </div>

      </div>
    </section>
  );
};

export const WhyChooseUs = WhyChooseUsGrid;
export default WhyChooseUsGrid;
