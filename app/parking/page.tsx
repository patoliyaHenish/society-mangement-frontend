"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthRedirect from "@/components/AuthRedirect";
import { LanguageProvider, useLanguage, type Language } from "@/components/LanguageContext";
import { directoryData } from "@/components/SocietyDirectory";
import { maskName, maskPhone } from "@/components/HomeDetailsDialog";
import { downloadReceiptPdf } from "@/lib/downloadReceiptPdf";

interface ParkingSlot {
  id: string;
  label: string;
  type: "two" | "four";
  status: "empty" | "filled";
  bookedBy?: string;
}

const parkingSlots: ParkingSlot[] = [
  { id: "P-01", label: "P-01", type: "two", status: "filled", bookedBy: "101" },
  { id: "P-02", label: "P-02", type: "two", status: "empty" },
  { id: "P-03", label: "P-03", type: "two", status: "empty" },
  { id: "P-04", label: "P-04", type: "two", status: "filled", bookedBy: "202" },
  { id: "P-05", label: "P-05", type: "two", status: "empty" },
  { id: "P-06", label: "P-06", type: "two", status: "filled", bookedBy: "301" },
  { id: "P-07", label: "P-07", type: "four", status: "filled", bookedBy: "104" },
  { id: "P-08", label: "P-08", type: "four", status: "empty" },
  { id: "P-09", label: "P-09", type: "four", status: "empty" },
  { id: "P-10", label: "P-10", type: "four", status: "filled", bookedBy: "204" },
  { id: "P-11", label: "P-11", type: "four", status: "empty" },
  { id: "P-12", label: "P-12", type: "four", status: "filled", bookedBy: "401" },
];

const pageTranslations: Record<
  Language,
  {
    back: string;
    title: string;
    societyLabel: string;
    homeNoLabel: string;
    residentNameLabel: string;
    phoneLabel: string;
    fromDateLabel: string;
    toDateLabel: string;
    vehicleNoLabel: string;
    vehicleTypeLabel: string;
    editBtn: string;
    removeBtn: string;
    downloadReceiptBtn: string;
    receiptTitle: string;
    paymentModeLabel: string;
    paymentModes: string[];
    priceLabel: string;
    totalPaymentLabel: string;
    perDayLabel: string;
    vehicleTypes: string[];
    submit: string;
    success: string;
    spacesTitle: string;
    emptyLabel: string;
    filledLabel: string;
    selectedLabel: string;
    selectSlotHint: string;
  }
> = {
  en: {
    back: "Back to Home",
    title: "Book / Register Parking",
    societyLabel: "Society",
    homeNoLabel: "Select Your Home No",
    residentNameLabel: "Resident Name",
    phoneLabel: "Phone Number",
    fromDateLabel: "From Date",
    toDateLabel: "To Date",
    vehicleNoLabel: "Vehicle Number",
    vehicleTypeLabel: "Vehicle Type",
    editBtn: "Edit",
    removeBtn: "Remove",
    downloadReceiptBtn: "Download Receipt (PDF)",
    receiptTitle: "Parking Booking Receipt",
    paymentModeLabel: "Payment Mode",
    paymentModes: ["Online", "Cash"],
    priceLabel: "Price",
    totalPaymentLabel: "Total Payment",
    perDayLabel: "/ day",
    vehicleTypes: ["Two-Wheeler", "Four-Wheeler"],
    submit: "Submit Your Request",
    success: "Parking request submitted successfully!",
    spacesTitle: "Parking Space Availability",
    emptyLabel: "Available",
    filledLabel: "Booked",
    selectedLabel: "Selected",
    selectSlotHint: "Tap an empty slot to select it",
  },
  hi: {
    back: "होम पर वापस जाएं",
    title: "पार्किंग बुक / रजिस्टर करें",
    societyLabel: "सोसायटी",
    homeNoLabel: "अपना घर नंबर चुनें",
    residentNameLabel: "निवासी का नाम",
    phoneLabel: "फ़ोन नंबर",
    fromDateLabel: "शुरुआती तारीख",
    toDateLabel: "अंतिम तारीख",
    vehicleNoLabel: "वाहन नंबर",
    vehicleTypeLabel: "वाहन का प्रकार",
    editBtn: "संपादित करें",
    removeBtn: "हटाएं",
    downloadReceiptBtn: "रसीद डाउनलोड करें (PDF)",
    receiptTitle: "पार्किंग बुकिंग रसीद",
    paymentModeLabel: "भुगतान का माध्यम",
    paymentModes: ["ऑनलाइन (Online)", "नकद (Cash)"],
    priceLabel: "मूल्य",
    totalPaymentLabel: "कुल भुगतान",
    perDayLabel: "/ दिन",
    vehicleTypes: ["टू-व्हीलर (Two-Wheeler)", "फोर-व्हीलर (Four-Wheeler)"],
    submit: "अपना अनुरोध सबमिट करें",
    success: "पार्किंग अनुरोध सफलतापूर्वक सबमिट हो गया!",
    spacesTitle: "पार्किंग स्थान उपलब्धता",
    emptyLabel: "उपलब्ध",
    filledLabel: "बुक",
    selectedLabel: "चयनित",
    selectSlotHint: "चुनने के लिए खाली स्लॉट पर टैप करें",
  },
  gu: {
    back: "હોમ પર પાછા જાઓ",
    title: "પાર્કિંગ બુક / રજીસ્ટર કરો",
    societyLabel: "સોસાયટી",
    homeNoLabel: "તમારો ઘર નંબર પસંદ કરો",
    residentNameLabel: "રહેવાસીનું નામ",
    phoneLabel: "ફોન નંબર",
    fromDateLabel: "શરૂઆતની તારીખ",
    toDateLabel: "અંતિમ તારીખ",
    vehicleNoLabel: "વાહન નંબર",
    vehicleTypeLabel: "વાહનનો પ્રકાર",
    editBtn: "ફેરફાર કરો",
    removeBtn: "કાઢી નાખો",
    downloadReceiptBtn: "રસીદ ડાઉનલોડ કરો (PDF)",
    receiptTitle: "પાર્કિંગ બુકિંગ રસીદ",
    paymentModeLabel: "ચુકવણીની રીત",
    paymentModes: ["ઓનલાઈન (Online)", "રોકડ (Cash)"],
    priceLabel: "કિંમત",
    totalPaymentLabel: "કુલ ચુકવણી",
    perDayLabel: "/ દિવસ",
    vehicleTypes: ["ટુ-વ્હીલર (Two-Wheeler)", "ફોર-વ્હીલર (Four-Wheeler)"],
    submit: "તમારી વિનંતી સબમિટ કરો",
    success: "પાર્કિંગ વિનંતી સફળતાપૂર્વક મોકલવામાં આવી છે!",
    spacesTitle: "પાર્કિંગ જગ્યા ઉપલબ્ધતા",
    emptyLabel: "ઉપલબ્ધ",
    filledLabel: "બુક",
    selectedLabel: "પસંદ કરેલ",
    selectSlotHint: "પસંદ કરવા માટે ખાલી સ્લોટ પર ટૅપ કરો",
  },
};

function ParkingBookingContent() {
  const { lang } = useLanguage();
  const t = pageTranslations[lang];

  const [homeNo, setHomeNo] = useState("");
  const [homeDropdownOpen, setHomeDropdownOpen] = useState(false);
  const [homeSearch, setHomeSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [vehicleTypeIdx, setVehicleTypeIdx] = useState<0 | 1>(0);
  const [vehicleTypeDropdownOpen, setVehicleTypeDropdownOpen] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);
  const [spacesExpanded, setSpacesExpanded] = useState(true);
  const [paymentModeIdx, setPaymentModeIdx] = useState<0 | 1>(0);
  const [paymentModeDropdownOpen, setPaymentModeDropdownOpen] = useState(false);
  const [societySlug, setSocietySlug] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("society");
    if (s) setSocietySlug(s);
  }, []);

  const backHref = societySlug ? `/${societySlug}` : "/";
  const societyName = societySlug
    ? societySlug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : "";

  const selectedVehicleType = t.vehicleTypes[vehicleTypeIdx];
  const hasSelectedInputs = Boolean(homeNo || fromDate || toDate || vehicleNo);

  const filteredSlots = parkingSlots.filter((slot) =>
    vehicleTypeIdx === 0 ? slot.type === "two" : slot.type === "four"
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AuthRedirect />
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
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
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          {t.back}
        </Link>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 bg-slate-800 px-5 py-4 text-white">
            <h1 className="text-center text-lg font-bold">{t.title}</h1>
          </div>

          {submitted ? (
            <div className="space-y-4 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                {t.success}
              </p>
              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs">
                {societyName && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.societyLabel}:
                    </span>
                    <span className="font-bold text-slate-900">{societyName}</span>
                  </div>
                )}
                {homeNo && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-slate-500">
                        {t.homeNoLabel}:
                      </span>
                      <span className="font-bold text-slate-900">{homeNo}</span>
                    </div>
                    {(() => {
                      const flat = directoryData
                        .flatMap((s) => s.flats)
                        .find((f) => f.homeNo === homeNo);
                      return flat ? (
                        <>
                          <div className="flex justify-between gap-2">
                            <span className="font-semibold text-slate-500">
                              {t.residentNameLabel}:
                            </span>
                            <span className="font-bold text-slate-900">
                              {maskName(flat.residentName)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="font-semibold text-slate-500">
                              {t.phoneLabel}:
                            </span>
                            <span className="font-bold text-slate-900">
                              {maskPhone(flat.mobile)}
                            </span>
                          </div>
                        </>
                      ) : null;
                    })()}
                  </>
                )}
                {fromDate && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.fromDateLabel}:
                    </span>
                    <span className="font-bold text-slate-900">{fromDate}</span>
                  </div>
                )}
                {toDate && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.toDateLabel}:
                    </span>
                    <span className="font-bold text-slate-900">{toDate}</span>
                  </div>
                )}
                {vehicleNo && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.vehicleNoLabel}:
                    </span>
                    <span className="font-bold text-slate-900">{vehicleNo}</span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="font-semibold text-slate-500">
                    {t.vehicleTypeLabel}:
                  </span>
                  <span className="font-bold text-slate-900">
                    {t.vehicleTypes[vehicleTypeIdx] || "—"}
                  </span>
                </div>
                {selectedSlotId && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.selectedLabel}:
                    </span>
                    <span className="font-bold text-emerald-700">
                      {selectedSlotId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="font-semibold text-slate-500">
                    {t.paymentModeLabel}:
                  </span>
                  <span className="font-bold text-slate-900">
                    {t.paymentModes[paymentModeIdx] || "—"}
                  </span>
                </div>
                {(() => {
                  const rate = vehicleTypeIdx === 0 ? 50 : 100;
                  const days =
                    fromDate && toDate
                      ? Math.max(
                          1,
                          Math.round(
                            (new Date(toDate).getTime() -
                              new Date(fromDate).getTime()) /
                              (1000 * 60 * 60 * 24)
                          ) + 1
                        )
                      : 1;
                  return (
                    <div className="flex justify-between gap-2 border-t border-slate-200 pt-1.5">
                      <span className="font-semibold text-slate-700">
                        {t.totalPaymentLabel}:
                      </span>
                      <span className="font-bold text-emerald-700">
                        ₹{(rate * days).toLocaleString("en-IN")}
                      </span>
                    </div>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={() => {
                  const matchedFlat = directoryData
                    .flatMap((s) => s.flats)
                    .find((f) => f.homeNo === homeNo);
                  const rows = [
                    ...(societyName ? [[t.societyLabel, societyName]] : []),
                    [t.homeNoLabel, homeNo || "—"],
                    ...(matchedFlat ? [[t.residentNameLabel, maskName(matchedFlat.residentName)]] : []),
                    [t.phoneLabel, maskPhone(matchedFlat?.mobile)],
                    [t.fromDateLabel, fromDate || "—"],
                    [t.toDateLabel, toDate || "—"],
                    [t.vehicleNoLabel, vehicleNo || "—"],
                    [t.vehicleTypeLabel, t.vehicleTypes[vehicleTypeIdx] || "—"],
                    [t.selectedLabel, selectedSlotId || "—"],
                    [t.paymentModeLabel, t.paymentModes[paymentModeIdx] || "—"],
                    [
                      t.totalPaymentLabel,
                      `₹${(
                        (vehicleTypeIdx === 0 ? 50 : 100) *
                        (fromDate && toDate
                          ? Math.max(
                              1,
                              Math.round(
                                (new Date(toDate).getTime() -
                                  new Date(fromDate).getTime()) /
                                  (1000 * 60 * 60 * 24)
                              ) + 1
                            )
                          : 1)
                      ).toLocaleString("en-IN")}`,
                    ],
                  ];
                  downloadReceiptPdf({
                    filename: `parking-booking-receipt${societySlug ? `-${societySlug}` : ""}.pdf`,
                    title: t.receiptTitle,
                    subtitle: t.success,
                    rows: rows.map(([label, value]) => ({ label, value })),
                  });
                }}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                {t.downloadReceiptBtn}
              </button>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.editBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setHomeNo("");
                    setFromDate("");
                    setToDate("");
                    setVehicleNo("");
                    setSelectedSlotId("");
                  }}
                  className="flex-1 cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  {t.removeBtn}
                </button>
              </div>
              <Link
                href={backHref}
                className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {t.back}
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="space-y-4 p-5"
            >
              {/* Home No Searchable Dropdown */}
              <div className="relative">
                <label className="block text-xs font-medium text-slate-600">
                  {t.homeNoLabel}
                </label>
                <input
                  type="text"
                  required
                  value={homeNo}
                  onChange={() => {}}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-0 opacity-0"
                />
                <button
                  type="button"
                  onClick={() => setHomeDropdownOpen((prev) => !prev)}
                  className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <span className={homeNo ? "text-slate-900" : "text-slate-400"}>
                    {homeNo || t.homeNoLabel}
                  </span>
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 text-slate-400 transition-transform ${homeDropdownOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {!homeDropdownOpen && homeNo && (() => {
                  const selectedFlat = directoryData
                    .flatMap((street) => street.flats)
                    .find((flat) => flat.homeNo === homeNo);
                  return selectedFlat ? (
                    <div className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                      <p className="text-xs font-medium text-emerald-700">
                        {t.residentNameLabel}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {maskName(selectedFlat.residentName)}
                      </p>
                    </div>
                  ) : null;
                })()}

                {homeDropdownOpen && (
                  <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <div className="border-b border-slate-100 p-2">
                      <input
                        type="text"
                        value={homeSearch}
                        onChange={(e) => setHomeSearch(e.target.value)}
                        placeholder="Search..."
                        autoFocus
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <ul className="max-h-40 overflow-y-auto py-1">
                      {directoryData
                        .flatMap((street) => street.flats)
                        .filter((flat) =>
                          flat.homeNo
                            .toLowerCase()
                            .includes(homeSearch.trim().toLowerCase())
                        )
                        .map((flat) => (
                          <li key={flat.homeNo}>
                            <button
                              type="button"
                              onClick={() => {
                                setHomeNo(flat.homeNo);
                                setHomeDropdownOpen(false);
                                setHomeSearch("");
                              }}
                              className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-emerald-50 ${
                                homeNo === flat.homeNo
                                  ? "bg-emerald-50 font-semibold text-emerald-700"
                                  : "text-slate-700"
                              }`}
                            >
                              <span>{flat.homeNo}</span>
                            </button>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.fromDateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={fromDate}
                    onChange={(e) => {
                      setFromDate(e.target.value);
                      if (toDate && e.target.value > toDate) {
                        setToDate(e.target.value);
                      }
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.toDateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    min={fromDate || undefined}
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Vehicle No */}
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.vehicleNoLabel}
                </label>
                <input
                  type="text"
                  required
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value)}
                  placeholder="GJ-05-AB-1234"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Vehicle Type */}
              <div className="relative">
                <label className="block text-xs font-medium text-slate-600">
                  {t.vehicleTypeLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setVehicleTypeDropdownOpen((prev) => !prev)}
                  className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <span className="truncate text-slate-900">
                    {selectedVehicleType}
                  </span>
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${vehicleTypeDropdownOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {vehicleTypeDropdownOpen && (
                  <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <ul className="max-h-48 overflow-y-auto py-1">
                      {t.vehicleTypes.map((type, idx) => (
                        <li key={type}>
                          <button
                            type="button"
                            onClick={() => {
                              setVehicleTypeIdx(idx as 0 | 1);
                              setSelectedSlotId("");
                              setVehicleTypeDropdownOpen(false);
                            }}
                            className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-emerald-50 ${
                              vehicleTypeIdx === idx
                                ? "bg-emerald-50 font-semibold text-emerald-700"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{type}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Empty & Filled Parking Spaces (shown when user selects input) */}
              {hasSelectedInputs && (
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <button
                    type="button"
                    onClick={() => setSpacesExpanded((prev) => !prev)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 bg-slate-800 px-4 py-3 text-left text-white"
                  >
                    <div>
                      <h2 className="text-sm font-bold">
                        {t.spacesTitle}
                      </h2>
                      <p className="text-[11px] text-slate-300">{t.selectSlotHint}</p>
                      <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-200">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                          {t.emptyLabel}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                          {t.filledLabel}
                        </span>
                      </div>
                    </div>
                    <svg
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-slate-300 transition-transform duration-200 ${spacesExpanded ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {spacesExpanded && (
                  <>
                  <div className="grid grid-cols-3 gap-2.5 p-3.5 sm:grid-cols-4">
                    {filteredSlots.map((slot) => {
                      const isFilled = slot.status === "filled";
                      const isSelected = selectedSlotId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={isFilled}
                          onClick={() => setSelectedSlotId(isSelected ? "" : slot.id)}
                          className={`relative flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-all ${
                            isFilled
                              ? "cursor-not-allowed border-rose-300 bg-rose-100/80 text-rose-800 opacity-80"
                              : isSelected
                                ? "cursor-pointer border-emerald-600 bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/40"
                                : "cursor-pointer border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                          }`}
                        >
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white/25 text-white"
                            >
                              <svg
                                className="h-2.5 w-2.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={3}
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </span>
                          )}
                          <span className="text-sm font-bold">{slot.label}</span>
                          <span
                            className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isFilled
                                ? "bg-rose-600 text-white"
                                : isSelected
                                  ? "bg-white/20 text-white"
                                  : "bg-emerald-600 text-white"
                            }`}
                          >
                            {isFilled
                              ? t.filledLabel
                              : isSelected
                                ? t.selectedLabel
                                : t.emptyLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  </>
                  )}
                </section>
              )}

              {/* Payment Mode */}
              <div className="relative">
                <label className="block text-xs font-medium text-slate-600">
                  {t.paymentModeLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setPaymentModeDropdownOpen((prev) => !prev)}
                  className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <span className="truncate text-slate-900">
                    {t.paymentModes[paymentModeIdx]}
                  </span>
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
                      {t.paymentModes.map((mode, idx) => (
                        <li key={mode}>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentModeIdx(idx as 0 | 1);
                              setPaymentModeDropdownOpen(false);
                            }}
                            className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-emerald-50 ${
                              paymentModeIdx === idx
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

              {/* Price & Total Payment */}
              {(() => {
                const rate = vehicleTypeIdx === 0 ? 50 : 100;
                const days =
                  fromDate && toDate
                    ? Math.max(
                        1,
                        Math.round(
                          (new Date(toDate).getTime() -
                            new Date(fromDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                        ) + 1
                      )
                    : 1;
                return (
                  <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-600">{t.priceLabel}</span>
                      <span className="font-semibold text-slate-800">
                        ₹{rate} {t.perDayLabel} × {days}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-emerald-200 pt-1.5 text-sm">
                      <span className="font-bold text-slate-800">{t.totalPaymentLabel}</span>
                      <span className="font-bold text-emerald-700">
                        ₹{(rate * days).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                {t.submit}
              </button>
            </form>
          )}
        </div>

      </main>
    </div>
  );
}

export default function ParkingPage() {
  return (
    <LanguageProvider>
      <ParkingBookingContent />
    </LanguageProvider>
  );
}
