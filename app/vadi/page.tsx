"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import AuthRedirect from "@/components/AuthRedirect";
import {
  LanguageProvider,
  useLanguage,
  type Language,
} from "@/components/LanguageContext";
import { directoryData } from "@/components/SocietyDirectory";
import { maskName, maskPhone } from "@/components/HomeDetailsDialog";
import { VadiRulesContent } from "@/components/VadiRulesDialog";
import { downloadReceiptPdf } from "@/lib/downloadReceiptPdf";

const pageTranslations: Record<
  Language,
  {
    back: string;
    title: string;
    societyLabel: string;
    residentOption: string;
    otherOption: string;
    otherNameLabel: string;
    otherAddressLabel: string;
    otherPhoneLabel: string;
    homeNoLabel: string;
    selectedHomeNoLabel: string;
    residentNameLabel: string;
    dateLabel: string;
    slotLabel: string;
    purposeLabel: string;
    submit: string;
    success: string;
    slots: string[];
    calendarTitle: string;
    checkCalendarLink: string;
    rulesBtn: string;
    bookedLabel: string;
    availableLabel: string;
    allSlotsFree: string;
    bookedSlotsLabel: string;
    bookingsOn: string;
    noBookings: string;
    requestSubmitted: string;
    editBtn: string;
    removeBtn: string;
    downloadReceiptBtn: string;
    receiptTitle: string;
    priceLabel: string;
    totalPaymentLabel: string;
    paymentModeLabel: string;
    paymentModes: string[];
  }
> = {
  en: {
    back: "Back to Home",
    title: "Vadi Booking Request",
    societyLabel: "Society",
    residentOption: "Resident",
    otherOption: "Other",
    otherNameLabel: "Full Name",
    otherAddressLabel: "Address",
    otherPhoneLabel: "Phone Number",
    homeNoLabel: "Select Your Home No",
    selectedHomeNoLabel: "Selected Home No",
    residentNameLabel: "Resident Name",
    dateLabel: "Booking Date",
    slotLabel: "Time Slot",
    purposeLabel: "Event / Purpose",
    submit: "Request Booking",
    success:
      "The society designation holder will check your request and let you know the further process.",
    slots: [
      "Morning to Afternoon (7 AM to 2 PM)",
      "Afternoon to Evening (2 PM to 10 PM)",
      "Whole Day (7 AM to 10 PM)",
    ],
    calendarTitle: "Calendar",
    checkCalendarLink: "Check the calendar of Vadi",
    rulesBtn: "Vadi Booking Rules & Regulations",
    bookedLabel: "Booked",
    availableLabel: "Available",
    allSlotsFree: "All slots are available on this date.",
    bookedSlotsLabel: "Booked Slot(s)",
    bookingsOn: "Bookings on",
    noBookings: "No bookings on this date.",
    requestSubmitted: "Your request is submitted — Return to Home",
    editBtn: "Edit",
    removeBtn: "Remove",
    downloadReceiptBtn: "Download Receipt (PDF)",
    receiptTitle: "Vadi Booking Receipt",
    priceLabel: "Booking Price",
    totalPaymentLabel: "Total Payment",
    paymentModeLabel: "Payment Mode",
    paymentModes: ["Online", "Cash"],
  },
  hi: {
    back: "होम पर वापस जाएं",
    title: "वाडी बुकिंग अनुरोध",
    societyLabel: "सोसायटी",
    residentOption: "निवासी",
    otherOption: "अन्य",
    otherNameLabel: "पूरा नाम",
    otherAddressLabel: "पता",
    otherPhoneLabel: "फ़ोन नंबर",
    homeNoLabel: "अपना घर नंबर चुनें",
    selectedHomeNoLabel: "चयनित घर नंबर",
    residentNameLabel: "निवासी का नाम",
    dateLabel: "बुकिंग की तारीख",
    slotLabel: "समय स्लॉट",
    purposeLabel: "कार्यक्रम / उद्देश्य",
    submit: "अनुरोध करें",
    success:
      "सोसायटी के पदधारी आपके अनुरोध की जांच करेंगे और आपको आगे की प्रक्रिया के बारे में सूचित करेंगे।",
    slots: [
      "सुबह से दोपहर (7 AM से 2 PM)",
      "दोपहर से शाम (2 PM से 10 PM)",
      "पूरा दिन (7 AM से 10 PM)",
    ],
    calendarTitle: "कैलेंडर",
    checkCalendarLink: "वाडी का कैलेंडर देखें",
    rulesBtn: "वाडी बुकिंग नियम एवं शर्तें",
    bookedLabel: "बुक",
    availableLabel: "उपलब्ध",
    allSlotsFree: "इस तारीख पर सभी स्लॉट उपलब्ध हैं।",
    bookedSlotsLabel: "बुक किए गए स्लॉट",
    bookingsOn: "इस तारीख की बुकिंग",
    noBookings: "इस तारीख पर कोई बुकिंग नहीं है।",
    requestSubmitted: "आपका अनुरोध सबमिट हो गया है — होम पर वापस जाएं",
    editBtn: "संपादित करें",
    removeBtn: "हटाएं",
    downloadReceiptBtn: "रसीद डाउनलोड करें (PDF)",
    receiptTitle: "वाडी बुकिंग रसीद",
    priceLabel: "बुकिंग मूल्य",
    totalPaymentLabel: "कुल भुगतान",
    paymentModeLabel: "भुगतान का माध्यम",
    paymentModes: ["ऑनलाइन (Online)", "नकद (Cash)"],
  },
  gu: {
    back: "હોમ પર પાછા જાઓ",
    title: "વાડી બુકિંગ વિનંતી",
    societyLabel: "સોસાયટી",
    residentOption: "રહેવાસી",
    otherOption: "અન્ય",
    otherNameLabel: "પૂરું નામ",
    otherAddressLabel: "સરનામું",
    otherPhoneLabel: "ફોન નંબર",
    homeNoLabel: "તમારો ઘર નંબર પસંદ કરો",
    selectedHomeNoLabel: "પસંદ કરેલ ઘર નંબર",
    residentNameLabel: "રહેવાસીનું નામ",
    dateLabel: "બુકિંગ તારીખ",
    slotLabel: "સમય સ્લોટ",
    purposeLabel: "પ્રસંગ / હેતુ",
    submit: "વિનંતી કરો",
    success:
      "સોસાયટીના હોદ્દેદારો તમારી વિનંતીની તપાસ કરશે અને તમને આગળની પ્રક્રિયા વિશે જાણ કરશે.",
    slots: [
      "સવારથી બપોર (7 AM થી 2 PM)",
      "બપોરથી સાંજ (2 PM થી 10 PM)",
      "આખો દિવસ (7 AM થી 10 PM)",
    ],
    calendarTitle: "કેલેન્ડર",
    checkCalendarLink: "વાડીનું કેલેન્ડર જુઓ",
    rulesBtn: "વાડી બુકિંગ નીતિ નિયમો",
    bookedLabel: "બુક",
    availableLabel: "ઉપલબ્ધ",
    allSlotsFree: "આ તારીખે બધા સ્લોટ ઉપલબ્ધ છે.",
    bookedSlotsLabel: "બુક થયેલ સ્લોટ",
    bookingsOn: "આ તારીખનું બુકિંગ",
    noBookings: "આ તારીખે કોઈ બુકિંગ નથી.",
    requestSubmitted: "તમારી વિનંતી સબમિટ થઈ ગઈ છે — હોમ પર પાછા જાઓ",
    editBtn: "ફેરફાર કરો",
    removeBtn: "કાઢી નાખો",
    downloadReceiptBtn: "રસીદ ડાઉનલોડ કરો (PDF)",
    receiptTitle: "વાડી બુકિંગ રસીદ",
    priceLabel: "બુકિંગ કિંમત",
    totalPaymentLabel: "કુલ ચુકવણી",
    paymentModeLabel: "ચુકવણીની રીત",
    paymentModes: ["ઓનલાઈન (Online)", "રોકડ (Cash)"],
  },
};

const sampleBookings: Record<number, number[]> = {
  5: [0],
  12: [2],
  19: [0, 1],
  24: [1],
};

function VadiBookingContent() {
  const router = useRouter();
  const { lang } = useLanguage();
  const t = pageTranslations[lang];

  const [bookerType, setBookerType] = useState<"resident" | "other">(
    "resident"
  );
  const [homeNo, setHomeNo] = useState("");
  const [otherPhone, setOtherPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [purpose, setPurpose] = useState("");
  const [additionalMessage, setAdditionalMessage] = useState("");
  const [homeDropdownOpen, setHomeDropdownOpen] = useState(false);
  const [homeSearch, setHomeSearch] = useState("");
  const [slotIdx, setSlotIdx] = useState(0);
  const [paymentModeIdx, setPaymentModeIdx] = useState<0 | 1>(0);
  const [paymentModeDropdownOpen, setPaymentModeDropdownOpen] = useState(false);
  const [slotDropdownOpen, setSlotDropdownOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(2026, 0, 1)
  );
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showCalendar, setShowCalendar] = useState(true);
  const [purposeDropdownOpen, setPurposeDropdownOpen] = useState(false);
  const [showRules, setShowRules] = useState(true);
  const [societySlug, setSocietySlug] = useState("");
  const [todayStr, setTodayStr] = useState("");

  useEffect(() => {
    const now = new Date();
    setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDay(now.getDate());
    setTodayStr(now.toISOString().split("T")[0]);
    const params = new URLSearchParams(window.location.search);
    const s = params.get("society");
    if (s) setSocietySlug(s);
    return () => {
      setSubmitted(false);
      setBookerType("resident");
      setHomeNo("");
      setHomeSearch("");
      setBookingDate("");
      setPurpose("");
      setSlotIdx(0);
    };
  }, []);

  const backHref = societySlug ? `/${societySlug}` : "/";
  const societyName = societySlug
    ? societySlug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : "";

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

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-center gap-2 border-b border-slate-200 bg-slate-800 px-5 py-4 text-white">
            <h1 className="text-lg font-bold">{t.title}</h1>
          </div>

          <div className="space-y-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
            <button
              type="button"
              onClick={() => setShowCalendar((prev) => !prev)}
              aria-expanded={showCalendar}
              className="inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <span>{t.checkCalendarLink}</span>
              <svg
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  showCalendar ? "rotate-180" : ""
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

            <div
              className={`overflow-hidden transition-all duration-300 ${
                showCalendar ? "mt-3 max-h-[520px] opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(new Date(year, month - 1, 1))
                    }
                    className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    &larr;
                  </button>
                  <span className="text-xs font-bold text-slate-800">
                    {monthLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(new Date(year, month + 1, 1))
                    }
                    className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    &rarr;
                  </button>
                </div>
                <div className="mb-2.5 flex flex-wrap items-center justify-center gap-3 text-[10px] font-semibold text-slate-600">
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                    Full Booked
                  </span>
                  <span className="flex items-center gap-1">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-rose-500"
                      style={{
                        background:
                          "linear-gradient(to bottom, #e11d48 50%, #ffffff 50%)",
                      }}
                    />
                    1st Half
                  </span>
                  <span className="flex items-center gap-1">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-rose-500"
                      style={{
                        background:
                          "linear-gradient(to bottom, #ffffff 50%, #e11d48 50%)",
                      }}
                    />
                    2nd Half
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="py-1">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                    <div key={`empty-${idx}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const dayBookings = sampleBookings[dayNum] ?? [];
                    const hasFull =
                      dayBookings.includes(2) ||
                      (dayBookings.includes(0) && dayBookings.includes(1));
                    const hasFirst = dayBookings.includes(0);
                    const hasSecond = dayBookings.includes(1);
                    const halfBgStyle =
                      !hasFull && (hasFirst || hasSecond)
                        ? {
                            background: hasFirst
                              ? "linear-gradient(to bottom, #f43f5e 50%, #ffffff 50%)"
                              : "linear-gradient(to bottom, #ffffff 50%, #f43f5e 50%)",
                          }
                        : undefined;
                    return (
                      <div
                        key={dayNum}
                        style={halfBgStyle}
                        className={`rounded-lg py-1.5 font-semibold ${
                          hasFull
                            ? "bg-rose-600 text-white"
                            : hasFirst || hasSecond
                              ? "border border-rose-400 text-slate-900"
                              : "text-slate-700"
                        }`}
                      >
                        {dayNum}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 border-t border-slate-100 pt-2.5">
                  <p className="text-xs font-semibold text-slate-700">
                    {t.bookingsOn} {selectedDay} {monthLabel}:
                  </p>
                  {selectedDaySlots.length === 0 ? (
                    <p className="mt-1 text-xs text-emerald-600">
                      {t.noBookings}
                    </p>
                  ) : (
                    <ul className="mt-1.5 space-y-1">
                      {selectedDaySlots.map((slotIdx, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900"
                        >
                          <span>{t.slots[slotIdx] ?? ""}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRules((prev) => !prev)}
              aria-expanded={showRules}
              className="inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100"
            >
              <span>{t.rulesBtn}</span>
              <svg
                aria-hidden="true"
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                  showRules ? "rotate-180" : ""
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

            <div
              className={`overflow-hidden transition-all duration-300 ${
                showRules ? "mt-3 max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="rounded-xl border border-amber-200 bg-white p-3.5">
                <VadiRulesContent />
              </div>
            </div>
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
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed font-semibold text-emerald-800">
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
                {bookerType === "resident" && homeNo && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-slate-500">
                        {t.selectedHomeNoLabel}:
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
                              {t.otherPhoneLabel}:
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
                {bookerType === "other" && otherPhone && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.otherPhoneLabel}:
                    </span>
                    <span className="font-bold text-slate-900">{otherPhone}</span>
                  </div>
                )}
                {selectedSlot && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.slotLabel}:
                    </span>
                    <span className="text-right font-bold text-slate-900">
                      {selectedSlot}
                    </span>
                  </div>
                )}
                {bookingDate && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.dateLabel}:
                    </span>
                    <span className="font-bold text-slate-900">
                      {bookingDate.split("-").reverse().join("/")}
                    </span>
                  </div>
                )}
                {purpose && (
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-500">
                      {t.purposeLabel}:
                    </span>
                    <span className="font-bold text-slate-900">{purpose}</span>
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
                <div className="flex justify-between gap-2 border-t border-slate-200 pt-1.5">
                  <span className="font-semibold text-slate-700">
                    {t.totalPaymentLabel}:
                  </span>
                  <span className="font-bold text-emerald-700">
                    ₹{(slotIdx === 2 ? 4500 : 2500).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const matchedFlat = directoryData
                    .flatMap((s) => s.flats)
                    .find((f) => f.homeNo === homeNo);
                  const rows = [
                    ...(societyName ? [[t.societyLabel, societyName]] : []),
                    ...(bookerType === "resident" && homeNo
                      ? [
                          [t.selectedHomeNoLabel, homeNo],
                          [t.residentNameLabel, matchedFlat ? maskName(matchedFlat.residentName) : "—"],
                          [t.otherPhoneLabel, maskPhone(matchedFlat?.mobile)],
                        ]
                      : otherPhone
                        ? [[t.otherPhoneLabel, otherPhone]]
                        : []),
                    [t.slotLabel, selectedSlot || "—"],
                    [t.dateLabel, bookingDate ? bookingDate.split("-").reverse().join("/") : "—"],
                    [t.purposeLabel, purpose || "—"],
                    [t.paymentModeLabel, t.paymentModes[paymentModeIdx] || "—"],
                    [t.totalPaymentLabel, `₹${(slotIdx === 2 ? 4500 : 2500).toLocaleString("en-IN")}`],
                  ];
                  downloadReceiptPdf({
                    filename: `vadi-booking-receipt${societySlug ? `-${societySlug}` : ""}.pdf`,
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
                    setBookingDate("");
                    setPurpose("");
                  }}
                  className="flex-1 cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  {t.removeBtn}
                </button>
              </div>
              <Link
                href={backHref}
                className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {t.requestSubmitted}
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="space-y-4 px-5 pt-3 pb-5"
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
                      value={otherPhone}
                      onChange={(e) => setOtherPhone(e.target.value)}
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
                  min={todayStr || undefined}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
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

              <div className="relative">
                <label className="block text-xs font-medium text-slate-600">
                  {t.purposeLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setPurposeDropdownOpen((prev) => !prev)}
                  className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <span
                    className={`truncate ${purpose ? "text-slate-900" : "text-slate-400"}`}
                  >
                    {purpose ||
                      (lang === "hi"
                        ? "कार्यक्रम / उद्देश्य चुनें"
                        : lang === "gu"
                          ? "પ્રસંગ / હેતુ પસંદ કરો"
                          : "Select Event / Purpose")}
                  </span>
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${purposeDropdownOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {purposeDropdownOpen && (
                  <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <ul className="max-h-56 overflow-y-auto py-1">
                      {[
                        { en: "Wedding Ceremony", hi: "विवाह समारोह", gu: "લગ્ન પ્રસંગ" },
                        { en: "Engagement Ceremony", hi: "सगाई समारोह", gu: "સગાઈ પ્રસંગ" },
                        { en: "Engagement Gift Ceremony (Chandlo)", hi: "सगाई उपहार समारोह (चांदलो)", gu: "ચાંદલો વિધિ" },
                        { en: "Shreemant Ceremony (Baby Shower)", hi: "श्रीमंत संस्कार (गोद भराई)", gu: "શ્રીમંત વિધિ" },
                        { en: "Kholā Bharvani Vidhi", hi: "खोला भरवानी विधि", gu: "ખોળા ભરવાની વિધિ" },
                        { en: "Community Feast", hi: "सामुदायिक भोज", gu: "સમૂહ ભોજન" },
                        { en: "Yagna / Religious Ritual", hi: "यज्ञ / धार्मिक अनुष्ठान", gu: "યજ્ઞ / ધાર્મિક વિધિ" },
                        { en: "Birthday Celebration", hi: "जन्मदिन समारोह", gu: "જન્મદિવસની ઉજવણી" },
                        { en: "Death Anniversary", hi: "पुण्यतिथि", gu: "પુણ્યતિથિ" },
                        { en: "Shraddha Ceremony", hi: "श्राद्ध कर्म", gu: "શ્રાદ્ધ વિધિ" },
                        { en: "Pani Dhol Ceremony", hi: "पानी ढोल विधि", gu: "પાણી ઢોળ વિધિ" },
                        { en: "Condolence Meeting / Prayer Meeting", hi: "शोक सभा / प्रार्थना सभा", gu: "બેસણું / શ્રદ્ધાંજલિ સભા" },
                        { en: "Bhajan / Devotional Singing", hi: "भजन / कीर्तन", gu: "ભજન / સંતવાણી" },
                        { en: "Other", hi: "अन्य", gu: "અન્ય" },
                      ].map((opt) => (
                        <li key={opt.en}>
                          <button
                            type="button"
                            onClick={() => {
                              setPurpose(opt[lang]);
                              setPurposeDropdownOpen(false);
                            }}
                            className={`flex w-full items-center px-3 py-2 text-left text-sm transition-colors hover:bg-emerald-50 ${
                              purpose === opt[lang]
                                ? "bg-emerald-50 font-semibold text-emerald-700"
                                : "text-slate-700"
                            }`}
                          >
                            {opt[lang]}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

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

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {lang === "hi"
                    ? "अतिरिक्त संदेश (वैकल्पिक)"
                    : lang === "gu"
                      ? "વધારાનો સંદેશ (વૈકલ્પિક)"
                      : "Additional Message (Optional)"}
                </label>
                <textarea
                  rows={3}
                  value={additionalMessage}
                  onChange={(e) => setAdditionalMessage(e.target.value)}
                  className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Price & Total Payment */}
              <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-600">{t.priceLabel}</span>
                  <span className="font-semibold text-slate-800">
                    ₹{(slotIdx === 2 ? 4500 : 2500).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-emerald-200 pt-1.5 text-sm">
                  <span className="font-bold text-slate-800">{t.totalPaymentLabel}</span>
                  <span className="font-bold text-emerald-700">
                    ₹{(slotIdx === 2 ? 4500 : 2500).toLocaleString("en-IN")}
                  </span>
                </div>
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

