"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLanguage, type Language } from "@/components/LanguageContext";
import { decodeId } from "@/lib/hashId";
import {
  useGetResidentByIdQuery,
  useGetResidentRelationshipsQuery,
} from "@/store/api/resident.api";

const detailTranslations: Record<
  Language,
  {
    back: string;
    active: string;
    inactive: string;
    residentCode: string;
    name: string;
    mobile: string;
    email: string;
    status: string;
    address: string;
    notes: string;
    createdDate: string;
    updatedDate: string;
    relatedProperties: string;
    noProperties: string;
    loading: string;
    notFound: string;
  }
> = {
  en: {
    back: "← Back to Residents",
    active: "Active",
    inactive: "Inactive",
    residentCode: "Resident Code",
    name: "Name",
    mobile: "Mobile",
    email: "Email",
    status: "Status",
    address: "Address",
    notes: "Notes",
    createdDate: "Created Date",
    updatedDate: "Updated Date",
    relatedProperties: "Related Properties (Read-Only)",
    noProperties: "No properties linked to this resident.",
    loading: "Loading resident details...",
    notFound: "Resident not found.",
  },
  hi: {
    back: "← निवासियों पर वापस जाएं",
    active: "सक्रिय",
    inactive: "निष्क्रिय",
    residentCode: "निवासी कोड",
    name: "नाम",
    mobile: "मोबाइल",
    email: "ईमेल",
    status: "स्थिति",
    address: "पता",
    notes: "नोट्स",
    createdDate: "निर्माण तिथि",
    updatedDate: "अद्यतन तिथि",
    relatedProperties: "संबंधित संपत्तियां (केवल पढ़ने के लिए)",
    noProperties: "इस निवासी से कोई संपत्ति जुड़ी नहीं है।",
    loading: "निवासी विवरण लोड हो रहा है...",
    notFound: "निवासी नहीं मिला।",
  },
  gu: {
    back: "← રહેવાસીઓ પર પાછા જાઓ",
    active: "સક્રિય",
    inactive: "નિષ્ક્રિય",
    residentCode: "રહેવાસી કોડ",
    name: "નામ",
    mobile: "મોબાઇલ",
    email: "ઇમેઇલ",
    status: "સ્થિતિ",
    address: "સરનામું",
    notes: "નોંધો",
    createdDate: "બનાવ્યાની તારીખ",
    updatedDate: "અપડેટ તારીખ",
    relatedProperties: "સંબંધિત મિલકતો (માત્ર વાંચવા માટે)",
    noProperties: "આ રહેવાસી સાથે કોઈ મિલકત જોડાયેલ નથી.",
    loading: "રહેવાસીની વિગતો લોડ થઈ રહી છે...",
    notFound: "રહેવાસી મળ્યો નથી.",
  },
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

export default function ResidentDetailsPage() {
  const params = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const t = detailTranslations[lang] || detailTranslations.en;

  const decodedId = decodeId(params?.id || "");
  const residentId = decodedId ?? (Number(params?.id) || 0);

  const { data: residentData, isLoading } = useGetResidentByIdQuery(residentId, {
    skip: !residentId,
  });
  const { data: relData } = useGetResidentRelationshipsQuery(residentId, {
    skip: !residentId,
  });

  const resident = residentData?.data;
  const owners = relData?.data?.owners || [];
  const tenants = relData?.data?.tenants || [];
  const familyMembers = relData?.data?.familyMembers || [];

  const propertyNumbers = Array.from(
    new Set(
      [
        ...owners.map((o) => String(o.property_number || "")),
        ...tenants.map((ten) => String(ten.property_number || "")),
        ...familyMembers.map((f) => String(f.property_number || "")),
      ].filter(Boolean)
    )
  );

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-slate-500">{t.loading}</div>
    );
  }

  if (!resident) {
    return (
      <div className="p-6 space-y-4">
        <Link
          href="/admin/residents"
          className="inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700"
        >
          {t.back}
        </Link>
        <p className="text-sm text-rose-600">{t.notFound}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/residents"
          className="inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700"
        >
          {t.back}
        </Link>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
            resident.status === "active"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {resident.status === "active" ? t.active : t.inactive}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <h1 className="text-xl font-bold text-slate-900">{resident.name}</h1>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {t.residentCode}: {resident.resident_code || "—"}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.residentCode}
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {resident.resident_code || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.name}
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {resident.name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.mobile}
            </dt>
            <dd className="mt-1 text-sm text-slate-800">{resident.mobile}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.email}
            </dt>
            <dd className="mt-1 text-sm text-slate-800">
              {resident.email || "—"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.address}
            </dt>
            <dd className="mt-1 text-sm text-slate-800">
              {resident.residential_address || "—"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.notes}
            </dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
              {resident.notes || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.createdDate}
            </dt>
            <dd className="mt-1 text-sm text-slate-600">
              {formatDate(resident.created_at)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {t.updatedDate}
            </dt>
            <dd className="mt-1 text-sm text-slate-600">
              {formatDate(resident.updated_at)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-semibold text-slate-900">
          {t.relatedProperties}
        </h2>
        {propertyNumbers.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">{t.noProperties}</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {propertyNumbers.map((propNo) => (
              <span
                key={String(propNo)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
              >
                {propNo}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
