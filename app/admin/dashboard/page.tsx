"use client";

import Link from "next/link";
import { useGetProfileQuery } from "@/store/api/auth.api";

export default function DashboardPage() {
  const { data } = useGetProfileQuery();
  const user = data?.user;

  if (!user) return null;

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome, {user.name || user.email}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{user.email}</p>
          </div>
          <Link
            href="/kumkum"
            className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            Open Kumkum Residency
          </Link>
        </div>
      </div>
    </main>
  );
}
