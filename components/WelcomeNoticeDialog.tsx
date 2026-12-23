"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";
import AdvertisementBox from "@/components/AdvertisementBox";

const dialogTranslations: Record<
  Language,
  {
    badge: string;
    title: string;
    message: string;
    highlight: string;
    close: string;
    button: string;
    next: string;
    prev: string;
    slide2Title: string;
    slide2Message: string;
    slide3Title: string;
    slide3Message: string;
  }
> = {
  en: {
    badge: "Notice Board",
    title: "Kumkum Residency — Society Update",
    message:
      "Annual General Meeting & Festival Celebration planning will be held this Sunday at 6:00 PM in the Society Vadi.",
    highlight: "All residents are kindly requested to attend on time.",
    close: "Close",
    button: "Got it",
    next: "Next",
    prev: "Back",
    slide2Title: "Society Garden & Vadi Renovation",
    slide2Message:
      "New seating benches and evening lighting have been installed in the Society Garden for all residents.",
    slide3Title: "Society Awareness & Community Video",
    slide3Message:
      "Watch this helpful video for all Kumkum Residency residents.",
  },
  hi: {
    badge: "नोटिस बोर्ड",
    title: "कुमकुम रेजीडेंसी — सोसायटी सूचना",
    message:
      "वार्षिक आम बैठक और उत्सव आयोजन की चर्चा इस रविवार शाम 6:00 बजे सोसायटी वाडी में होगी।",
    highlight: "सभी निवासियों से समय पर उपस्थित रहने का अनुरोध है।",
    close: "बंद करें",
    button: "ठीक है",
    next: "अगला",
    prev: "पिछला",
    slide2Title: "सोसायटी गार्डन और वाडी नवीनीकरण",
    slide2Message:
      "सभी निवासियों के लिए सोसायटी गार्डन में नई बेंच और शाम की रोशनी लगाई गई है।",
    slide3Title: "सोसायटी जागरूकता और समुदाय वीडियो",
    slide3Message:
      "कुमकुम रेजीडेंसी के सभी निवासियों के लिए यह उपयोगी वीडियो देखें।",
  },
  gu: {
    badge: "નોટિસ બોર્ડ",
    title: "કુમકુમ રેસીડેન્સી — સોસાયટી સૂચના",
    message:
      "વાર્ષિક સામાન્ય સભા અને ઉત્સવ આયોજનની બેઠક આ રવિવારે સાંજે 6:00 વાગ્યે સોસાયટી વાડીમાં રાખવામાં આવી છે.",
    highlight: "તમામ રહેવાસીઓને સમયસર હાજર રહેવા વિનંતી છે.",
    close: "બંધ કરો",
    button: "સમજાયું",
    next: "આગળ",
    prev: "પાછળ",
    slide2Title: "સોસાયટી ગાર્ડન અને વાડી નવીનીકરણ",
    slide2Message:
      "તમામ રહેવાસીઓ માટે સોસાયટી ગાર્ડનમાં નવી બેન્ચ અને સાંજની લાઇટિંગ લગાવવામાં આવી છે.",
    slide3Title: "સોસાયટી જાગૃતિ અને સમુદાય વિડિઓ",
    slide3Message:
      "કુમકુમ રેસીડેન્સીના તમામ રહેવાસીઓ માટે આ ઉપયોગી વિડિઓ જુઓ.",
  },
};

const languageOptions: {
  code: Language;
  label: string;
  fullName: string;
  activeClass: string;
  idleClass: string;
}[] = [
    {
      code: "en",
      label: "EN",
      fullName: "English",
      activeClass:
        "border-transparent bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm",
      idleClass:
        "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
    },
    {
      code: "hi",
      label: "हि",
      fullName: "हिन्दी",
      activeClass:
        "border-transparent bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm",
      idleClass:
        "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
    },
    {
      code: "gu",
      label: "ગુ",
      fullName: "ગુજરાતી",
      activeClass:
        "border-transparent bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-sm",
      idleClass:
        "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100",
    },
  ];

function speakText(text: string, lang: Language, onFinish: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const targetLang =
    lang === "hi" ? "hi-IN" : lang === "gu" ? "gu-IN" : "en-IN";
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang;

  const voices = window.speechSynthesis.getVoices();
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(lang)) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en"));

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.onend = onFinish;
  utterance.onerror = onFinish;
  window.speechSynthesis.speak(utterance);
}

export function GeneralNoticeBanner() {
  const { lang } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const t = dialogTranslations[lang];
  const noticeContent = dialogTranslations.gu;

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [lang]);

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    setSpeaking(true);
    speakText(
      `${noticeContent.title}. ${noticeContent.message} ${noticeContent.highlight}`,
      "gu",
      () => setSpeaking(false)
    );
  };

  return (
    <section
      id="notice-board"
      aria-label={t.badge}
      className="relative mb-5 overflow-hidden rounded-2xl p-[2px] shadow-xs"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-full animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,#34d399,#fbbf24,#2dd4bf,#34d399)]"
      />
      <div className="relative rounded-[14px] bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/90 p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] sm:text-sm"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            {t.badge}
            <svg
              aria-hidden="true"
              className={`h-4 w-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""
                }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleSpeak}
            aria-label={speaking ? "Stop reading notice" : "Read notice aloud"}
            title={speaking ? "Stop" : "Listen"}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${speaking
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 5L6 9H2v6h4l5 4V5z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"
              />
            </svg>
          </button>
        </div>
        {expanded && (
          <>
            <h2 className="mt-2 text-sm font-bold text-slate-900 sm:text-base">
              {t.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {noticeContent.message}
            </p>
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
              {noticeContent.highlight}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export default function WelcomeNoticeDialog() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(true);
  const [visible, setVisible] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const touchStartX = useRef<number | null>(null);
  const wasOpen = useRef(true);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setVisible(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (wasOpen.current && !open) {
      wasOpen.current = false;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
      }
      const downTimer = window.setTimeout(() => {
        window.scrollTo({ top: 120, behavior: "smooth" });
      }, 200);

      const upTimer = window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 800);

      return () => {
        window.clearTimeout(downTimer);
        window.clearTimeout(upTimer);
      };
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const slideTimer = window.setInterval(() => {
      setActiveSlide((prev) => ((prev + 1) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6);
    }, 7000);

    return () => window.clearInterval(slideTimer);
  }, [open]);

  useEffect(() => {
    if (open) return;

    const tryReopen = () => {
      if (!document.querySelector('[role="dialog"]')) {
        setOpen(true);
      }
    };

    let clickCount = 0;
    const reopenTimer = window.setTimeout(tryReopen, 30000);

    const handleDocumentClick = () => {
      if (document.querySelector('[role="dialog"]')) return;
      clickCount += 1;
      if (clickCount >= 5) {
        tryReopen();
      }
    };

    document.addEventListener("click", handleDocumentClick);

    return () => {
      window.clearTimeout(reopenTimer);
      document.removeEventListener("click", handleDocumentClick);
    };
  }, [open]);

  if (!open) return null;

  const t = dialogTranslations[lang];
  const noticeContent = dialogTranslations.gu;

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    setSpeaking(true);
    speakText(
      `${noticeContent.title}. ${noticeContent.message} ${noticeContent.highlight}`,
      "gu",
      () => setSpeaking(false)
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-notice-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"
        }`}
      onClick={() => setOpen(false)}
    >
      <div
        className={`relative w-full max-w-md overflow-hidden rounded-3xl p-[2.5px] shadow-[0_0_32px_rgba(16,185,129,0.45)] transition-all duration-300 ease-out ${visible
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-4 scale-95 opacity-0"
          }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-full animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,#34d399,#fbbf24,#2dd4bf,#34d399)]"
        />
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/90">
          <div className="relative flex items-center justify-between gap-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-5 py-4 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 animate-pulse items-center justify-center rounded-full bg-white/20">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </span>
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold tracking-wide">
                {t.badge}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Speak Button */}
              <button
                type="button"
                onClick={handleSpeak}
                aria-label={speaking ? "Stop reading notice" : "Read notice aloud"}
                title={speaking ? "Stop" : "Listen"}
                className={`rounded-lg p-1.5 transition-colors ${speaking
                  ? "bg-white text-emerald-700"
                  : "text-white/85 hover:bg-white/15 hover:text-white"
                  }`}
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 5L6 9H2v6h4l5 4V5z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"
                  />
                </svg>
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.close}
                className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div
            className="p-5"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = touchStartX.current - e.changedTouches[0].clientX;
              if (diff > 40) {
                setActiveSlide((prev) =>
                  prev < 3 ? ((prev + 1) as 0 | 1 | 2 | 3) : prev
                );
              }
              if (diff < -40) {
                setActiveSlide((prev) =>
                  prev > 0 ? ((prev - 1) as 0 | 1 | 2 | 3) : prev
                );
              }
              touchStartX.current = null;
            }}
          >
            {/* Language Switcher */}
            <div
              role="group"
              aria-label="Language"
              className="mb-4 grid grid-cols-3 gap-2"
            >
              {languageOptions.map((option) => (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => setLang(option.code)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition-all ${lang === option.code ? option.activeClass : option.idleClass
                    }`}
                >
                  {option.fullName}
                </button>
              ))}
            </div>

            {activeSlide === 0 ? (
              <>
                <h2
                  id="welcome-notice-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {t.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {noticeContent.message}
                </p>
                <p className="mt-3 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
                  {noticeContent.highlight}
                </p>
              </>
            ) : activeSlide === 1 ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=800&q=80"
                  alt={t.slide2Title}
                  className="h-64 w-full object-cover"
                />
              </div>
            ) : activeSlide === 2 ? (
              <div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=800&q=80"
                    alt={t.slide2Title}
                    className="h-44 w-full object-cover"
                  />
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {t.slide2Title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {t.slide2Message}
                </p>
              </div>
            ) : activeSlide === 3 ? (
              <div className="space-y-3">
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800 ring-1 ring-amber-300/60">
                  {lang === "hi" ? "विज्ञापन" : lang === "gu" ? "જાહેરાત" : "Ad"}
                </span>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  {lang === "hi"
                    ? "श्रीजी डेयरी और फ्रेश मार्ट"
                    : lang === "gu"
                      ? "શ્રીજી ડેરી અને ફ્રેશ માર્ટ"
                      : "Shreeji Dairy & Fresh Mart"}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  {lang === "hi"
                    ? "ताजा दूध, पनीर, दही और दैनिक किराना हर सुबह आपके घर तक पहुंचाया जाता है।"
                    : lang === "gu"
                      ? "તાજું દૂધ, પનીર, દહીં અને દૈનિક કરિયાણું દરરોજ સવારે તમારા ઘરે પહોંચાડવામાં આવે છે."
                      : "Fresh milk, paneer, curd, and daily groceries delivered to your doorstep every morning."}
                </p>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
                  {lang === "hi"
                    ? "फ्री होम डिलीवरी • कॉल करें: 98250 11223"
                    : lang === "gu"
                      ? "ફ્રી હોમ ડિલિવરી • કૉલ કરો: 98250 11223"
                      : "Free Home Delivery • Call: 98250 11223"}
                </div>
              </div>
            ) : activeSlide === 4 ? (
              <div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                  <video
                    src="/timer.mp4"
                    controls
                    playsInline
                    className="aspect-video w-full"
                  />
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {t.slide3Title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {t.slide3Message}
                </p>
              </div>
            ) : activeSlide === 5 ? (
              <div>
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                  <iframe
                    src="https://www.youtube.com/embed/3AxBl2XDXuw"
                    title={t.slide3Title}
                    width="100%"
                    height="100%"
                    style={{ width: "100%", height: "100%" }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {t.slide3Title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {t.slide3Message}
                </p>
              </div>
            ) : activeSlide === 6 ? (
              <div className="space-y-3">
                <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-indigo-800 ring-1 ring-indigo-300/60">
                  {lang === "hi" ? "विज्ञापन" : lang === "gu" ? "જાહેરાત" : "Ad"}
                </span>
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80"
                    alt="Kamrej Dental & Eye Care Clinic"
                    className="h-40 w-full object-cover"
                  />
                </div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  {lang === "hi"
                    ? "कामरेज डेंटल एंड आई केयर क्लिनिक"
                    : lang === "gu"
                      ? "કામરેજ ડેન્ટલ અને આઈ કેર ક્લિનિક"
                      : "Kamrej Dental & Eye Care Clinic"}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  {lang === "hi"
                    ? "कुमकुम रेजीडेंसी के सदस्यों के लिए रूटीन चेकअप पर विशेष 20% की छूट।"
                    : lang === "gu"
                      ? "કુમકુમ રેસીડેન્સીના રહેવાસીઓ માટે રૂટિન ચેકઅપ પર ખાસ 20% ડિસ્કાઉન્ટ."
                      : "Exclusive 20% discount for Kumkum Residency members on routine checkups."}
                </p>
              </div>
            ) : activeSlide === 7 ? (
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                <iframe
                  src="https://www.youtube.com/embed/3AxBl2XDXuw"
                  title={t.slide3Title}
                  width="100%"
                  height="100%"
                  style={{ width: "100%", height: "100%" }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
            ) : activeSlide === 9 ? (
              <div className="space-y-3">
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800 ring-1 ring-emerald-300/60">
                  {lang === "hi" ? "विज्ञापन" : lang === "gu" ? "જાહેરાત" : "Ad"}
                </span>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-black">
                  <video
                    src="https://www.w3schools.com/html/mov_bbb.mp4"
                    controls
                    playsInline
                    muted
                    className="h-40 w-full object-cover"
                  />
                </div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  {lang === "hi"
                    ? "यहाँ अपने स्थानीय व्यवसाय का प्रचार करें"
                    : lang === "gu"
                      ? "અહીં તમારા સ્થાનિક વ્યવસાયનો પ્રચાર કરો"
                      : "Promote Your Local Business Here"}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  {lang === "hi"
                    ? "वीडियो, इमेज या टेक्स्ट विज्ञापन के साथ कुमकुम रेजीडेंसी के सभी निवासियों तक पहुँचें।"
                    : lang === "gu"
                      ? "વિડિયો, ઇમેજ અથવા ટેક્સ્ટ જાહેરાત દ્વારા કુમકુમ રેસીડેન્સીના તમામ રહેવાસીઓ સુધી પહોંચો."
                      : "Reach all residents of Kumkum Residency with video, image, or text ads."}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                <video
                  src="/timer.mp4"
                  controls
                  playsInline
                  className="aspect-video w-full"
                />
              </div>
            )}

            {/* Slide Dots & Navigation */}
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${activeSlide === idx
                      ? "w-5 bg-emerald-600"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                      }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {activeSlide > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveSlide((prev) => prev - 1)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.prev}
                  </button>
                )}
                {activeSlide < 9 && (
                  <button
                    type="button"
                    onClick={() => setActiveSlide((prev) => prev + 1)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    {t.next} →
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-4 w-full rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 active:scale-[0.99]"
            >
              {t.button}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
