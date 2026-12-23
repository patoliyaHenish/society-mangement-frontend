"use client";

import { useEffect, useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";

interface AdItem {
  id: string;
  format: "text" | "image" | "video";
  badge: string;
  highlight?: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  imageUrl?: string;
  videoUrl?: string;
}

const adTranslations: Record<Language, AdItem[]> = {
  en: [
    {
      id: "ad-business",
      format: "text",
      badge: "Sponsored • Text Ad",
      highlight: "Free Home Delivery",
      title: "Shreeji Dairy & Fresh Mart",
      subtitle:
        "Fresh milk, paneer, curd, and daily groceries delivered to your doorstep every morning.",
      cta: "Call: 98250 11223",
      href: "tel:9825011223",
    },
    {
      id: "ad-offer",
      format: "image",
      badge: "Sponsored • Image Ad",
      highlight: "20% OFF",
      title: "Kamrej Dental & Eye Care Clinic",
      subtitle:
        "Exclusive 20% discount for Kumkum Residency members on routine checkups.",
      cta: "Book Visit",
      href: "#advertisement",
      imageUrl: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "ad-booking",
      format: "video",
      badge: "Sponsored • Video Ad",
      title: "Promote Your Local Business Here",
      subtitle:
        "Reach all residents of Kumkum Residency with video, image, or text ads.",
      cta: "Book Ad Space",
      href: "#advertisement",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    },
  ],
  hi: [
    {
      id: "ad-business",
      format: "text",
      badge: "प्रायोजित • टेक्स्ट विज्ञापन",
      highlight: "फ्री होम डिलीवरी",
      title: "श्रीजी डेयरी और फ्रेश मार्ट",
      subtitle:
        "ताजा दूध, पनीर, दही और दैनिक किराना हर सुबह आपके घर तक पहुंचाया जाता है।",
      cta: "कॉल करें: 98250 11223",
      href: "tel:9825011223",
    },
    {
      id: "ad-offer",
      format: "image",
      badge: "प्रायोजित • इमेज विज्ञापन",
      highlight: "20% छूट",
      title: "कामरेज डेंटल एंड आई केयर क्लिनिक",
      subtitle:
        "कुमकुम रेजीडेंसी के सदस्यों के लिए रूटीन चेकअप पर विशेष 20% की छूट।",
      cta: "अपॉइंटमेंट लें",
      href: "#advertisement",
      imageUrl: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "ad-booking",
      format: "video",
      badge: "प्रायोजित • वीडियो विज्ञापन",
      title: "यहाँ अपने स्थानीय व्यवसाय का प्रचार करें",
      subtitle:
        "वीडियो, इमेज या टेक्स्ट विज्ञापन के साथ कुमकुम रेजीडेंसी के सभी निवासियों तक पहुँचें।",
      cta: "विज्ञापन बुक करें",
      href: "#advertisement",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    },
  ],
  gu: [
    {
      id: "ad-business",
      format: "text",
      badge: "પ્રાયોજિત • ટેક્સ્ટ જાહેરાત",
      highlight: "ફ્રી હોમ ડિલિવરી",
      title: "શ્રીજી ડેરી અને ફ્રેશ માર્ટ",
      subtitle:
        "તાજું દૂધ, પનીર, દહીં અને દૈનિક કરિયાણું દરરોજ સવારે તમારા ઘરે પહોંચાડવામાં આવે છે.",
      cta: "કૉલ કરો: 98250 11223",
      href: "tel:9825011223",
    },
    {
      id: "ad-offer",
      format: "image",
      badge: "પ્રાયોજિત • ઇમેજ જાહેરાત",
      highlight: "20% ડિસ્કાઉન્ટ",
      title: "કામરેજ ડેન્ટલ અને આઈ કેર ક્લિનિક",
      subtitle:
        "કુમકુમ રેસીડેન્સીના રહેવાસીઓ માટે રૂટિન ચેકઅપ પર ખાસ 20% ડિસ્કાઉન્ટ.",
      cta: "મુલાકાત બુક કરો",
      href: "#advertisement",
      imageUrl: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "ad-booking",
      format: "video",
      badge: "પ્રાયોજિત • વિડિયો જાહેરાત",
      title: "અહીં તમારા સ્થાનિક વ્યવસાયનો પ્રચાર કરો",
      subtitle:
        "વિડિયો, ઇમેજ અથવા ટેક્સ્ટ જાહેરાત દ્વારા કુમકુમ રેસીડેન્સીના તમામ રહેવાસીઓ સુધી પહોંચો.",
      cta: "જાહેરાત બુક કરો",
      href: "#advertisement",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    },
  ],
};

const formatStyles: Record<
  AdItem["format"],
  {
    wrapper: string;
    badge: string;
    highlight: string;
    cta: string;
  }
> = {
  text: {
    wrapper:
      "border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50",
    badge: "bg-emerald-100 text-emerald-800 ring-emerald-300/60",
    highlight: "bg-emerald-600 text-white",
    cta: "bg-emerald-600 text-white hover:bg-emerald-700",
  },
  image: {
    wrapper:
      "border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50",
    badge: "bg-indigo-100 text-indigo-800 ring-indigo-300/60",
    highlight: "bg-rose-600 text-white",
    cta: "bg-indigo-600 text-white hover:bg-indigo-700",
  },
  video: {
    wrapper:
      "border-dashed border-amber-300 bg-gradient-to-br from-amber-50 via-white to-orange-50",
    badge: "bg-amber-100 text-amber-800 ring-amber-300/60",
    highlight: "bg-amber-600 text-white",
    cta: "bg-slate-900 text-white hover:bg-slate-800",
  },
};

export default function AdvertisementBox() {
  const { lang } = useLanguage();
  const ads = adTranslations[lang];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ads.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [ads.length]);

  const currentAd = ads[activeIndex] ?? ads[0];
  const style = formatStyles[currentAd.format];

  return (
    <section aria-label={currentAd.badge} className="my-4">
      <div
        className={`relative overflow-hidden rounded-2xl border p-5 shadow-xs transition-all duration-300 sm:p-6 ${style.wrapper}`}
      >
        {currentAd.format === "image" && currentAd.imageUrl && (
          <div className="mb-4 overflow-hidden rounded-xl border border-slate-200">
            <img
              src={currentAd.imageUrl}
              alt={currentAd.title}
              className="h-44 w-full object-cover sm:h-52"
            />
          </div>
        )}

        {currentAd.format === "video" && currentAd.videoUrl && (
          <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-black">
            <video
              src={currentAd.videoUrl}
              controls
              playsInline
              muted
              className="h-44 w-full object-cover sm:h-52"
            />
          </div>
        )}

        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ${style.badge}`}
              >
                {currentAd.badge}
              </span>
              {currentAd.highlight && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.highlight}`}
                >
                  {currentAd.highlight}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              {currentAd.title}
            </h3>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              {currentAd.subtitle}
            </p>
          </div>

          <a
            href={currentAd.href}
            className={`inline-flex shrink-0 items-center justify-center rounded-xl px-4 py-2.5 text-xs font-semibold shadow-xs transition-colors sm:text-sm ${style.cta}`}
          >
            {currentAd.cta}
          </a>
        </div>

        {/* Carousel Dots */}
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {ads.map((ad, idx) => (
            <button
              key={ad.id}
              type="button"
              aria-label={`Show ad ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                idx === activeIndex
                  ? "w-5 bg-slate-800"
                  : "w-1.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
