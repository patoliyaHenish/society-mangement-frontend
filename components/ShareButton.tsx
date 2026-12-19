"use client";

import { useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";

const shareTranslations: Record<
  Language,
  {
    share: string;
    copied: string;
  }
> = {
  en: {
    share: "Share",
    copied: "Link copied!",
  },
  hi: {
    share: "शेयर करें",
    copied: "लिंक कॉपी हो गया!",
  },
  gu: {
    share: "શેર કરો",
    copied: "લિંક કૉપી થઈ!",
  },
};

export default function ShareButton() {
  const { lang } = useLanguage();
  const t = shareTranslations[lang];
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard not available
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={t.share}
      className="fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition-all hover:bg-slate-800 active:scale-95 sm:text-sm"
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
          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
        />
      </svg>
      <span>{copied ? t.copied : t.share}</span>
    </button>
  );
}
