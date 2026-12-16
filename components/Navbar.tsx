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

const languageOptions: { code: Language; label: string; fullName: string }[] = [
  { code: "en", label: "EN", fullName: "English" },
  { code: "hi", label: "हि", fullName: "हिन्दी" },
  { code: "gu", label: "ગુ", fullName: "ગુજરાતી" },
];

export default function Navbar() {
  const { lang, setLang } = useLanguage();

  const t = translations[lang];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Top Tagline Bar */}
      <div className="bg-slate-900 px-4 py-1 text-center text-xs font-semibold tracking-wider text-white">
        Society360
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand: Title & Address */}
        <Link href="/" className="flex min-w-0 flex-col">
          <span className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-xl">
            {t.title}
          </span>
          <span className="flex items-center gap-1 truncate text-xs text-slate-500 sm:text-sm">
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

        {/* Direct Language Switcher */}
        <div
          role="group"
          aria-label={t.languageLabel}
          className="flex shrink-0 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
        >
          {languageOptions.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => setLang(option.code)}
              title={option.fullName}
              aria-label={option.fullName}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-colors sm:px-2.5 ${
                lang === option.code
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
