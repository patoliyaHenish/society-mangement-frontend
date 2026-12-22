"use client";

import Link from "next/link";
import { useLanguage, type Language } from "@/components/LanguageContext";

const translations: Record<
  Language,
  {
    title: string;
    address: string;
    languageLabel: string;
  }
> = {
  en: {
    title: "Kumkum Residency",
    address: "Kamrej, Surat, Gujarat",
    languageLabel: "Language",
  },
  hi: {
    title: "कुमकुम रेजीडेंसी",
    address: "कामरेज, सूरत, गुजरात",
    languageLabel: "भाषा",
  },
  gu: {
    title: "કુમકુમ રેસીડેન્સી",
    address: "કામરેજ, સુરત, ગુજરાત",
    languageLabel: "ભાષા",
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

export default function Navbar() {
  const { lang, setLang } = useLanguage();

  const t = translations[lang];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        {/* Top Tagline Bar */}
        <div className="bg-slate-900 px-4 py-1 text-center text-xs font-semibold tracking-wider text-white">
          Society360
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand: Title & Address */}
          <Link
            href="/"
            className="flex min-w-0 flex-1 flex-col items-center text-center transition-transform duration-300 hover:scale-105"
          >
            <span className="animate-pulse truncate bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-700 bg-clip-text text-xl font-bold tracking-tight text-transparent sm:text-2xl">
              {t.title}
            </span>
            <span className="flex items-center justify-center gap-1 truncate text-xs text-slate-500 sm:text-sm">
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 21s-6-5.686-6-10a6 6 0 1112 0c0 4.314-6 10-6 10z"
                />
                <circle cx="12" cy="11" r="2.2" />
              </svg>
              <span className="truncate">{t.address}</span>
            </span>
          </Link>
        </div>
      </header>

      {/* Non-sticky Language Switcher Bar Below Navbar */}
      <div className="border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6 lg:px-8">
        <div
          role="group"
          aria-label={t.languageLabel}
          className="mx-auto grid max-w-7xl grid-cols-3 gap-2"
        >
          {languageOptions.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => setLang(option.code)}
              className={`rounded-xl border py-1.5 text-xs font-semibold transition-all ${lang === option.code ? option.activeClass : option.idleClass
                }`}
            >
              {option.fullName}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
