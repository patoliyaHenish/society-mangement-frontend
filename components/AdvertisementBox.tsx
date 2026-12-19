"use client";

import { useLanguage, type Language } from "@/components/LanguageContext";

const adTranslations: Record<
  Language,
  {
    badge: string;
    title: string;
    subtitle: string;
    cta: string;
  }
> = {
  en: {
    badge: "Advertisement",
    title: "Promote Your Local Business Here",
    subtitle:
      "Reach all residents of Kumkum Residency. Contact the society committee to book this space.",
    cta: "Book Ad Space",
  },
  hi: {
    badge: "विज्ञापन",
    title: "यहाँ अपने स्थानीय व्यवसाय का प्रचार करें",
    subtitle:
      "कुमकुम रेजीडेंसी के सभी निवासियों तक पहुँचें। इस स्थान को बुक करने के लिए सोसाइटी कमेटी से संपर्क करें।",
    cta: "विज्ञापन बुक करें",
  },
  gu: {
    badge: "જાહેરાત",
    title: "અહીં તમારા સ્થાનિક વ્યવસાયનો પ્રચાર કરો",
    subtitle:
      "કુમકુમ રેસીડેન્સીના તમામ રહેવાસીઓ સુધી પહોંચો. આ જગ્યા બુક કરવા માટે સોસાયટી કમિટીનો સંપર્ક કરો.",
    cta: "જાહેરાત બુક કરો",
  },
};

export default function AdvertisementBox() {
  const { lang } = useLanguage();
  const t = adTranslations[lang];

  return (
    <section aria-label={t.badge} className="mt-4 pb-8">
      <div className="relative overflow-hidden rounded-2xl border border-dashed border-amber-300 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-5 shadow-xs sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800 ring-1 ring-amber-300/60">
              {t.badge}
            </span>
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              {t.title}
            </h3>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              {t.subtitle}
            </p>
          </div>

          <a
            href="#advertisement"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 sm:text-sm"
          >
            {t.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
