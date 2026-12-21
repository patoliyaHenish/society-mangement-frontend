"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useLogoutMutation, type User } from "@/store/api/auth.api";

export type AdminLang = "en" | "hi" | "gu";

const languages: { code: AdminLang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हिं" },
  { code: "gu", label: "ગુ" },
];

const navbarTranslations: Record<
  AdminLang,
  { logout: string; loggingOut: string }
> = {
  en: { logout: "Logout", loggingOut: "Logging out..." },
  hi: { logout: "लॉगआउट", loggingOut: "लॉगआउट हो रहा है..." },
  gu: { logout: "લોગઆઉટ", loggingOut: "લોગઆઉટ થઈ રહ્યું છે..." },
};

interface AdminNavbarProps {
  user: User;
  lang: AdminLang;
  onLangChange: (lang: AdminLang) => void;
  onToggleSidebar: () => void;
}

export default function AdminNavbar({
  user,
  lang,
  onLangChange,
  onToggleSidebar,
}: AdminNavbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const t = navbarTranslations[lang] || navbarTranslations.en;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
      toast.success("Logged out successfully");
      window.location.href = "/login";
    } catch {
      toast.error("Failed to logout");
    }
  };

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="cursor-pointer rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 md:hidden"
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
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
        <span className="text-sm font-bold text-slate-800">Society360</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {languages.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => onLangChange(item.code)}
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

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pr-2.5 pl-1 transition-colors hover:bg-slate-100"
          >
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
            <svg
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                profileOpen ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {profileOpen && (
            <div className="absolute right-0 z-50 mt-2 w-52 rounded-md border border-slate-200 bg-white p-1.5 shadow-lg">
              <div className="flex items-center gap-2.5 border-b border-slate-100 px-2.5 py-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {user.name || "User"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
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
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                {isLoggingOut ? t.loggingOut : t.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
