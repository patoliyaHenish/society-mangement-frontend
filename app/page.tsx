import Link from "next/link";
import HomeNavbar from "@/components/HomeNavbar";
import AuthRedirect from "@/components/AuthRedirect";

const features = [
  {
    title: "Maintenance & Dues",
    description:
      "Track monthly maintenance status across streets, flats, row houses, and individual floors with instant color-coded visibility.",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Vadi & Hall Booking",
    description:
      "Allow residents to check availability and submit Vadi or community hall booking requests online.",
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  {
    title: "Parking Management",
    description:
      "Register two-wheelers and four-wheelers and manage society parking slots effortlessly.",
    icon: "M5 10l2-4h10l2 4m-14 0h14v7a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H7v1a1 1 0 01-1 1H5a1 1 0 01-1-1v-7z",
  },
  {
    title: "Digital Notice Board",
    description:
      "Broadcast important announcements, meeting schedules, and maintenance alerts to every resident.",
    icon: "M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z",
  },
  {
    title: "Street & Home Directory",
    description:
      "Organized directory of wings, streets, flats, and bungalows with committee member contacts.",
    icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  },
  {
    title: "Transfer Fee Requests",
    description:
      "Streamline property transfer fee applications and society NOC workflows in one place.",
    icon: "M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AuthRedirect />
      <HomeNavbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                Smart Residential Society Management
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Manage Your Society{" "}
                <span className="text-emerald-600">Without the Chaos</span>
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                Society360 brings maintenance tracking, vadi &amp; parking
                bookings, digital notice boards, and resident directories into
                one simple, multilingual platform.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/kumkum"
                  className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                >
                  Open Kumkum Residency Demo
                </Link>
                <a
                  href="#features"
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Explore Features
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Everything Your Society Needs
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Designed for committees and residents across English, Hindi, and Gujarati.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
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
                      d={feature.icon}
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Active Societies Section */}
        <section id="societies" className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Live Society Portals
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Visit an active society portal to see Society360 in action.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Link
                href="/kumkum"
                className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-6 transition-all hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Active
                  </span>
                  <span className="text-xs font-medium text-emerald-700 group-hover:underline">
                    Visit Portal &rarr;
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  Kumkum Residency
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Kamrej, Surat, Gujarat
                </p>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Society360. All rights reserved.
      </footer>
    </div>
  );
}
