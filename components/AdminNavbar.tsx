"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  useChangePasswordMutation,
  useLogoutMutation,
  type User,
} from "@/store/api/auth.api";
import SearchableSelect from "@/components/SearchableSelect";
import AnimatedModal from "@/components/AnimatedModal";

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
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();
  const [changePwdOpen, setChangePwdOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error(
        lang === "hi"
          ? "सभी फ़ील्ड आवश्यक हैं"
          : lang === "gu"
            ? "બધા ફીલ્ડ જરૂરી છે"
            : "All fields are required"
      );
      return;
    }
    if (newPassword.length < 6) {
      toast.error(
        lang === "hi"
          ? "नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए"
          : lang === "gu"
            ? "નવો પાસવર્ડ ઓછામાં ઓછા 6 અક્ષરોનો હોવો જોઈએ"
            : "New password must be at least 6 characters"
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(
        lang === "hi"
          ? "नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते"
          : lang === "gu"
            ? "નવો પાસવર્ડ અને કન્ફર્મ પાસવર્ડ મેળ ખાતા નથી"
            : "New password and confirm password do not match"
      );
      return;
    }
    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      }).unwrap();
      toast.success(
        lang === "hi"
          ? "पासवर्ड सफलतापूर्वक बदल दिया गया"
          : lang === "gu"
            ? "પાસવર્ડ સફળતાપૂર્વક બદલાયો"
            : "Password changed successfully"
      );
      setChangePwdOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
          lang === "hi"
          ? "पासवर्ड बदलने में विफल"
          : lang === "gu"
            ? "પાસવર્ડ બદલવામાં નિષ્ફળ"
            : "Failed to change password";
      toast.error(msg);
    }
  };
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
        {/* Mobile: Icon-only language dropdown */}
        <div ref={langMenuRef} className="relative sm:hidden">
          <button
            type="button"
            onClick={() => setLangMenuOpen((prev) => !prev)}
            aria-label="Change language"
            className="flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-base transition-colors hover:bg-slate-100"
          >
            <span>🌐</span>
            <svg
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${langMenuOpen ? "rotate-180" : ""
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
          {langMenuOpen && (
            <div className="absolute right-0 z-50 mt-2 w-36 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
              {[
                { label: "English", value: "en" },
                { label: "हिन्दी", value: "hi" },
                { label: "ગુજરાતી", value: "gu" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onLangChange(opt.value as AdminLang);
                    setLangMenuOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center rounded-md px-3 py-2 text-left text-xs font-semibold transition-colors ${lang === opt.value
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop: Full language dropdown */}
        <div className="hidden w-32 sm:block">
          <SearchableSelect
            searchable={false}
            value={lang}
            options={[
              { label: "🌐 English", value: "en" },
              { label: "🌐 हिन्दी", value: "hi" },
              { label: "🌐 ગુજરાતી", value: "gu" },
            ]}
            onChange={(val) => onLangChange(val as AdminLang)}
          />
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
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${profileOpen ? "rotate-180" : ""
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
              <Link
                href="/admin/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-md border-b border-slate-100 px-2.5 py-2 transition-colors hover:bg-slate-50"
              >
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
              </Link>
              <Link
                href="/admin/profile"
                onClick={() => setProfileOpen(false)}
                className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                {lang === "hi" ? "प्रोफ़ाइल" : lang === "gu" ? "પ્રોફાઇલ" : "Profile"}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setChangePwdOpen(true);
                }}
                className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                  />
                </svg>
                {lang === "hi" ? "पासवर्ड बदलें" : lang === "gu" ? "પાસવર્ડ બદલો" : "Change Password"}
              </button>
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

      <AnimatedModal
        open={changePwdOpen}
        onClose={() => setChangePwdOpen(false)}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              {lang === "hi"
                ? "पासवर्ड बदलें"
                : lang === "gu"
                  ? "પાસવર્ડ બદલો"
                  : "Change Password"}
            </h2>
            <button
              type="button"
              onClick={() => setChangePwdOpen(false)}
              className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi"
                  ? "वर्तमान पासवर्ड"
                  : lang === "gu"
                    ? "વર્તમાન પાસવર્ડ"
                    : "Current Password"}
              </label>
              <div className="relative mt-1">
                <input
                  type={showCurrent ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 pr-10 text-sm outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-400 hover:text-slate-600"
                  aria-label={showCurrent ? "Hide password" : "Show password"}
                >
                  {showCurrent ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi"
                  ? "नया पासवर्ड"
                  : lang === "gu"
                    ? "નવો પાસવર્ડ"
                    : "New Password"}
              </label>
              <div className="relative mt-1">
                <input
                  type={showNew ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 pr-10 text-sm outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-400 hover:text-slate-600"
                  aria-label={showNew ? "Hide password" : "Show password"}
                >
                  {showNew ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi"
                  ? "नया पासवर्ड पुष्टि करें"
                  : lang === "gu"
                    ? "નવા પાસવર્ડની પુષ્ટિ કરો"
                    : "Confirm New Password"}
              </label>
              <div className="relative mt-1">
                <input
                  type={showConfirm ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 pr-10 text-sm outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-400 hover:text-slate-600"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setChangePwdOpen(false)}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {lang === "hi" ? "रद्द करें" : lang === "gu" ? "રદ કરો" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={isChangingPassword}
                className="cursor-pointer rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {isChangingPassword
                  ? lang === "hi"
                    ? "सहेजा जा रहा है..."
                    : lang === "gu"
                      ? "સાચવી રહ્યું છે..."
                      : "Saving..."
                  : lang === "hi"
                    ? "पासवर्ड अपडेट करें"
                    : lang === "gu"
                      ? "પાસવર્ડ અપડેટ કરો"
                      : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </header>
  );
}
