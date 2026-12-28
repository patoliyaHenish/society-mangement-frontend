"use client";

import { useRef, useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";
import AdvertisementBox from "@/components/AdvertisementBox";
import HomeDetailsDialog, {
  type SelectedFlatInfo,
} from "@/components/HomeDetailsDialog";

type PaymentStatus = "paid" | "hold" | "pending" | "advance";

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

export const directoryData: StreetGroup[] = [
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
      {
        homeNo: "105",
        residentName: "Bharatbhai Patel",
        status: "paid",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Bharatbhai Patel", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Nitinbhai Patel", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F3", residentName: "Sanjaybhai Patel", status: "paid", maintenanceAmount: 1500 },
        ],
      },
      {
        homeNo: "106",
        residentName: "Manishbhai Trivedi",
        status: "pending",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Manishbhai Trivedi", status: "pending", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Jigneshbhai Trivedi", status: "pending", maintenanceAmount: 1500 },
          { floorNo: "F3", residentName: "Pankajbhai Trivedi", status: "pending", maintenanceAmount: 1500 },
        ],
      },
      {
        homeNo: "107",
        residentName: "Vinodbhai Panchal",
        status: "hold",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Vinodbhai Panchal", status: "hold", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Rajubhai Panchal", status: "hold", maintenanceAmount: 1500 },
          { floorNo: "F3", residentName: "Kamleshbhai Panchal", status: "hold", maintenanceAmount: 1500 },
        ],
      },
      { homeNo: "108", residentName: "Maheshbhai Solanki", status: "advance", maintenanceAmount: 1500, type: "2_bhk" },
      {
        homeNo: "109",
        residentName: "Harishbhai Patel",
        status: "paid",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Harishbhai Patel", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Dipakbhai Patel", status: "advance", maintenanceAmount: 1500 },
          { floorNo: "F3", residentName: "Nareshbhai Patel", status: "pending", maintenanceAmount: 1500 },
        ],
      },
      {
        homeNo: "110",
        residentName: "Ketanbhai Desai",
        status: "paid",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Ketanbhai Desai", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Rohan Desai", status: "pending", maintenanceAmount: 1500 },
        ],
      },
      {
        homeNo: "111",
        residentName: "Pravinbhai Joshi",
        status: "hold",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Pravinbhai Joshi", status: "hold", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Ankit Joshi", status: "advance", maintenanceAmount: 1500 },
        ],
      },
      {
        homeNo: "112",
        residentName: "Bhaveshbhai Mehta",
        status: "pending",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Bhaveshbhai Mehta", status: "pending", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Sagar Mehta", status: "paid", maintenanceAmount: 1500 },
        ],
      },
      {
        homeNo: "113",
        residentName: "Jigneshbhai Panchal",
        status: "advance",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Jigneshbhai Panchal", status: "advance", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Viral Panchal", status: "hold", maintenanceAmount: 1500 },
        ],
      },
    ],
  },
  {
    id: 2,
    flats: [
      { homeNo: "201", residentName: "Nilesh Shah", photo: "https://randomuser.me/api/portraits/men/52.jpg", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "202", residentName: "Prakash Modi", status: "pending", maintenanceAmount: 1500, type: "row_house" },
      { homeNo: "203", residentName: "Kishorbhai Rana", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "204", residentName: "Bhaveshbhai Joshi", status: "hold", maintenanceAmount: 1500 },
      { homeNo: "205", residentName: "Rameshbhai Patel", status: "paid", maintenanceAmount: 1500, type: "1_bhk" },
      { homeNo: "206", residentName: "Dineshbhai Parmar", status: "advance", maintenanceAmount: 1500, type: "2_bhk" },
      { homeNo: "207", residentName: "KantibhaiSolanki", status: "pending", maintenanceAmount: 1500 },
      {
        homeNo: "208",
        residentName: "Narendrabhai Patel",
        status: "paid",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Narendrabhai Patel", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Hardik Patel", status: "hold", maintenanceAmount: 1500 },
        ],
      },
      { homeNo: "209", residentName: "Pareshbhai Desai", status: "hold", maintenanceAmount: 1500, type: "row_house" },
      { homeNo: "210", residentName: "Mukeshbhai Shah", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "211", residentName: "Hiteshbhai Gohil", status: "pending", maintenanceAmount: 1500, type: "2_bhk" },
      { homeNo: "212", residentName: "Rajubhai Chauhan", status: "advance", maintenanceAmount: 1500 },
      { homeNo: "213", residentName: "Sanjaybhai Mehta", status: "paid", maintenanceAmount: 1500, type: "1_bhk" },
      { homeNo: "214", residentName: "Vipulbhai Rana", status: "pending", maintenanceAmount: 1500 },
    ],
  },
  {
    id: 3,
    flats: [
      { homeNo: "301", residentName: "Vijaybhai Chauhan", photo: "https://randomuser.me/api/portraits/men/64.jpg", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "302", residentName: "Sureshbhai Mehta", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "303", residentName: "Ashokbhai Gohil", status: "pending", maintenanceAmount: 1500 },
      { homeNo: "304", residentName: "Girishbhai Patel", status: "advance", maintenanceAmount: 1500, type: "2_bhk" },
      { homeNo: "305", residentName: "kamleshbhai Pandya", status: "hold", maintenanceAmount: 1500 },
      {
        homeNo: "306",
        residentName: "Bharatbhai Vyas",
        status: "pending",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Bharatbhai Vyas", status: "paid", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Nitin Vyas", status: "pending", maintenanceAmount: 1500 },
          { floorNo: "F3", residentName: "Krunal Vyas", status: "advance", maintenanceAmount: 1500 },
        ],
      },
      { homeNo: "307", residentName: "Hareshbhai Dave", status: "paid", maintenanceAmount: 1500, type: "row_house" },
      { homeNo: "308", residentName: "Mahendrabhai Bhatt", status: "pending", maintenanceAmount: 1500 },
      { homeNo: "309", residentName: "Jayeshbhai Trivedi", status: "paid", maintenanceAmount: 1500, type: "1_bhk" },
      { homeNo: "310", residentName: "Chetanbhai Joshi", status: "hold", maintenanceAmount: 1500 },
      { homeNo: "311", residentName: "Rakeshbhai Patel", status: "advance", maintenanceAmount: 1500 },
      { homeNo: "312", residentName: "Yogeshbhai Modi", status: "paid", maintenanceAmount: 1500 },
    ],
  },
  {
    id: 4,
    flats: [
      { homeNo: "401", residentName: "Jignesh Patel", photo: "https://randomuser.me/api/portraits/men/75.jpg", status: "hold", maintenanceAmount: 1500 },
      { homeNo: "402", residentName: "Manishbhai Vyas", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "403", residentName: "Pankajbhai Shah", status: "pending", maintenanceAmount: 1500, type: "2_bhk" },
      { homeNo: "404", residentName: "Umeshbhai Desai", status: "advance", maintenanceAmount: 1500 },
      {
        homeNo: "405",
        residentName: "Vinodbhai Parmar",
        status: "paid",
        maintenanceAmount: 1500,
        floors: [
          { floorNo: "F1", residentName: "Vinodbhai Parmar", status: "advance", maintenanceAmount: 1500 },
          { floorNo: "F2", residentName: "Chirag Parmar", status: "paid", maintenanceAmount: 1500 },
        ],
      },
      { homeNo: "406", residentName: "Kalpeshbhai Patel", status: "hold", maintenanceAmount: 1500, type: "1_bhk" },
      { homeNo: "407", residentName: "Dilipbhai Solanki", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "408", residentName: "Nileshbhai Gohil", status: "pending", maintenanceAmount: 1500, type: "row_house" },
      { homeNo: "409", residentName: "Tusharbhai Mehta", status: "paid", maintenanceAmount: 1500 },
      { homeNo: "410", residentName: "Sandipbhai Chauhan", status: "advance", maintenanceAmount: 1500 },
      { homeNo: "411", residentName: "Alpeshbhai Rana", status: "hold", maintenanceAmount: 1500 },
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
    homeNoPrefix: string;
    floorPrefix: string;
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
      amountLabels: Record<PaymentStatus, string>;
      paymentMode: string;
      paidMessage: string;
      close: string;
      modes: string[];
    };
  }
> = {
  en: {
    title: "Wings/Street and Flats/Bungalow",
    allLabel: "All",
    streetHeadLabel: "Street Head",
    streetPrefix: "Street",
    homeNoPrefix: "Home no.",
    floorPrefix: "Floor",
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
      advance: "Advance Paid",
      hold: "Hold",
      pending: "Pending",
    },
    modal: {
      residentName: "Resident Name",
      maintenanceAmount: "Maintenance Amount",
      amountLabels: {
        paid: "Paid Amount",
        advance: "Advance Paid Amount",
        hold: "Hold Amount",
        pending: "Pending Amount",
      },
      paymentMode: "Payment Mode",
      paidMessage: "The maintenance of January is paid.",
      close: "Close",
      modes: ["Online", "Cash"],
    },
  },
  hi: {
    title: "विंग्स/गलियां और फ्लैट्स/बंगले",
    allLabel: "सभी",
    streetHeadLabel: "गली प्रमुख",
    streetPrefix: "गली",
    homeNoPrefix: "घर नं.",
    floorPrefix: "मंजिल",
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
      advance: "एडवांस भुगतान",
      hold: "होल्ड",
      pending: "बाकी",
    },
    modal: {
      residentName: "निवासी का नाम",
      maintenanceAmount: "मेंटेनेंस राशि",
      amountLabels: {
        paid: "भुगतान की गई राशि",
        advance: "एडवांस भुगतान राशि",
        hold: "होल्ड राशि",
        pending: "बकाया राशि",
      },
      paymentMode: "भुगतान का माध्यम",
      paidMessage: "जनवरी का मेंटेनेंस भुगतान हो चुका है।",
      close: "बंद करें",
      modes: ["ऑनलाइन (Online)", "नकद (Cash)"],
    },
  },
  gu: {
    title: "વિંગ્સ/શેરીઓ અને ફ્લેટ્સ/બંગલા",
    allLabel: "બધા",
    streetHeadLabel: "શેરી પ્રમુખ",
    streetPrefix: "શેરી નં",
    homeNoPrefix: "ઘર નં.",
    floorPrefix: "માળ",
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
      advance: "એડવાન્સ ચૂકવેલ",
      hold: "હોલ્ડ",
      pending: "બાકી",
    },
    modal: {
      residentName: "રહેવાસીનું નામ",
      maintenanceAmount: "મેઇન્ટેનન્સ રકમ",
      amountLabels: {
        paid: "ચૂકવેલ રકમ",
        advance: "એડવાન્સ ચૂકવેલ રકમ",
        hold: "હોલ્ડ રકમ",
        pending: "બાકી રકમ",
      },
      paymentMode: "ચુકવણીની રીત",
      paidMessage: "જાન્યુઆરીનું મેઇન્ટેનન્સ ચૂકવાઈ ગયું છે.",
      close: "બંધ કરો",
      modes: ["ઓનલાઈન (Online)", "રોકડ (Cash)"],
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
  advance: {
    card: "border-sky-400 bg-sky-200/80",
    badge: "bg-sky-600 text-white",
    dot: "bg-sky-500",
  },
  hold: {
    card: "border-amber-400 bg-amber-200/80",
    badge: "bg-amber-500 text-white",
    dot: "bg-amber-400",
  },
  pending: {
    card: "border-rose-400 bg-rose-200/80",
    badge: "bg-rose-600 text-white animate-bounce",
    dot: "bg-rose-500 animate-bounce",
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
    "all"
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
  const [showPayTooltip, setShowPayTooltip] = useState<boolean>(false);
  const [collapsedStreets, setCollapsedStreets] = useState<
    Record<number, boolean>
  >({});
  const tabsScrollRef = useRef<HTMLDivElement>(null);

  const scrollTabs = (direction: "left" | "right") => {
    tabsScrollRef.current?.scrollBy({
      left: direction === "left" ? -180 : 180,
      behavior: "smooth",
    });
  };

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

  const streetsToRender =
    selectedStreetId === "all"
      ? directoryData
      : [
        directoryData.find((s) => s.id === selectedStreetId) ??
        directoryData[0],
      ];

  const renderStreetHeadCard = (member: FlatItem & { streetId: number }) => {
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
        className="flex w-full items-stretch justify-start gap-3 overflow-hidden rounded-xl border border-teal-700 bg-gradient-to-br from-teal-900 via-emerald-900 to-cyan-900 text-left text-white shadow-xs"
      >
        {member.photo ? (
          <img
            src={member.photo}
            alt={member.residentName}
            className="w-24 shrink-0 object-cover"
          />
        ) : (
          <div className="flex w-24 shrink-0 items-center justify-center bg-slate-700 text-sm font-bold text-white">
            {initials}
          </div>
        )}
        <div className="min-w-0 py-3 pr-3">
          {member.homeNo.endsWith("01") && (
            <span className="mb-1 inline-block rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white ring-1 ring-white/30">
              {t.streetHeadLabel}
            </span>
          )}
          <p className="truncate text-sm font-semibold text-white">
            {member.residentName}
          </p>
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
  };

  return (
    <section className="mt-4 pb-8">
      {/* Section Header */}
      <div className="mb-4 flex flex-col gap-4">

        <div className="flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-sm">
          <h2 className="border-b-2 border-white/70 pb-1 text-center text-lg font-bold sm:text-xl">
            {t.title}
          </h2>
        </div>
      </div>

      {/* Scrollable Street / Wing Tabs */}
      <div
        ref={tabsScrollRef}
        className="mb-4 flex gap-2.5 overflow-x-scroll pb-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-slate-200"
      >
        <button
          type="button"
          onClick={() => setSelectedStreetId("all")}
          className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${selectedStreetId === "all"
            ? "scale-[1.02] border-slate-800 bg-slate-800 text-white shadow-md ring-2 ring-emerald-500/40"
            : "animate-[pulse_2s_ease-in-out_infinite] border-slate-200 bg-white text-slate-700 shadow-xs hover:-translate-y-0.5 hover:animate-none hover:border-emerald-400 hover:bg-emerald-50/40 hover:shadow-sm"
            }`}
        >
          <span>{t.allLabel}</span>
          <span
            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${selectedStreetId === "all"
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
              className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${isActive
                ? "scale-[1.02] border-slate-800 bg-slate-800 text-white shadow-md ring-2 ring-emerald-500/40"
                : "animate-[pulse_2s_ease-in-out_infinite] border-slate-200 bg-white text-slate-700 shadow-xs hover:-translate-y-0.5 hover:animate-none hover:border-emerald-400 hover:bg-emerald-50/40 hover:shadow-sm"
                }`}
            >
              <span>
                {t.streetPrefix} {street.id}
              </span>
              <span
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${isActive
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

      {/* Street Sections (Street Head + Flats Card per Street) */}
      {streetsToRender.map((street) => {
        const streetFlats = street.flats.map((flat) => ({
          ...flat,
          streetId: street.id,
        }));
        const streetHeads = streetFlats.filter((member) =>
          member.homeNo.endsWith("01")
        );
        const firstUnpaidHomeNo = streetFlats.find(
          (f) => f.status === "pending"
        )?.homeNo;
        const isCollapsed = Boolean(collapsedStreets[street.id]);

        return (
          <div key={street.id}>
            {/* Selected Street Flats Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              {/* Dark Header Bar */}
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
                      className={`h-4 w-4 transition-transform duration-200 ${isCollapsed ? "-rotate-90" : "rotate-0"}`}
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

                {/* Status Legend */}
                <div className="flex items-center gap-3 text-xs text-slate-200">
                  {(["paid", "advance", "hold", "pending"] as PaymentStatus[]).map((key) => (
                    <span key={key} className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${statusStyles[key].dot}`}
                      />
                      {t.status[key]}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${isCollapsed
                  ? "grid-rows-[0fr] opacity-0"
                  : "grid-rows-[1fr] opacity-100"
                  }`}
              >
                <div className="overflow-hidden">
                  {/* Street Head Card */}
                  {streetHeads.length > 0 && (
                    <div className="flex flex-col gap-3 px-4 pt-4">
                      {streetHeads.map((member) => renderStreetHeadCard(member))}
                    </div>
                  )}

                  {/* Flats Grid */}
                  <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-4">
                    {streetFlats.map((flat, flatIndex) => {
                      const showFloatingTip =
                        showPayTooltip && flat.homeNo === firstUnpaidHomeNo;

                      if (flat.floors && flat.floors.length > 0 && flatIndex < 4) {
                        const isRowHouse = flat.type === "row_house";
                        return flat.floors.map((floor) => {
                          const floorStyle = statusStyles[floor.status];
                          const isFloorPaid =
                            floor.status === "paid" || floor.status === "advance";
                          return (
                            <div
                              key={`${flat.homeNo}-floor-${floor.floorNo}`}
                              onClick={() => {
                                setSelectedFlat({
                                  streetId: flat.streetId,
                                  homeNo: flat.homeNo,
                                  floorNo: floor.floorNo,
                                  residentName: floor.residentName,
                                  status: floor.status,
                                  maintenanceAmount: floor.maintenanceAmount,
                                });
                              }}
                              className={`relative flex min-h-[120px] flex-col items-center justify-center rounded-xl p-3 text-center transition-all ${isRowHouse ? "border-2 border-dashed" : "border"
                                } ${floorStyle.card} ${isFloorPaid
                                  ? "cursor-default"
                                  : "cursor-pointer hover:scale-[1.02] hover:shadow-md"
                                }`}
                            >
                              {isRowHouse && (
                                <span className="mb-1 rounded-full bg-slate-800/10 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                                  {lang === "hi"
                                    ? "रो हाउस"
                                    : lang === "gu"
                                      ? "રો હાઉસ"
                                      : "Row House"}
                                </span>
                              )}
                              <span className="mb-1 rounded-full bg-slate-900/5 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                                {floor.floorNo.replace(/^F/, `${t.floorPrefix} `)}
                              </span>
                              <div className="text-sm font-bold text-slate-800">
                                {t.homeNoPrefix} {flat.homeNo}
                              </div>
                              <div className="mt-2 flex items-center justify-center gap-1">
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${floorStyle.badge}`}
                                >
                                  {t.status[floor.status]}
                                </span>
                                {!isFloorPaid && (
                                  <svg
                                    className="h-3.5 w-3.5 text-slate-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M9 5l7 7-7 7"
                                    />
                                  </svg>
                                )}
                              </div>
                            </div>
                          );
                        });
                      }

                      if (flat.floors && flat.floors.length > 0) {
                        const isRowHouse = flat.type === "row_house";
                        const allFloorsPaid = flat.floors.every(
                          (f) => f.status === "paid"
                        );
                        const allFloorsAdvance = flat.floors.every(
                          (f) => f.status === "advance"
                        );
                        const allFloorsHold = flat.floors.every(
                          (f) => f.status === "hold"
                        );
                        const boxStyle = allFloorsPaid
                          ? statusStyles.paid.card
                          : allFloorsAdvance
                            ? statusStyles.advance.card
                            : allFloorsHold
                              ? statusStyles.hold.card
                              : statusStyles.pending.card;
                        return (
                          <div
                            key={flat.homeNo}
                            className={`flex flex-col overflow-hidden rounded-xl text-center ${boxStyle} ${isRowHouse
                              ? "border-2 border-dashed"
                              : "border"
                              }`}
                          >
                            <div className="border-b border-slate-200/70 bg-white/70 px-2.5 py-2">
                              {flat.type && (
                                <span className="mx-auto mb-1 inline-flex items-center rounded-md bg-slate-800/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                  {t.homeTypes[flat.type]}
                                </span>
                              )}
                              <div className="text-sm font-bold text-slate-900">
                                {t.homeNoPrefix} {flat.homeNo} / {flat.streetId}
                              </div>
                            </div>
                            <div className="flex flex-1 flex-col divide-y divide-slate-200/70">
                              {flat.floors.map((floor) => {
                                const floorStyle = statusStyles[floor.status];
                                const isFloorPaid = floor.status === "paid";
                                return (
                                  <button
                                    key={floor.floorNo}
                                    type="button"
                                    onClick={() => {
                                      setSelectedFlat({
                                        streetId: flat.streetId,
                                        homeNo: flat.homeNo,
                                        floorNo: floor.floorNo,
                                        residentName: floor.residentName,
                                        status: floor.status,
                                        maintenanceAmount: floor.maintenanceAmount,
                                      });
                                    }}
                                    className={`flex flex-1 items-center justify-between px-3 py-2 text-xs ${floorStyle.card} ${isFloorPaid
                                      ? "cursor-default"
                                      : "cursor-pointer transition-opacity hover:opacity-90"
                                      }`}
                                  >
                                    <span className="font-bold text-slate-800">
                                      {floor.floorNo.replace(/^F/, `${t.floorPrefix} `)}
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
                            onClick={() => setSelectedFlat(flat)}
                            className={`flex h-full flex-col items-center justify-center rounded-xl p-3 text-center ${isRowHouse ? "border-2 border-dashed" : "border"
                              } ${style.card} ${isPaid
                                ? "cursor-default opacity-80"
                                : "cursor-pointer shadow-sm transition-all hover:shadow-md active:scale-[0.98]"
                              }`}
                          >
                            {flat.type && (
                              <span className="mb-1 inline-flex items-center gap-1 rounded-md bg-slate-800/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                {t.homeTypes[flat.type]}
                              </span>
                            )}
                            <span className="text-sm font-bold text-slate-900">
                              {t.homeNoPrefix} {flat.homeNo} / {flat.streetId}
                            </span>
                            <div className="mt-2 flex items-center gap-1.5">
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
                    {t.societyName} • {t.streetPrefix} {street.id}
                  </div>
                </div>
              </div>
            </div>
            <AdvertisementBox />
          </div>
        );
      })}

      {/* Home Details Dialog */}
      <HomeDetailsDialog
        flat={selectedFlat as SelectedFlatInfo | null}
        streetPrefix={t.streetPrefix}
        labels={t.modal}
        onClose={() => setSelectedFlat(null)}
      />
    </section>
  );
}
