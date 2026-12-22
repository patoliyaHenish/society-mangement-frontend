"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthRedirect from "@/components/AuthRedirect";
import {
  LanguageProvider,
  useLanguage,
  type Language,
} from "@/components/LanguageContext";
import { directoryData } from "@/components/SocietyDirectory";
import { maskName } from "@/components/HomeDetailsDialog";

const pageTranslations: Record<
  Language,
  {
    back: string;
    title: string;
    allLabel: string;
    streetPrefix: string;
    paidLabel: string;
    remainingLabel: string;
    transferFeeLabel: string;
    residentNameLabel: string;
    amountLabel: string;
    paymentModeLabel: string;
    payNow: string;
    cancel: string;
    modes: string[];
  }
> = {
  en: {
    back: "Back to Home",
    title: "Transfer Fee Directory",
    allLabel: "All",
    streetPrefix: "Street",
    paidLabel: "Paid",
    remainingLabel: "Remaining",
    transferFeeLabel: "Transfer Fee",
    residentNameLabel: "Resident Name",
    amountLabel: "Transfer Fee Amount",
    paymentModeLabel: "Payment Mode",
    payNow: "Pay Now",
    cancel: "Cancel",
    modes: ["Online", "Cash"],
  },
  hi: {
    back: "होम पर वापस जाएं",
    title: "ट्रांसफर फीस डायरेक्टरी",
    allLabel: "सभी",
    streetPrefix: "गली",
    paidLabel: "भुगतान किया गया",
    remainingLabel: "बाकी",
    transferFeeLabel: "ट्रांसफर फीस",
    residentNameLabel: "निवासी का नाम",
    amountLabel: "ट्रांसफर फीस राशि",
    paymentModeLabel: "भुगतान का माध्यम",
    payNow: "अभी भुगतान करें",
    cancel: "रद्द करें",
    modes: ["ऑनलाइन (Online)", "नकद (Cash)"],
  },
  gu: {
    back: "હોમ પર પાછા જાઓ",
    title: "ટ્રાન્સફર ફી ડિરેક્ટરી",
    allLabel: "બધા",
    streetPrefix: "શેરી નં",
    paidLabel: "ચૂકવેલ",
    remainingLabel: "બાકી",
    transferFeeLabel: "ટ્રાન્સફર ફી",
    residentNameLabel: "રહેવાસીનું નામ",
    amountLabel: "ટ્રાન્સફર ફી રકમ",
    paymentModeLabel: "ચુકવણીની રીત",
    payNow: "અત્યારે ચૂકવો",
    cancel: "રદ કરો",
    modes: ["ઓનલાઈન (Online)", "રોકડ (Cash)"],
  },
};

function TransferFeeContent() {
  const { lang } = useLanguage();
  const [societySlug, setSocietySlug] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("society");
    if (s) setSocietySlug(s);
  }, []);

  const backHref = societySlug ? `/${societySlug}` : "/";
  const t = pageTranslations[lang];
  const [selectedStreetId, setSelectedStreetId] = useState<number | "all">(
    "all"
  );
  const [collapsedStreets, setCollapsedStreets] = useState<
    Record<number, boolean>
  >({});
  const [paidHomeNos, setPaidHomeNos] = useState<Record<string, boolean>>({});
  const [selectedHome, setSelectedHome] = useState<{
    streetId: number;
    homeNo: string;
    residentName: string;
    isPaid?: boolean;
    paidDate?: string;
  } | null>(null);
  const [paymentMode, setPaymentMode] = useState<string>("UPI");
  const [paymentModeDropdownOpen, setPaymentModeDropdownOpen] = useState(false);

  const allFlatsCount = directoryData.reduce(
    (sum, street) => sum + street.flats.length,
    0
  );

  const streetsToRender =
    selectedStreetId === "all"
      ? directoryData
      : [
          directoryData.find((s) => s.id === selectedStreetId) ??
            directoryData[0],
        ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AuthRedirect />
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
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
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {t.back}
        </Link>

        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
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
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
              />
            </svg>
          </span>
          <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
            {t.title}
          </h1>
        </div>

        {/* Wing / Street Filter Tabs */}
        <div className="mb-5 flex gap-2.5 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedStreetId("all")}
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all ${
              selectedStreetId === "all"
                ? "border-slate-800 bg-slate-800 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:border-amber-400"
            }`}
          >
            <span>{t.allLabel}</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                selectedStreetId === "all"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {allFlatsCount}
            </span>
          </button>

          {directoryData.map((street) => {
            const isActive = street.id === selectedStreetId;
            return (
              <button
                key={street.id}
                type="button"
                onClick={() => setSelectedStreetId(street.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? "border-slate-800 bg-slate-800 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-amber-400"
                }`}
              >
                <span>
                  {t.streetPrefix} {street.id}
                </span>
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {street.flats.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Streets & Homes Transfer Fee Status */}
        <div className="space-y-5">
          {streetsToRender.map((street) => {
            const isCollapsed = Boolean(collapsedStreets[street.id]);
            return (
              <section
                key={street.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-800 px-4 py-3 text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold sm:text-base">
                      {t.streetPrefix} {street.id}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedStreets((prev) => ({
                          ...prev,
                          [street.id]: !prev[street.id],
                        }))
                      }
                      aria-expanded={!isCollapsed}
                      aria-label={`${t.streetPrefix} ${street.id}`}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                      <svg
                        aria-hidden="true"
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isCollapsed ? "-rotate-90" : "rotate-0"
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
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {t.paidLabel}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      {t.remainingLabel}
                    </span>
                  </div>
                </div>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                    isCollapsed
                      ? "grid-rows-[0fr] opacity-0"
                      : "grid-rows-[1fr] opacity-100"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-4">
                      {street.flats.map((flat) => {
                        const isPaid =
                          flat.status === "paid" ||
                          Boolean(paidHomeNos[flat.homeNo]);
                        return (
                          <button
                            key={flat.homeNo}
                            type="button"
                            onClick={() => {
                              setPaymentMode(t.modes[0]);
                              setPaymentModeDropdownOpen(false);
                              setSelectedHome({
                                streetId: street.id,
                                homeNo: flat.homeNo,
                                residentName: flat.residentName,
                                isPaid,
                                paidDate: isPaid ? "15/12/2026" : undefined,
                              });
                            }}
                            className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center transition-all ${
                              isPaid
                                ? "cursor-default border-emerald-400 bg-emerald-100/70"
                                : "cursor-pointer border-rose-400 bg-rose-100/70 hover:shadow-md active:scale-[0.98]"
                            }`}
                          >
                            <span className="text-sm font-bold text-slate-900">
                              {flat.homeNo} / {t.streetPrefix} {street.id}
                            </span>
                            <span className="mt-0.5 text-[11px] font-medium text-slate-600">
                              {t.transferFeeLabel}
                            </span>
                            <span
                              className={`mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white ${
                                isPaid ? "bg-emerald-600" : "bg-rose-600"
                              }`}
                            >
                              {isPaid ? t.paidLabel : t.remainingLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {/* Transfer Fee Payment Dialog */}
      {selectedHome && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="transfer-fee-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedHome(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2
                id="transfer-fee-dialog-title"
                className="text-lg font-bold text-slate-900"
              >
                {t.streetPrefix} {selectedHome.streetId} • {selectedHome.homeNo}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedHome(null)}
                aria-label={t.cancel}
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

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPaidHomeNos((prev) => ({
                  ...prev,
                  [selectedHome.homeNo]: true,
                }));
                setSelectedHome(null);
              }}
              className="space-y-4 p-5"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.residentNameLabel}
                </p>
                <p className="mt-0.5 text-base font-semibold text-slate-900">
                  {maskName(selectedHome.residentName)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.amountLabel}
                </p>
                <p
                  className={`mt-0.5 text-xl font-bold ${
                    (selectedHome as { isPaid?: boolean }).isPaid
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  ₹5,000
                </p>
              </div>

              {(selectedHome as { isPaid?: boolean }).isPaid ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm">
                  <p className="font-semibold text-emerald-800">
                    {t.paidLabel}
                  </p>
                  <p className="mt-1 text-xs font-medium text-emerald-700">
                    Paid Date:{" "}
                    <span className="font-bold">
                      {(selectedHome as { paidDate?: string }).paidDate ||
                        "15/12/2026"}
                    </span>
                  </p>
                </div>
              ) : (
                <div className="relative">
                <label className="block text-xs font-medium text-slate-500">
                  {t.paymentModeLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setPaymentModeDropdownOpen((prev) => !prev)}
                  className="mt-1.5 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm font-medium text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <span className="truncate text-slate-900">{paymentMode}</span>
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${paymentModeDropdownOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {paymentModeDropdownOpen && (
                  <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <ul className="max-h-48 overflow-y-auto py-1">
                      {t.modes.map((mode) => (
                        <li key={mode}>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentMode(mode);
                              setPaymentModeDropdownOpen(false);
                            }}
                            className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-emerald-50 ${
                              paymentMode === mode
                                ? "bg-emerald-50 font-semibold text-emerald-700"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{mode}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedHome(null)}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.cancel}
                </button>
                {!(selectedHome as { isPaid?: boolean }).isPaid && (
                  <button
                    type="submit"
                    className="flex-1 cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    {t.payNow}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TransferFeePage() {
  return (
    <LanguageProvider>
      <TransferFeeContent />
    </LanguageProvider>
  );
}
