"use client";

import { useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";

type PaymentStatus = "paid" | "hold" | "pending";

interface FloorItem {
  floorNo: string;
  residentName: string;
  status: PaymentStatus;
  maintenanceAmount: number;
}

interface FlatItem {
  homeNo: string;
  residentName: string;
  mobile?: string;
  photo?: string;
  status: PaymentStatus;
  maintenanceAmount: number;
  type?: "1_bhk" | "2_bhk" | "row_house";
  floors?: FloorItem[];
}

interface StreetGroup {
  id: number;
  flats: FlatItem[];
}

const directoryData: StreetGroup[] = [
  {
    id: 1,
    flats: [
      { homeNo: "101", residentName: "Ketan Patel", photo: "https://randomuser.me/api/portraits/men/32.jpg", status: "paid", maintenanceAmount: 1500, type: "1_bhk" },
      {
        homeNo: "102",
        residentName: "Rameshbhai Desai",
        status: "paid",
        maintenanceAmount: 1500,
        type: "row_house",
        floors: [
          { floorNo: "F1", residentName: "Rameshbhai Desai", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Sureshbhai Desai", status: "hold", maintenanceAmount: 1500 },
          { floorNo: "F3", residentName: "Maheshbhai Desai", status: "pending", maintenanceAmount: 1500 },
        ],
      },
      {
        homeNo: "103",
        residentName: "Hitesh Parmar",
        status: "hold",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Hitesh Parmar", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Kiran Parmar", status: "hold", maintenanceAmount: 1500 },
          { floorNo: "F3", residentName: "Rahul Parmar", status: "pending", maintenanceAmount: 1500 },
        ],
      },
      { homeNo: "104", residentName: "Dinesh Solanki", status: "pending", maintenanceAmount: 1500, type: "2_bhk" },
    ],
  },
  {
    id: 2,
    flats: [
      { homeNo: "201", residentName: "Nilesh Shah", photo: "https://randomuser.me/api/portraits/men/52.jpg", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "202", residentName: "Prakash Modi", status: "pending", maintenanceAmount: 1500, type: "row_house" },
      { homeNo: "203", residentName: "Kishorbhai Rana", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "204", residentName: "Bhaveshbhai Joshi", status: "hold", maintenanceAmount: 1500 },
    ],
  },
  {
    id: 3,
    flats: [
      { homeNo: "301", residentName: "Vijaybhai Chauhan", photo: "https://randomuser.me/api/portraits/men/64.jpg", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "302", residentName: "Sureshbhai Mehta", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "303", residentName: "Ashokbhai Gohil", status: "pending", maintenanceAmount: 1500 },
    ],
  },
  {
    id: 4,
    flats: [
      { homeNo: "401", residentName: "Jignesh Patel", photo: "https://randomuser.me/api/portraits/men/75.jpg", status: "hold", maintenanceAmount: 1500 },
      { homeNo: "402", residentName: "Manishbhai Vyas", status: "paid", maintenanceAmount: 1500 },
    ],
  },
];

const directoryTranslations: Record<
  Language,
  {
    title: string;
    allLabel: string;
    streetHeadLabel: string;
    streetPrefix: string;
    flatsLabel: string;
    societyName: string;
    payTooltip: string;
    homeTypes: {
      "1_bhk": string;
      "2_bhk": string;
      row_house: string;
    };
    status: Record<PaymentStatus, string>;
    modal: {
      residentName: string;
      maintenanceAmount: string;
      paymentMode: string;
      close: string;
      modes: string[];
    };
  }
> = {
  en: {
    title: "Wings/Streets and Flats/Bungalows Directory",
    allLabel: "All",
    streetHeadLabel: "Street Head",
    streetPrefix: "Street",
    flatsLabel: "Flats",
    societyName: "Kumkum Residency",
    payTooltip: "Click on home no to pay",
    homeTypes: {
      "1_bhk": "1 BHK",
      "2_bhk": "2 BHK",
      row_house: "Row House",
    },
    status: {
      paid: "Paid",
      hold: "Hold",
      pending: "Pending",
    },
    modal: {
      residentName: "Resident Name",
      maintenanceAmount: "Maintenance Amount",
      paymentMode: "Payment Mode",
      close: "Close",
      modes: ["UPI", "Cash", "Bank Transfer", "Cheque"],
    },
  },
  hi: {
    title: "विंग्स/गलियां और फ्लैट्स/बंगले डायरेक्टरी",
    allLabel: "सभी",
    streetHeadLabel: "गली प्रमुख",
    streetPrefix: "गली",
    flatsLabel: "फ्लैट्स",
    societyName: "कुमकुम रेजीडेंसी",
    payTooltip: "भुगतान करने के लिए होम नंबर पर क्लिक करें",
    homeTypes: {
      "1_bhk": "1 BHK",
      "2_bhk": "2 BHK",
      row_house: "रो हाउस",
    },
    status: {
      paid: "भुगतान",
      hold: "होल्ड",
      pending: "बाकी",
    },
    modal: {
      residentName: "निवासी का नाम",
      maintenanceAmount: "मेंटेनेंस राशि",
      paymentMode: "भुगतान का माध्यम",
      close: "बंद करें",
      modes: ["UPI", "नकद (Cash)", "बैंक ट्रांसफर", "चेक"],
    },
  },
  gu: {
    title: "વિંગ્સ/શેરીઓ અને ફ્લેટ્સ/બંગલા ડિરેક્ટરી",
    allLabel: "બધા",
    streetHeadLabel: "શેરી પ્રમુખ",
    streetPrefix: "શેરી નં",
    flatsLabel: "ફ્લેટ્સ",
    societyName: "કુમકુમ રેસીડેન્સી",
    payTooltip: "ચુકવણી કરવા માટે હોમ નંબર પર ક્લિક કરો",
    homeTypes: {
      "1_bhk": "1 BHK",
      "2_bhk": "2 BHK",
      row_house: "રો હાઉસ",
    },
    status: {
      paid: "ચૂકવેલ",
      hold: "હોલ્ડ",
      pending: "બાકી",
    },
    modal: {
      residentName: "રહેવાસીનું નામ",
      maintenanceAmount: "મેઇન્ટેનન્સ રકમ",
      paymentMode: "ચુકવણીની રીત",
      close: "બંધ કરો",
      modes: ["UPI", "રોકડ (Cash)", "બેંક ટ્રાન્સફર", "ચેક"],
    },
  },
};

const statusStyles: Record<
  PaymentStatus,
  { card: string; badge: string; dot: string }
> = {
  paid: {
    card: "border-emerald-400 bg-emerald-200/80",
    badge: "bg-emerald-600 text-white",
    dot: "bg-emerald-500",
  },
  hold: {
    card: "border-amber-400 bg-amber-200/80",
    badge: "bg-amber-500 text-white",
    dot: "bg-amber-400",
  },
  pending: {
    card: "border-rose-400 bg-rose-200/80",
    badge: "bg-rose-600 text-white",
    dot: "bg-rose-500",
  },
};

function maskName(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0] + "*".repeat(Math.max(part.length - 1, 0)))
    .join(" ");
}

export default function SocietyDirectory() {
  const { lang } = useLanguage();
  const [selectedStreetId, setSelectedStreetId] = useState<number | "all">(
    directoryData[0].id
  );
  const [selectedFlat, setSelectedFlat] = useState<{
    streetId: number;
    homeNo: string;
    floorNo?: string;
    residentName: string;
    status: PaymentStatus;
    maintenanceAmount: number;
  } | null>(null);
  const [paymentMode, setPaymentMode] = useState<string>("UPI");
  const [showPayTooltip, setShowPayTooltip] = useState<boolean>(true);

  const t = directoryTranslations[lang];
  const allFlatsCount = directoryData.reduce(
    (sum, street) => sum + street.flats.length,
    0
  );
  const displayedFlats =
    selectedStreetId === "all"
      ? directoryData.flatMap((street) =>
          street.flats.map((flat) => ({ ...flat, streetId: street.id }))
        )
      : (() => {
          const street =
            directoryData.find((s) => s.id === selectedStreetId) ??
            directoryData[0];
          return street.flats.map((flat) => ({
            ...flat,
            streetId: street.id,
          }));
        })();

  return (
    <section className="mt-8 pb-8">
      {/* Section Header */}
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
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
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
            />
          </svg>
        </span>
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
          {t.title}
        </h2>
      </div>

      {/* Scrollable Street / Wing Tabs */}
      <div className="mb-4 flex gap-2.5 overflow-x-scroll pb-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-slate-200">
        <button
          type="button"
          onClick={() => setSelectedStreetId("all")}
          className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
            selectedStreetId === "all"
              ? "scale-[1.02] border-slate-800 bg-slate-800 text-white shadow-md ring-2 ring-emerald-500/40"
              : "animate-[pulse_2s_ease-in-out_infinite] border-slate-200 bg-white text-slate-700 shadow-xs hover:-translate-y-0.5 hover:animate-none hover:border-emerald-400 hover:bg-emerald-50/40 hover:shadow-sm"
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
              className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                isActive
                  ? "scale-[1.02] border-slate-800 bg-slate-800 text-white shadow-md ring-2 ring-emerald-500/40"
                  : "animate-[pulse_2s_ease-in-out_infinite] border-slate-200 bg-white text-slate-700 shadow-xs hover:-translate-y-0.5 hover:animate-none hover:border-emerald-400 hover:bg-emerald-50/40 hover:shadow-sm"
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

      {/* Scrollable Members Strip (Street Heads Only) */}
      <div className="mb-4 flex gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-slate-100">
        {displayedFlats
          .filter((member) => member.homeNo.endsWith("01"))
          .map((member) => {
          const mobile = member.mobile ?? `98253${member.streetId}0${member.homeNo}`;
          const initials = member.residentName
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          return (
            <div
              key={`${member.streetId}-${member.homeNo}`}
              className={`flex items-center gap-3 rounded-xl border border-teal-700 bg-gradient-to-br from-teal-900 via-emerald-900 to-cyan-900 p-3 text-white shadow-xs ${
                selectedStreetId === "all"
                  ? "w-60 shrink-0"
                  : "w-full justify-center text-left"
              }`}
            >
              {member.photo ? (
                <img
                  src={member.photo}
                  alt={member.residentName}
                  className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-emerald-100"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white ring-2 ring-emerald-100">
                  {initials}
                </div>
              )}
              <div
                className={`min-w-0 ${
                  selectedStreetId === "all" ? "flex-1" : ""
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 ${
                    selectedStreetId === "all" ? "" : "justify-start"
                  }`}
                >
                  <p className="truncate text-sm font-semibold text-white">
                    {member.residentName}
                  </p>
                  {member.homeNo.endsWith("01") && (
                    <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white ring-1 ring-white/30">
                      {t.streetHeadLabel}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] font-medium text-slate-300">
                  {t.streetPrefix} {member.streetId} • {member.homeNo}
                </p>
                <a
                  href={`tel:${mobile}`}
                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-white hover:underline"
                >
                  {mobile}
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Street Flats Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {/* Dark Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-800 px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold sm:text-base">
              {selectedStreetId === "all"
                ? t.allLabel
                : `${t.streetPrefix} ${selectedStreetId}`}
            </span>
          </div>

          {/* Status Legend */}
          <div className="flex items-center gap-3 text-xs text-slate-200">
            {(["paid", "hold", "pending"] as PaymentStatus[]).map((key) => (
              <span key={key} className="flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${statusStyles[key].dot}`}
                />
                {t.status[key]}
              </span>
            ))}
          </div>
        </div>

        {/* Flats Grid */}
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-4">
          {displayedFlats.map((flat) => {
            const firstUnpaidHomeNo = displayedFlats.find(
              (f) => f.status === "pending"
            )?.homeNo;
            const showFloatingTip =
              showPayTooltip && flat.homeNo === firstUnpaidHomeNo;

            if (flat.floors && flat.floors.length > 0) {
              const isRowHouse = flat.type === "row_house";
              return (
                <div
                  key={flat.homeNo}
                  className={`flex flex-col rounded-xl bg-slate-50/70 p-2.5 text-center ${
                    isRowHouse
                      ? "border-2 border-dashed border-slate-300"
                      : "border border-slate-200"
                  }`}
                >
                  {flat.type && (
                    <span className="mx-auto mb-1 inline-flex items-center rounded-md bg-slate-800/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                      {t.homeTypes[flat.type]}
                    </span>
                  )}
                  <span className="mb-2 text-base font-bold text-slate-900">
                    {flat.homeNo}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {flat.floors.map((floor) => {
                      const floorStyle = statusStyles[floor.status];
                      const isFloorPaid = floor.status === "paid";
                      return (
                        <button
                          key={floor.floorNo}
                          type="button"
                          disabled={isFloorPaid}
                          onClick={() => {
                            if (!isFloorPaid) {
                              setSelectedFlat({
                                streetId: flat.streetId,
                                homeNo: flat.homeNo,
                                floorNo: floor.floorNo,
                                residentName: floor.residentName,
                                status: floor.status,
                                maintenanceAmount: floor.maintenanceAmount,
                              });
                            }
                          }}
                          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${floorStyle.card} ${
                            isFloorPaid
                              ? "cursor-default opacity-80"
                              : "cursor-pointer shadow-xs transition-all hover:shadow-sm active:scale-[0.98]"
                          }`}
                        >
                          <span className="font-bold text-slate-800">
                            {floor.floorNo}
                          </span>
                          <span className="flex items-center gap-1">
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${floorStyle.badge}`}
                            >
                              {t.status[floor.status]}
                            </span>
                            {!isFloorPaid && (
                              <svg
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-slate-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2.5}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M9 5l7 7-7 7"
                                />
                              </svg>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }

            const style = statusStyles[flat.status];
            const isPaid = flat.status === "paid";
            const isRowHouse = flat.type === "row_house";
            return (
              <div key={flat.homeNo} className="relative flex flex-col">
                {showFloatingTip && (
                  <div className="absolute -top-7 left-1/2 z-10 flex w-max max-w-[180px] -translate-x-1/2 items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1 text-center text-[10px] font-semibold leading-tight text-white shadow-md">
                    <span>{t.payTooltip}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPayTooltip(false);
                      }}
                      aria-label={t.modal.close}
                      className="shrink-0 rounded p-0.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                    >
                      <svg
                        aria-hidden="true"
                        className="h-3 w-3"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                    <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-slate-900" />
                  </div>
                )}
                <button
                  type="button"
                  disabled={isPaid}
                  onClick={() => {
                    if (!isPaid) setSelectedFlat(flat);
                  }}
                  className={`flex h-full flex-col items-center justify-center rounded-xl p-3 text-center ${
                    isRowHouse ? "border-2 border-dashed" : "border"
                  } ${style.card} ${
                    isPaid
                      ? "cursor-default opacity-80"
                      : "cursor-pointer shadow-sm transition-all hover:shadow-md active:scale-[0.98]"
                  }`}
                >
                  {flat.type && (
                    <span className="mb-1 inline-flex items-center gap-1 rounded-md bg-slate-800/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                      {t.homeTypes[flat.type]}
                    </span>
                  )}
                  <span className="text-base font-bold text-slate-900">
                    {flat.homeNo}
                  </span>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-500">
                      Dec
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                    >
                      {t.status[flat.status]}
                    </span>
                    {!isPaid && (
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-slate-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
          {t.societyName} •{" "}
          {selectedStreetId === "all"
            ? t.allLabel
            : `${t.streetPrefix} ${selectedStreetId}`}
        </div>
      </div>

      {/* Home Details Dialog */}
      {selectedFlat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="flat-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedFlat(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3
                id="flat-dialog-title"
                className="text-lg font-bold text-slate-900"
              >
                {t.streetPrefix} {selectedFlat.streetId} • {selectedFlat.homeNo}
                {selectedFlat.floorNo ? ` (${selectedFlat.floorNo})` : ""}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedFlat(null)}
                aria-label={t.modal.close}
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

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.modal.residentName}
                </p>
                <p className="mt-0.5 text-base font-semibold text-slate-900">
                  {maskName(selectedFlat.residentName)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.modal.maintenanceAmount}
                </p>
                <p className="mt-0.5 text-xl font-bold text-emerald-700">
                  ₹{selectedFlat.maintenanceAmount.toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <label
                  htmlFor="payment-mode-select"
                  className="block text-xs font-medium text-slate-500"
                >
                  {t.modal.paymentMode}
                </label>
                <select
                  id="payment-mode-select"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  {t.modal.modes.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
