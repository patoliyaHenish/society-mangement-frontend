"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";
import SocietyPollDialog from "@/components/SocietyPollDialog";
import { directoryData } from "@/components/SocietyDirectory";
import { maskName } from "@/components/HomeDetailsDialog";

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
    cancel: string;
    notices: NoticeItem[];
    vadiModal: {
      title: string;
      nameLabel: string;
      residentOption: string;
      otherOption: string;
      otherNameLabel: string;
      otherAddressLabel: string;
      otherPhoneLabel: string;
      homeNoLabel: string;
      fromDateLabel: string;
      toDateLabel: string;
      residentNameLabel: string;
      dateLabel: string;
      slotLabel: string;
      slots: string[];
      purposeLabel: string;
      mobileLabel: string;
      submit: string;
      success: string;
    };
    parkingModal: {
      title: string;
      nameLabel: string;
      residentOption: string;
      otherOption: string;
      otherNameLabel: string;
      otherAddressLabel: string;
      otherPhoneLabel: string;
      homeNoLabel: string;
      fromDateLabel: string;
      toDateLabel: string;
      vehicleNoLabel: string;
      vehicleTypeLabel: string;
      vehicleTypes: string[];
      mobileLabel: string;
      submit: string;
      success: string;
    };
  }
> = {
  en: {
    vadi: "Vadi Booking",
    parking: "Parking Booking",
    notice: "Transfer Fee",
    noticeModalTitle: "Notice Board",
    close: "Close",
    cancel: "Cancel",
    vadiModal: {
      title: "Vadi Booking Request",
      nameLabel: "Resident Name",
      residentOption: "Resident",
      otherOption: "Other",
      otherNameLabel: "Full Name",
      otherAddressLabel: "Address",
      otherPhoneLabel: "Phone Number",
      homeNoLabel: "Home No",
      fromDateLabel: "From Date",
      toDateLabel: "To Date",
      residentNameLabel: "Resident Name",
      dateLabel: "Booking Date",
      slotLabel: "Time Slot",
      slots: [
        "Morning to Afternoon (7 AM to 2 PM)",
        "Afternoon to Evening (2 PM to 10 PM)",
        "Whole Day (7 AM to 10 PM)",
      ],
      purposeLabel: "Event / Purpose",
      mobileLabel: "Mobile Number",
      submit: "Submit",
      success: "The society will check your request and let you know the further process.",
    },
    parkingModal: {
      title: "Book / Register Parking",
      nameLabel: "Resident Name",
      residentOption: "Resident",
      otherOption: "Other",
      otherNameLabel: "Full Name",
      otherAddressLabel: "Address",
      otherPhoneLabel: "Phone Number",
      homeNoLabel: "Home No",
      fromDateLabel: "From Date",
      toDateLabel: "To Date",
      vehicleNoLabel: "Vehicle Number",
      vehicleTypeLabel: "Vehicle Type",
      vehicleTypes: ["Two-Wheeler", "Four-Wheeler"],
      mobileLabel: "Mobile Number",
      submit: "Submit",
      success: "Parking request submitted successfully!",
    },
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
    vadi: "वाडी बुकिंग",
    parking: "पार्किंग बुकिंग",
    notice: "ट्रांसफर फीस",
    noticeModalTitle: "नोटिस बोर्ड",
    close: "बंद करें",
    cancel: "रद्द करें",
    vadiModal: {
      title: "वाडी बुकिंग अनुरोध",
      nameLabel: "निवासी का नाम",
      residentOption: "निवासी",
      otherOption: "अन्य",
      otherNameLabel: "पूरा नाम",
      otherAddressLabel: "पता",
      otherPhoneLabel: "फ़ोन नंबर",
      homeNoLabel: "होम नंबर",
      fromDateLabel: "शुरुआती तारीख",
      toDateLabel: "अंतिम तारीख",
      residentNameLabel: "निवासी का नाम",
      dateLabel: "बुकिंग की तारीख",
      slotLabel: "समय स्लॉट",
      slots: [
        "सुबह से दोपहर (7 AM से 2 PM)",
        "दोपहर से शाम (2 PM से 10 PM)",
        "पूरा दिन (7 AM से 10 PM)",
      ],
      purposeLabel: "कार्यक्रम / उद्देश्य",
      mobileLabel: "मोबाइल नंबर",
      submit: "सबमिट",
      success: "सोसायटी आपके अनुरोध की जांच करेगी और आपको आगे की प्रक्रिया के बारे में सूचित करेगी।",
    },
    parkingModal: {
      title: "पार्किंग बुक / रजिस्टर करें",
      nameLabel: "निवासी का नाम",
      residentOption: "निवासी",
      otherOption: "अन्य",
      otherNameLabel: "पूरा नाम",
      otherAddressLabel: "पता",
      otherPhoneLabel: "फ़ोन नंबर",
      homeNoLabel: "होम नंबर",
      fromDateLabel: "शुरुआती तारीख",
      toDateLabel: "अंतिम तारीख",
      vehicleNoLabel: "वाहन नंबर",
      vehicleTypeLabel: "वाहन का प्रकार",
      vehicleTypes: ["दोपहिया (Two-Wheeler)", "चारपहिया (Four-Wheeler)"],
      mobileLabel: "मोबाइल नंबर",
      submit: "सबमिट",
      success: "पार्किंग अनुरोध सफलतापूर्वक सबमिट हो गया!",
    },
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
    vadi: "વાડી બુકિંગ",
    parking: "પાર્કિંગ બુકિંગ",
    notice: "ટ્રાન્સફર ફી",
    noticeModalTitle: "નોટિસ બોર્ડ",
    close: "બંધ કરો",
    cancel: "રદ કરો",
    vadiModal: {
      title: "વાડી બુકિંગ વિનંતી",
      nameLabel: "રહેવાસીનું નામ",
      residentOption: "રહેવાસી",
      otherOption: "અન્ય",
      otherNameLabel: "પૂરું નામ",
      otherAddressLabel: "સરનામું",
      otherPhoneLabel: "ફોન નંબર",
      homeNoLabel: "હોમ નંબર",
      fromDateLabel: "શરૂઆતની તારીખ",
      toDateLabel: "અંતિમ તારીખ",
      residentNameLabel: "રહેવાસીનું નામ",
      dateLabel: "બુકિંગ તારીખ",
      slotLabel: "સમય સ્લોટ",
      slots: [
        "સવારથી બપોર (7 AM થી 2 PM)",
        "બપોરથી સાંજ (2 PM થી 10 PM)",
        "આખો દિવસ (7 AM થી 10 PM)",
      ],
      purposeLabel: "પ્રસંગ / હેતુ",
      mobileLabel: "મોબાઇલ નંબર",
      submit: "સબમિટ",
      success: "સોસાયટી તમારી વિનંતીની તપાસ કરશે અને તમને આગળની પ્રક્રિયા વિશે જાણ કરશે.",
    },
    parkingModal: {
      title: "પાર્કિંગ બુક / રજીસ્ટર કરો",
      nameLabel: "રહેવાસીનું નામ",
      residentOption: "રહેવાસી",
      otherOption: "અન્ય",
      otherNameLabel: "પૂરું નામ",
      otherAddressLabel: "સરનામું",
      otherPhoneLabel: "ફોન નંબર",
      homeNoLabel: "હોમ નંબર",
      fromDateLabel: "શરૂઆતની તારીખ",
      toDateLabel: "અંતિમ તારીખ",
      vehicleNoLabel: "વાહન નંબર",
      vehicleTypeLabel: "વાહનનો પ્રકાર",
      vehicleTypes: ["ટુ-વ્હીલર (Two-Wheeler)", "ફોર-વ્હીલર (Four-Wheeler)"],
      mobileLabel: "મોબાઇલ નંબર",
      submit: "સબમિટ",
      success: "પાર્કિંગ વિનંતી સફળતાપૂર્વક મોકલવામાં આવી છે!",
    },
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
  const [societyQuery, setSocietyQuery] = useState("");

  useEffect(() => {
    const slug = window.location.pathname.split("/").filter(Boolean)[0];
    if (slug) setSocietyQuery(`?society=${slug}`);
  }, []);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [vadiOpen, setVadiOpen] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const [vadiSubmitted, setVadiSubmitted] = useState(false);
  const [vadiBookerType, setVadiBookerType] = useState<"resident" | "other">(
    "resident"
  );
  const [vadiHomeNo, setVadiHomeNo] = useState("");
  const [homeDropdownOpen, setHomeDropdownOpen] = useState(false);
  const [homeSearch, setHomeSearch] = useState("");
  const [vadiSlot, setVadiSlot] = useState("");
  const [slotDropdownOpen, setSlotDropdownOpen] = useState(false);
  const [parkingOpen, setParkingOpen] = useState(false);
  const [parkingSubmitted, setParkingSubmitted] = useState(false);
  const [parkingFromDate, setParkingFromDate] = useState("");
  const [parkingToDate, setParkingToDate] = useState("");
  const [parkingVehicleType, setParkingVehicleType] = useState("");
  const [vehicleTypeDropdownOpen, setVehicleTypeDropdownOpen] = useState(false);
  const [parkingHomeNo, setParkingHomeNo] = useState("");
  const [parkingHomeDropdownOpen, setParkingHomeDropdownOpen] = useState(false);
  const [parkingHomeSearch, setParkingHomeSearch] = useState("");
  const t = actionTranslations[lang];

  const cardBaseClass =
    "group flex flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-4 shadow-xs transition-all active:scale-[0.98]";

  return (
    <>
      <section aria-label="Quick actions" className="mt-6">
        <div className="grid grid-cols-3 gap-3">
          <Link
            href={`/vadi${societyQuery}`}
            style={{ animationDelay: "0s" }}
            className={`${cardBaseClass} border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-900 hover:border-emerald-300 hover:shadow-sm`}
          >
            <span className="flex h-8 w-8 animate-bounce items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs transition-transform group-hover:scale-110">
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
            </span>
            <span className="flex flex-col items-center text-center text-sm font-semibold">
              {t.vadi}
              <span className="mt-1 h-0.5 w-10 animate-[pulse_0.8s_ease-in-out_infinite] rounded-full bg-emerald-500 transition-all duration-300 group-hover:w-full" />
            </span>
          </Link>

          <Link
            href={`/parking${societyQuery}`}
            style={{ animationDelay: "0.4s" }}
            className={`${cardBaseClass} border-sky-200 bg-gradient-to-br from-sky-50 to-indigo-50 text-sky-900 hover:border-sky-300 hover:shadow-sm`}
          >
            <span
              style={{ animationDelay: "0.3s" }}
              className="flex h-8 w-8 animate-bounce items-center justify-center rounded-xl bg-sky-600 text-white shadow-xs transition-transform group-hover:scale-110"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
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
            <span className="flex flex-col items-center text-center text-sm font-semibold">
              {t.parking}
              <span className="mt-1 h-0.5 w-10 animate-[pulse_0.8s_ease-in-out_infinite] rounded-full bg-sky-500 transition-all duration-300 group-hover:w-full" />
            </span>
          </Link>

          <Link
            href={`/transfer-fee${societyQuery}`}
            style={{ animationDelay: "0.8s" }}
            className={`${cardBaseClass} border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 text-amber-900 hover:border-amber-300 hover:shadow-sm`}
          >
            <span
              style={{ animationDelay: "0.6s" }}
              className="flex h-8 w-8 animate-bounce items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs transition-transform group-hover:scale-110"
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
                  d="M6 4h11M6 8h11M14.5 4a4.5 4.5 0 010 9H6l8 7"
                />
              </svg>
            </span>
            <span className="flex flex-col items-center text-center text-sm font-semibold">
              {t.notice}
              <span
                className={`mt-1 h-0.5 animate-[pulse_0.8s_ease-in-out_infinite] rounded-full bg-amber-500 transition-all duration-300 group-hover:w-full ${
                  noticeOpen ? "w-full" : "w-10"
                }`}
              />
            </span>
          </Link>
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
      <SocietyPollDialog open={pollOpen} onClose={() => setPollOpen(false)} />

      {/* Vadi Booking Dialog */}
      {vadiOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vadi-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setVadiOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2
                id="vadi-dialog-title"
                className="text-lg font-bold text-slate-900"
              >
                {t.vadiModal.title}
              </h2>
              <button
                type="button"
                onClick={() => setVadiOpen(false)}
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

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setVadiOpen(false);
                  setVadiSubmitted(true);
                }}
                className="space-y-3.5 overflow-y-auto p-5"
              >
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setVadiBookerType("resident")}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                      vadiBookerType === "resident"
                        ? "bg-white text-emerald-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {t.vadiModal.residentOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVadiBookerType("other")}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                      vadiBookerType === "other"
                        ? "bg-white text-emerald-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {t.vadiModal.otherOption}
                  </button>
                </div>

                {vadiBookerType === "resident" ? (
                  <div className="relative">
                  <label className="block text-xs font-medium text-slate-600">
                    {t.vadiModal.homeNoLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={vadiHomeNo}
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
                    <span className={vadiHomeNo ? "text-slate-900" : "text-slate-400"}>
                      {vadiHomeNo || t.vadiModal.homeNoLabel}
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

                  {!homeDropdownOpen && vadiHomeNo && (() => {
                    const selectedFlat = directoryData
                      .flatMap((street) => street.flats)
                      .find((flat) => flat.homeNo === vadiHomeNo);
                    return selectedFlat ? (
                      <div className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                        <p className="text-xs font-medium text-emerald-700">
                          {t.vadiModal.residentNameLabel}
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
                                  setVadiHomeNo(flat.homeNo);
                                  setHomeDropdownOpen(false);
                                  setHomeSearch("");
                                }}
                                className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-emerald-50 ${
                                  vadiHomeNo === flat.homeNo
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
                        {t.vadiModal.otherNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        {t.vadiModal.otherAddressLabel}
                      </label>
                      <input
                        type="text"
                        required
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        {t.vadiModal.otherPhoneLabel}
                      </label>
                      <input
                        type="tel"
                        required
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.vadiModal.dateLabel}
                    </label>
                    <input
                      type="date"
                      required
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-xs font-medium text-slate-600">
                      {t.vadiModal.slotLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={vadiSlot || t.vadiModal.slots[0]}
                      onChange={() => {}}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-0 opacity-0"
                    />
                    <button
                      type="button"
                      onClick={() => setSlotDropdownOpen((prev) => !prev)}
                      className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    >
                      <span className="truncate text-slate-900">
                        {vadiSlot || t.vadiModal.slots[0]}
                      </span>
                      <svg
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${slotDropdownOpen ? "rotate-180" : ""}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {slotDropdownOpen && (
                      <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                        <ul className="max-h-48 overflow-y-auto py-1">
                          {t.vadiModal.slots.map((slot) => {
                            const isSelected = (vadiSlot || t.vadiModal.slots[0]) === slot;
                            return (
                              <li key={slot}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVadiSlot(slot);
                                    setSlotDropdownOpen(false);
                                  }}
                                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-emerald-50 ${
                                    isSelected
                                      ? "bg-emerald-50 font-semibold text-emerald-700"
                                      : "text-slate-700"
                                  }`}
                                >
                                  <span>{slot}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.vadiModal.purposeLabel}
                  </label>
                  <textarea
                    rows={3}
                    required
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="mt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setVadiOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    {t.vadiModal.submit}
                  </button>
                </div>
              </form>
          </div>
        </div>
      )}

      {/* Vadi Booking Confirmation Dialog */}
      {vadiSubmitted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vadi-success-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setVadiSubmitted(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3
              id="vadi-success-dialog-title"
              className="text-base font-bold text-slate-900"
            >
              {t.vadiModal.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t.vadiModal.success}
            </p>
            <button
              type="button"
              onClick={() => setVadiSubmitted(false)}
              className="mt-5 w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
      {/* Parking Booking Dialog */}
      {parkingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="parking-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setParkingOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2
                id="parking-dialog-title"
                className="text-lg font-bold text-slate-900"
              >
                {t.parkingModal.title}
              </h2>
              <button
                type="button"
                onClick={() => setParkingOpen(false)}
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

            {parkingSubmitted ? (
              <div className="p-6 text-center">
                <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                  {t.parkingModal.success}
                </p>
                <button
                  type="button"
                  onClick={() => setParkingOpen(false)}
                  className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  {t.close}
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setParkingSubmitted(true);
                }}
                className="space-y-3.5 overflow-y-auto p-5"
              >
                <div className="relative">
                  <label className="block text-xs font-medium text-slate-600">
                    {t.parkingModal.homeNoLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={parkingHomeNo}
                    onChange={() => {}}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-0 opacity-0"
                  />
                  <button
                    type="button"
                    onClick={() => setParkingHomeDropdownOpen((prev) => !prev)}
                    className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    <span className={parkingHomeNo ? "text-slate-900" : "text-slate-400"}>
                      {parkingHomeNo || t.parkingModal.homeNoLabel}
                    </span>
                    <svg
                      aria-hidden="true"
                      className={`h-4 w-4 text-slate-400 transition-transform ${parkingHomeDropdownOpen ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {parkingHomeNo && (() => {
                    const selectedFlat = directoryData
                      .flatMap((street) => street.flats)
                      .find((flat) => flat.homeNo === parkingHomeNo);
                    return selectedFlat ? (
                      <div className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                        <p className="text-xs font-medium text-emerald-700">
                          {t.vadiModal.residentNameLabel}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-900">
                          {maskName(selectedFlat.residentName)}
                        </p>
                      </div>
                    ) : null;
                  })()}

                  {parkingHomeDropdownOpen && (
                    <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                      <div className="border-b border-slate-100 p-2">
                        <input
                          type="text"
                          value={parkingHomeSearch}
                          onChange={(e) => setParkingHomeSearch(e.target.value)}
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
                              .includes(parkingHomeSearch.trim().toLowerCase())
                          )
                          .map((flat) => (
                            <li key={flat.homeNo}>
                              <button
                                type="button"
                                onClick={() => {
                                  setParkingHomeNo(flat.homeNo);
                                  setParkingHomeDropdownOpen(false);
                                  setParkingHomeSearch("");
                                }}
                                className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-emerald-50 ${
                                  parkingHomeNo === flat.homeNo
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.parkingModal.fromDateLabel}
                    </label>
                    <input
                      type="date"
                      required
                      value={parkingFromDate}
                      onChange={(e) => {
                        setParkingFromDate(e.target.value);
                        if (parkingToDate && e.target.value > parkingToDate) {
                          setParkingToDate(e.target.value);
                        }
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.parkingModal.toDateLabel}
                    </label>
                    <input
                      type="date"
                      required
                      min={parkingFromDate || undefined}
                      value={parkingToDate}
                      onChange={(e) => setParkingToDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      {t.parkingModal.vehicleNoLabel}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="GJ-05-AB-1234"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-xs font-medium text-slate-600">
                      {t.parkingModal.vehicleTypeLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={parkingVehicleType || t.parkingModal.vehicleTypes[0]}
                      onChange={() => {}}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-0 opacity-0"
                    />
                    <button
                      type="button"
                      onClick={() => setVehicleTypeDropdownOpen((prev) => !prev)}
                      className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    >
                      <span className="truncate text-slate-900">
                        {parkingVehicleType || t.parkingModal.vehicleTypes[0]}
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
                      <div className="absolute bottom-full z-20 mb-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                        <ul className="max-h-48 overflow-y-auto py-1">
                          {t.parkingModal.vehicleTypes.map((type) => {
                            const isSelected =
                              (parkingVehicleType || t.parkingModal.vehicleTypes[0]) === type;
                            return (
                              <li key={type}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setParkingVehicleType(type);
                                    setVehicleTypeDropdownOpen(false);
                                  }}
                                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-emerald-50 ${
                                    isSelected
                                      ? "bg-emerald-50 font-semibold text-emerald-700"
                                      : "text-slate-700"
                                  }`}
                                >
                                  <span>{type}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setParkingOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    {t.parkingModal.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
