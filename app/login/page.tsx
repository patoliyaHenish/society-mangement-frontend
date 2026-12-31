"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import HomeNavbar from "@/components/HomeNavbar";
import AuthRedirect from "@/components/AuthRedirect";
import { LanguageProvider, useLanguage, type Language } from "@/components/LanguageContext";
import { useLoginMutation } from "@/store/api/auth.api";

const loginTranslations: Record<
  Language,
  {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    signIn: string;
    signingIn: string;
    backToHome: string;
    welcomePrefix: string;
    goToSociety: string;
    loginSuccess: string;
    loginFailed: string;
    serverError: string;
  }
> = {
  en: {
    title: "Welcome Back",
    subtitle: "Sign in to manage your society portal",
    emailLabel: "Email",
    emailPlaceholder: "Enter your email",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    signIn: "Sign In",
    signingIn: "Signing in...",
    backToHome: "Back to Home",
    welcomePrefix: "Welcome",
    goToSociety: "Go to Kumkum Residency",
    loginSuccess: "Login successful",
    loginFailed: "Login failed",
    serverError: "Unable to connect to server",
  },
  hi: {
    title: "वापस स्वागत है",
    subtitle: "अपने सोसायटी पोर्टल को प्रबंधित करने के लिए साइन इन करें",
    emailLabel: "ईमेल",
    emailPlaceholder: "अपना ईमेल दर्ज करें",
    passwordLabel: "पासवर्ड",
    passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
    showPassword: "पासवर्ड दिखाएं",
    hidePassword: "पासवर्ड छिपाएं",
    signIn: "साइन इन करें",
    signingIn: "साइन इन हो रहा है...",
    backToHome: "होम पर वापस जाएं",
    welcomePrefix: "स्वागत है",
    goToSociety: "कुमकुम रेजीडेंसी पर जाएं",
    loginSuccess: "लॉगिन सफल रहा",
    loginFailed: "लॉगिन विफल रहा",
    serverError: "सर्वर से कनेक्ट करने में असमर्थ",
  },
  gu: {
    title: "ફરીથી સ્વાગત છે",
    subtitle: "તમારા સોસાયટી પોર્ટલનું સંચાલન કરવા માટે સાઇન ઇન કરો",
    emailLabel: "ઈમેલ",
    emailPlaceholder: "તમારો ઈમેલ દાખલ કરો",
    passwordLabel: "પાસવર્ડ",
    passwordPlaceholder: "તમારો પાસવર્ડ દાખલ કરો",
    showPassword: "પાસવર્ડ બતાવો",
    hidePassword: "પાસવર્ડ છુપાવો",
    signIn: "સાઇન ઇન કરો",
    signingIn: "સાઇન ઇન થઈ રહ્યું છે...",
    backToHome: "હોમ પર પાછા જાઓ",
    welcomePrefix: "સ્વાગત છે",
    goToSociety: "કુમકુમ રેસીડેન્સી પર જાઓ",
    loginSuccess: "લોગિન સફળ રહ્યું",
    loginFailed: "લોગિન નિષ્ફળ રહ્યું",
    serverError: "સર્વર સાથે કનેક્ટ કરવામાં અસમર્થ",
  },
};

function LoginPageContent() {
  const { lang } = useLanguage();
  const t = loginTranslations[lang] || loginTranslations.en;
  const router = useRouter();
  const [login, { data, isLoading, error, reset }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    try {
      await login({ email: email.trim(), password }).unwrap();
      toast.success(t.loginSuccess);
      router.push("/admin/dashboard");
    } catch (err) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? lang === "en"
            ? (err as { data?: { message?: string } }).data?.message ||
              t.loginFailed
            : t.loginFailed
          : t.serverError;
      toast.error(msg);
    }
  };

  const errorMessage =
    error && "data" in error
      ? (error.data as { message?: string })?.message || t.loginFailed
      : error
        ? t.serverError
        : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AuthRedirect />
      <HomeNavbar />

      <main className="mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <img
              src="/logo.png"
              alt="Society360"
              className="mx-auto h-14 w-14 object-contain"
            />
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{t.subtitle}</p>
          </div>

          {data?.user ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
              <p className="text-sm font-semibold text-emerald-800">
                {t.welcomePrefix}, {data.user.name || data.user.email}!
              </p>
              <Link
                href="/kumkum"
                className="mt-3 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                {t.goToSociety}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {errorMessage && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {errorMessage}
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {t.emailLabel}
                </label>
                <input
                  id="email"
                  type="text"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) reset();
                  }}
                  placeholder={t.emailPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {t.passwordLabel}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) reset();
                    }}
                    placeholder={t.passwordPlaceholder}
                    className="w-full rounded-xl border border-slate-300 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.hidePassword : t.showPassword}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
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
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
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
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? t.signingIn : t.signIn}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-500">
            <Link href="/" className="font-semibold text-emerald-600 hover:underline">
              &larr; {t.backToHome}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <LanguageProvider>
      <LoginPageContent />
    </LanguageProvider>
  );
}
