"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";

interface NoticeItem {
  id: number;
  date: string;
  title: string;
  description: string;
}

const actionTranslations: Record<
  Language,
  {
    vadi: string;
    parking: string;
    notice: string;
    noticeModalTitle: string;
    close: string;
    notices: NoticeItem[];
  }
> = {
  en: {
    vadi: "Vadi",
    parking: "Parking",
    notice: "Notice",
    noticeModalTitle: "Notice Board",
    close: "Close",
    notices: [
      {
        id: 1,
        date: "15 Dec, 2026",
        title: "Monthly Maintenance Due",
        description:
          "Please pay your monthly society maintenance before the 20th of this month to avoid late fees.",
      },
      {
        id: 2,
        date: "12 Dec, 2026",
        title: "Water Tank Cleaning",
        description:
          "Overhead water tank cleaning is scheduled on Sunday from 10:00 AM to 2:00 PM. Please store water in advance.",
      },
      {
        id: 3,
        date: "08 Dec, 2026",
        title: "Parking Sticker Verification",
        description:
          "All residents are requested to display their society parking sticker on two-wheelers and four-wheelers.",
      },
    ],
  },
  hi: {
    vadi: "वाडी",
    parking: "पार्किंग",
    notice: "सूचना",
    noticeModalTitle: "नोटिस बोर्ड",
    close: "बंद करें",
    notices: [
      {
        id: 1,
        date: "15 Dec, 2026",
        title: "मासिक मेंटेनेंस भुगतान",
        description:
          "कृपया विलंब शुल्क से बचने के लिए इस महीने की 20 तारीख से पहले अपना मासिक मेंटेनेंस जमा करें।",
      },
      {
        id: 2,
        date: "12 Dec, 2026",
        title: "पानी की टंकी की सफाई",
        description:
          "रविवार सुबह 10:00 बजे से दोपहर 2:00 बजे तक पानी की टंकी की सफाई होगी। कृपया पहले से पानी भरकर रखें।",
      },
      {
        id: 3,
        date: "08 Dec, 2026",
        title: "पार्किंग स्टिकर जांच",
        description:
          "सभी निवासियों से अनुरोध है कि अपने दोपहिया और चारपहिया वाहनों पर सोसायटी का पार्किंग स्टिकर लगाएं।",
      },
    ],
  },
  gu: {
    vadi: "વાડી",
    parking: "પાર્કિંગ",
    notice: "નોટિસ",
    noticeModalTitle: "નોટિસ બોર્ડ",
    close: "બંધ કરો",
    notices: [
      {
        id: 1,
        date: "15 Dec, 2026",
        title: "માસિક મેઇન્ટેનન્સ ભરવા બાબત",
        description:
          "લેટ ફીથી બચવા માટે કૃપા કરીને આ મહિનાની 20 તારીખ પહેલાં તમારું માસિક મેઇન્ટેનન્સ ભરો.",
      },
      {
        id: 2,
        date: "12 Dec, 2026",
        title: "પાણીની ટાંકીની સફાઈ",
        description:
          "રવિવારે સવારે 10:00 થી બપોરે 2:00 વાગ્યા સુધી પાણીની ટાંકીની સફાઈ રહેશે. કૃપા કરીને અગાઉથી પાણી ભરી રાખવું.",
      },
      {
        id: 3,
        date: "08 Dec, 2026",
        title: "પાર્કિંગ સ્ટિકર ચકાસણી",
        description:
          "તમામ રહેવાસીઓને વિનંતી છે કે પોતાના ટુ-વ્હીલર અને ફોર-વ્હીલર પર સોસાયટીનું પાર્કિંગ સ્ટિકર લગાવવું.",
      },
    ],
  },
};

export default function ActionButtons() {
  const { lang } = useLanguage();
  const [noticeOpen, setNoticeOpen] = useState(false);
  const t = actionTranslations[lang];

  const cardClass =
    "flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-4 text-slate-800 shadow-xs transition-all hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700 active:scale-[0.98]";

  return (
    <>
      <section aria-label="Quick actions" className="mt-6">
        <div className="grid grid-cols-3 gap-3">
          <Link href="#vadi" className={cardClass}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </span>
            <span className="text-sm font-semibold">{t.vadi}</span>
          </Link>

          <Link href="#parking" className={cardClass}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <rect x="4" y="4" width="16" height="16" rx="3" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 16V8h3.5a2.5 2.5 0 010 5H10"
                />
              </svg>
            </span>
            <span className="text-sm font-semibold">{t.parking}</span>
          </Link>

          <button
            type="button"
            onClick={() => setNoticeOpen((prev) => !prev)}
            aria-expanded={noticeOpen}
            className={`${cardClass} ${
              noticeOpen
                ? "border-emerald-400 bg-emerald-50/70 text-emerald-700"
                : ""
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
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
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </span>
            <span className="text-sm font-semibold">{t.notice}</span>
          </button>
        </div>
      </section>

      {/* Inline Notice Board Drawer */}
      {noticeOpen && (
        <section
          aria-label={t.noticeModalTitle}
          className="mt-4 rounded-2xl border border-slate-200 bg-white shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {t.noticeModalTitle}
            </h2>
            <button
              type="button"
              onClick={() => setNoticeOpen(false)}
              aria-label={t.close}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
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

          <div className="space-y-3 p-4 sm:p-5">
            {t.notices.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-amber-200 bg-amber-50/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-2xs">
                    {item.date}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
