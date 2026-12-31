"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage, type Language } from "@/components/LanguageContext";
import { useGetProfileQuery } from "@/store/api/auth.api";

const languages: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हिं" },
  { code: "gu", label: "ગુ" },
];

export default function HomeNavbar() {
  const { lang, setLang } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data } = useGetProfileQuery();
  const user = data?.user;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Society360"
            className="h-10 w-10 object-contain"
          />
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Society<span className="text-emerald-600">360</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#features" className="transition-colors hover:text-slate-900">
            Features
          </a>
          <a href="#societies" className="transition-colors hover:text-slate-900">
            Societies
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-slate-900">
            How It Works
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 md:flex">
            {languages.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLang(item.code)}
                className={`cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                  lang === item.code
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pr-2 pl-1 sm:pr-3">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name || user.email}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
                </span>
              )}
              <span className="hidden text-xs font-semibold text-slate-700 sm:inline">
                {user.name || user.email}
              </span>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              {lang === "hi" ? "लॉगिन" : lang === "gu" ? "લોગિન" : "Login"}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="flex h-9 w-9 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 md:hidden"
          >
            <span
              className={`h-0.5 w-4 rounded-full bg-current transition-all duration-300 ${
                menuOpen ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`h-0.5 w-4 rounded-full bg-current transition-all duration-300 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-0.5 w-4 rounded-full bg-current transition-all duration-300 ${
                menuOpen ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile animated menu */}
      <div
        className={`overflow-hidden border-t border-slate-200/80 bg-white transition-all duration-300 md:hidden ${
          menuOpen ? "max-h-72 opacity-100" : "max-h-0 border-t-0 opacity-0"
        }`}
      >
        <div className="space-y-3 px-4 py-4">
          <nav className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            <a
              href="#features"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-2 py-1.5 hover:bg-slate-50"
            >
              Features
            </a>
            <a
              href="#societies"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-2 py-1.5 hover:bg-slate-50"
            >
              Societies
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-2 py-1.5 hover:bg-slate-50"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-slate-500">Language</span>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              {languages.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    lang === item.code
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
