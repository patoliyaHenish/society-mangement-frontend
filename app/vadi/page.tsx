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
    residentOption: string;
    otherOption: string;
    otherNameLabel: string;
    otherAddressLabel: string;
    otherPhoneLabel: string;
    homeNoLabel: string;
    residentNameLabel: string;
    dateLabel: string;
    slotLabel: string;
    purposeLabel: string;
    submit: string;
    success: string;
    slots: string[];
    calendarTitle: string;
    bookedLabel: string;
    availableLabel: string;
    allSlotsFree: string;
    bookedSlotsLabel: string;
  }
> = {
  en: {
    back: "Back to Home",
    title: "Vadi Booking Request",
    residentOption: "Resident",
    otherOption: "Other",
    otherNameLabel: "Full Name",
    otherAddressLabel: "Address",
    otherPhoneLabel: "Phone Number",
    homeNoLabel: "Home No",
    residentNameLabel: "Resident Name",
    dateLabel: "Booking Date",
    slotLabel: "Time Slot",
    purposeLabel: "Event / Purpose",
    submit: "Submit",
    success:
      "The society will check your request and let you know the further process.",
    slots: [
      "Morning to Afternoon (7 AM to 2 PM)",
      "Afternoon to Evening (2 PM to 10 PM)",
      "Whole Day (7 AM to 10 PM)",
    ],
    calendarTitle: "Calendar",
    bookedLabel: "Booked",
    availableLabel: "Available",
    allSlotsFree: "All slots are available on this date.",
    bookedSlotsLabel: "Booked Slot(s)",
  },
  hi: {
    back: "होम पर वापस जाएं",
    title: "वाडी बुकिंग अनुरोध",
    residentOption: "निवासी",
    otherOption: "अन्य",
    otherNameLabel: "पूरा नाम",
    otherAddressLabel: "पता",
    otherPhoneLabel: "फ़ोन नंबर",
    homeNoLabel: "होम नंबर",
    residentNameLabel: "निवासी का नाम",
    dateLabel: "बुकिंग की तारीख",
    slotLabel: "समय स्लॉट",
    purposeLabel: "कार्यक्रम / उद्देश्य",
    submit: "सबमिट करें",
    success:
      "सोसायटी आपके अनुरोध की जांच करेगी और आपको आगे की प्रक्रिया के बारे में सूचित करेगी।",
    slots: [
      "सुबह से दोपहर (7 AM से 2 PM)",
      "दोपहर से शाम (2 PM से 10 PM)",
      "पूरा दिन (7 AM से 10 PM)",
    ],
    calendarTitle: "कैलेंडर",
    bookedLabel: "बुक",
    availableLabel: "उपलब्ध",
    allSlotsFree: "इस तारीख पर सभी स्लॉट उपलब्ध हैं।",
    bookedSlotsLabel: "बुक किए गए स्लॉट",
  },
  gu: {
    back: "હોમ પર પાછા જાઓ",
    title: "વાડી બુકિંગ વિનંતી",
    residentOption: "રહેવાસી",
    otherOption: "અન્ય",
    otherNameLabel: "પૂરું નામ",
    otherAddressLabel: "સરનામું",
    otherPhoneLabel: "ફોન નંબર",
    homeNoLabel: "હોમ નંબર",
    residentNameLabel: "રહેવાસીનું નામ",
    dateLabel: "બુકિંગ તારીખ",
    slotLabel: "સમય સ્લોટ",
    purposeLabel: "પ્રસંગ / હેતુ",
    submit: "સબમિટ",
    success:
      "સોસાયટી તમારી વિનંતીની તપાસ કરશે અને તમને આગળની પ્રક્રિયા વિશે જાણ કરશે.",
    slots: [
      "સવારથી બપોર (7 AM થી 2 PM)",
      "બપોરથી સાંજ (2 PM થી 10 PM)",
      "આખો દિવસ (7 AM થી 10 PM)",
    ],
    calendarTitle: "કેલેન્ડર",
    bookedLabel: "બુક",
    availableLabel: "ઉપલબ્ધ",
    allSlotsFree: "આ તારીખે બધા સ્લોટ ઉપલબ્ધ છે.",
    bookedSlotsLabel: "બુક થયેલ સ્લોટ",
  },
};

const sampleBookings: Record<number, number[]> = {
  5: [0],
  12: [2],
  19: [0, 1],
  24: [1],
};

function VadiBookingContent() {
  const { lang } = useLanguage();
  const t = pageTranslations[lang];

  const [bookerType, setBookerType] = useState<"resident" | "other">(
    "resident"
  );
  const [homeNo, setHomeNo] = useState("");
  const [homeDropdownOpen, setHomeDropdownOpen] = useState(false);
  const [homeSearch, setHomeSearch] = useState("");
  const [slotIdx, setSlotIdx] = useState(0);
  const [slotDropdownOpen, setSlotDropdownOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(2026, 0, 1)
  );
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    const now = new Date();
    setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDay(now.getDate());
  }, []);

  const selectedSlot = t.slots[slotIdx] ?? t.slots[0];
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const monthLabel = calendarMonth.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
  const selectedDaySlots = sampleBookings[selectedDay] ?? [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AuthRedirect />
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        <Link
          href="/"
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

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-800 px-5 py-4 text-white">
            <h1 className="text-lg font-bold">{t.title}</h1>
            <button
              type="button"
              onClick={() => {
                const next = !showCalendar;
                setShowCalendar(next);
                if (next) {
                  setTimeout(() => {
                    document
                      .getElementById("vadi-calendar")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }, 50);
                }
              }}
              aria-expanded={showCalendar}
              aria-label={t.calendarTitle}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/25"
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>{t.calendarTitle}</span>
            </button>
          </div>

          {submitted ? (
            <div className="space-y-4 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg
                  aria-hidden="true"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="text-sm leading-relaxed font-medium text-slate-700">
                {t.success}
              </p>
              <Link
                href="/"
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
              {/* Resident / Other Toggle */}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setBookerType("resident")}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                    bookerType === "resident"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t.residentOption}
                </button>
                <button
                  type="button"
                  onClick={() => setBookerType("other")}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                    bookerType === "other"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t.otherOption}
                </button>
              </div>

              {bookerType === "resident" ? (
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
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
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
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.otherNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.otherAddressLabel}
                    </label>
                    <input
                      type="text"
                      required
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.otherPhoneLabel}
                    </label>
                    <input
                      type="tel"
                      required
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.dateLabel}
                </label>
                <input
                  type="date"
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="relative">
                <label className="block text-xs font-medium text-slate-600">
                  {t.slotLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setSlotDropdownOpen((prev) => !prev)}
                  className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <span className="truncate text-slate-900">{selectedSlot}</span>
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${slotDropdownOpen ? "rotate-180" : ""}`}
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

                {slotDropdownOpen && (
                  <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <ul className="max-h-48 overflow-y-auto py-1">
                      {t.slots.map((slot, idx) => (
                        <li key={slot}>
                          <button
                            type="button"
                            onClick={() => {
                              setSlotIdx(idx);
                              setSlotDropdownOpen(false);
                            }}
                            className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-emerald-50 ${
                              slotIdx === idx
                                ? "bg-emerald-50 font-semibold text-emerald-700"
                                : "text-slate-700"
                            }`}
                          >
                            <span>{slot}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.purposeLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                {t.submit}
              </button>
            </form>
          )}
        </div>

        {/* Vadi Booking Calendar */}
        {showCalendar && (
          <section
            id="vadi-calendar"
            className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-800 px-5 py-3.5 text-white">
            <h2 className="text-sm font-bold sm:text-base">{t.calendarTitle}</h2>
            <div className="flex items-center gap-3 text-xs text-slate-200">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                {t.bookedLabel}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                {t.availableLabel}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(new Date(year, month - 1, 1))
                }
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                aria-label="Previous month"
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
              </button>
              <span className="text-sm font-bold text-slate-900">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(new Date(year, month + 1, 1))
                }
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                aria-label="Next month"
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
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, idx) => idx + 1).map(
                (day) => {
                  const bookedSlots = sampleBookings[day] ?? [];
                  const isBooked = bookedSlots.length > 0;
                  const isFullDay =
                    bookedSlots.includes(2) ||
                    (bookedSlots.includes(0) && bookedSlots.includes(1));
                  const isFirstHalfOnly =
                    !isFullDay && bookedSlots.includes(0);
                  const isSecondHalfOnly =
                    !isFullDay && bookedSlots.includes(1);
                  const isSelected = selectedDay === day;

                  const dayStyle = isSelected
                    ? "border-slate-800 bg-slate-800 text-white shadow-xs"
                    : isFirstHalfOnly
                      ? "border-rose-300 bg-[linear-gradient(to_bottom,#fecdd3_50%,#ecfdf5_50%)] text-slate-900 hover:opacity-90"
                      : isSecondHalfOnly
                        ? "border-rose-300 bg-[linear-gradient(to_bottom,#ecfdf5_50%,#fecdd3_50%)] text-slate-900 hover:opacity-90"
                        : isFullDay
                          ? "border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200/70"
                          : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50";

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`flex flex-col items-center justify-center rounded-xl border py-2 text-xs font-semibold transition-all ${dayStyle}`}
                    >
                      <span>{day}</span>
                      <span
                        className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                          isBooked ? "bg-rose-500" : "bg-emerald-500"
                        }`}
                      />
                    </button>
                  );
                }
              )}
            </div>

            {/* Selected Date Slot Details */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs font-bold text-slate-800">
                {selectedDay} {monthLabel}
              </p>
              {selectedDaySlots.length > 0 ? (
                <div className="mt-2 space-y-1.5">
                  <p className="text-[11px] font-semibold text-rose-700">
                    {t.bookedSlotsLabel}:
                  </p>
                  {selectedDaySlots.map((slotIndex) => (
                    <div
                      key={slotIndex}
                      className="rounded-lg border border-rose-200 bg-rose-100/70 px-2.5 py-1.5 text-xs font-semibold text-rose-800"
                    >
                      {t.slots[slotIndex]}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-xs font-medium text-emerald-700">
                  {t.allSlotsFree}
                </p>
              )}
            </div>
          </div>
        </section>
        )}
      </main>
    </div>
  );
}

export default function VadiPage() {
  return (
    <LanguageProvider>
      <VadiBookingContent />
    </LanguageProvider>
  );
}
