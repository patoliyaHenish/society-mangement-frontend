"use client";

import { useLanguage, type Language } from "@/components/LanguageContext";
import { useGetPermissionsQuery } from "@/store/api/permission.api";

const permissionTranslations: Record<
  Language,
  {
    title: string;
    no: string;
    name: string;
    description: string;
    createdAt: string;
    loading: string;
    empty: string;
  }
> = {
  en: {
    title: "Permissions",
    no: "No.",
    name: "Permission Name",
    description: "Description",
    createdAt: "Created At",
    loading: "Loading permissions...",
    empty: "No permissions found.",
  },
  hi: {
    title: "अनुमतियाँ",
    no: "क्र.",
    name: "अनुमति नाम",
    description: "विवरण",
    createdAt: "बनाया गया",
    loading: "अनुमतियाँ लोड हो रही हैं...",
    empty: "कोई अनुमति नहीं मिली।",
  },
  gu: {
    title: "પરવાનગીઓ",
    no: "ક્રમ",
    name: "પરવાનગી નામ",
    description: "વર્ણન",
    createdAt: "બનાવ્યા તારીખ",
    loading: "પરવાનગીઓ લોડ થઈ રહી છે...",
    empty: "કોઈ પરવાનગી મળી નથી.",
  },
};

const formatDate = (val?: string | null) =>
  val ? new Date(val).toLocaleString("en-GB") : "—";

export default function AdminPermissionsPage() {
  const { lang } = useLanguage();
  const t = permissionTranslations[lang] || permissionTranslations.en;
  const { data, isLoading } = useGetPermissionsQuery();
  const permissions = data?.permissions || [];

  return (
    <main className="flex-1 px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-emerald-100 px-2 text-xs font-bold text-emerald-800">
            {permissions.length}
          </span>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            {t.title}
          </h1>
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-md border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">{t.no}</th>
                <th className="px-4 py-3">{t.name}</th>
                <th className="px-4 py-3">{t.description}</th>
                <th className="px-4 py-3">{t.createdAt}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    {t.loading}
                  </td>
                </tr>
              ) : permissions.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    {t.empty}
                  </td>
                </tr>
              ) : (
                permissions.map((perm, index) => (
                  <tr
                    key={perm.id}
                    className="transition-colors hover:bg-slate-100"
                  >
                    <td className="px-4 py-3 text-xs font-semibold text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-700">
                      {perm.permissionName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {perm.description || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(perm.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
