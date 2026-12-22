"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";

const sectionTranslations: Record<
  Language,
  {
    title: string;
    streetLabel: string;
  }
> = {
  en: {
    title: "Designation Holders of Society",
    streetLabel: "Street",
  },
  hi: {
    title: "सोसायटी के पदधारी",
    streetLabel: "गली",
  },
  gu: {
    title: "સોસાયટીના હોદ્દેદારો",
    streetLabel: "શેરી નં",
  },
};

interface CommitteeMember {
  id: number;
  name: string;
  role: Record<Language, string>;
  mobile: string;
  streetNo: string;
  homeNo: string;
  photo?: string;
}

const committeeMembers: CommitteeMember[] = [
  {
    id: 1,
    name: "Ketan Patel",
    role: { en: "President", hi: "अध्यक्ष", gu: "પ્રમુખ" },
    mobile: "9825300001",
    streetNo: "Street 1",
    homeNo: "101",
    photo: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    id: 2,
    name: "Rameshbhai Desai",
    role: { en: "Vice President", hi: "उपाध्यक्ष", gu: "ઉપપ્રમુખ" },
    mobile: "9825300002",
    streetNo: "Street 1",
    homeNo: "102",
    photo: "https://randomuser.me/api/portraits/men/45.jpg",
  },
  {
    id: 3,
    name: "Nilesh Shah",
    role: { en: "Secretary", hi: "सचिव", gu: "મંત્રી" },
    mobile: "9825300003",
    streetNo: "Street 2",
    homeNo: "201",
    photo: "https://randomuser.me/api/portraits/men/52.jpg",
  },
  {
    id: 4,
    name: "Bhaveshbhai Joshi",
    role: { en: "Treasurer", hi: "कोषाध्यक्ष", gu: "ખજાનચી" },
    mobile: "9825300004",
    streetNo: "Street 2",
    homeNo: "204",
    photo: "https://randomuser.me/api/portraits/men/64.jpg",
  },
  {
    id: 5,
    name: "Sureshbhai Mehta",
    role: { en: "Committee Member", hi: "सदस्य", gu: "સભ્ય" },
    mobile: "9825300005",
    streetNo: "Street 3",
    homeNo: "302",
    photo: "https://randomuser.me/api/portraits/men/71.jpg",
  },
  {
    id: 6,
    name: "Maheshbhai Gajjar",
    role: { en: "Committee Member", hi: "सदस्य", gu: "સભ્ય" },
    mobile: "9825300006",
    streetNo: "Street 3",
    homeNo: "305",
    photo: "https://randomuser.me/api/portraits/men/83.jpg",
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function CommitteeMembers() {
  const { lang } = useLanguage();
  const t = sectionTranslations[lang];
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      const nextIndex = (activeIndex + 1) % committeeMembers.length;
      scrollToIndex(nextIndex);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused]);

  const scrollByCard = (direction: "left" | "right") => {
    const container = scrollRef.current;
    if (!container) return;
    const cardWidth = container.firstElementChild
      ? (container.firstElementChild as HTMLElement).offsetWidth + 16
      : 280;
    container.scrollBy({
      left: direction === "left" ? -cardWidth : cardWidth,
      behavior: "smooth",
    });
  };

  const scrollToIndex = (index: number) => {
    const container = scrollRef.current;
    if (!container) return;
    const child = container.children[index] as HTMLElement | undefined;
    if (child) {
      container.scrollTo({
        left: child.offsetLeft - container.offsetLeft,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container || !container.firstElementChild) return;
    const cardWidth = (container.firstElementChild as HTMLElement).offsetWidth + 16;
    const index = Math.round(container.scrollLeft / cardWidth);
    setActiveIndex(Math.max(0, Math.min(index, committeeMembers.length - 1)));
  };

  return (
    <section>
      {/* Section Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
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
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </span>
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            {t.title}
          </h2>
        </div>

        {/* Carousel Arrows */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCard("left")}
            aria-label="Previous committee member"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition-colors hover:bg-slate-100 hover:text-slate-900"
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
          </button>
          <button
            type="button"
            onClick={() => scrollByCard("right")}
            aria-label="Next committee member"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Scrollable Carousel */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {committeeMembers.map((member) => (
          <div
            key={member.id}
            className="relative w-72 shrink-0 snap-start overflow-hidden rounded-2xl p-[2px] shadow-xs sm:w-80"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-full animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,#a855f7,#ec4899,#6366f1,#a855f7)]"
            />
            <article className="relative flex min-h-40 w-full items-stretch overflow-hidden rounded-[14px] bg-white">
            {/* Member Photo / Avatar */}
            {member.photo ? (
              <img
                src={member.photo}
                alt={member.name}
                className="w-2/5 shrink-0 object-cover"
              />
            ) : (
              <div className="flex w-2/5 shrink-0 items-center justify-center bg-slate-700 text-2xl font-bold text-white">
                {getInitials(member.name)}
              </div>
            )}

            {/* Member Details */}
            <div className="flex min-w-0 flex-1 flex-col justify-center bg-gradient-to-br from-teal-900 via-emerald-900 to-cyan-900 p-4 text-white">
              <span className="mb-1.5 inline-flex w-fit items-center rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/30">
                {member.role[lang]}
              </span>
              <p className="flex items-center gap-1 text-xs font-medium text-slate-300">
                <svg
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z"
                  />
                </svg>
                <span className="truncate">
                  {t.streetLabel} {member.streetNo.replace("Street ", "")} • {member.homeNo}
                </span>
              </p>

              <h3 className="mt-0.5 break-words text-base font-semibold leading-snug text-white">
                {member.name}
              </h3>

              <a
                href={`tel:${member.mobile}`}
                className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-emerald-400"
              >
                <svg
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                {member.mobile}
              </a>
            </div>
          </article>
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      <div className="mt-3 flex items-center justify-center gap-1.5">
        {committeeMembers.map((member, index) => (
          <button
            key={member.id}
            type="button"
            onClick={() => scrollToIndex(index)}
            aria-label={`Go to ${member.name}`}
            className={`h-2 rounded-full transition-all ${
              activeIndex === index
                ? "w-5 bg-emerald-600"
                : "w-2 bg-slate-300 hover:bg-slate-400"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
