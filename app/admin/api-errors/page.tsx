"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import SearchableSelect from "@/components/SearchableSelect";
import { useLanguage, type Language } from "@/components/LanguageContext";
import { useGetProfileQuery } from "@/store/api/auth.api";
import {
  useDeleteApiErrorMutation,
  useGetApiErrorsQuery,
  type ApiErrorLog,
} from "@/store/api/apiError.api";
import { formatDisplayDateTime } from "@/lib/dateFormat";

const translations: Record<
  Language,
  {
    title: string;
    srNo: string;
    id: string;
    errorType: string;
    status: string;
    statusCode: string;
    method: string;
    ipAddress: string;
    createdAt: string;
    apiUrl: string;
    user: string;
    params: string;
    query: string;
    message: string;
    errorMessage: string;
    stackTrace: string;
    allTypes: string;
    allMethods: string;
    phId: string;
    phStatusCode: string;
    phIp: string;
    phUrl: string;
    phUser: string;
    phParams: string;
    phQuery: string;
    phMessage: string;
    phErrorMessage: string;
    phStack: string;
    loading: string;
    empty: string;
    view: string;
    delete: string;
    deleting: string;
    cancel: string;
    close: string;
    viewTitle: string;
    deleteTitle: string;
    deleteConfirmPrefix: string;
    deleteConfirmFor: string;
    deleteConfirmSuffix: string;
    toastDeleted: string;
    toastDeleteFailed: string;
  }
> = {
  en: {
    title: "API Errors",
    srNo: "Sr. No.",
    id: "ID",
    errorType: "Error Type",
    status: "Status",
    statusCode: "Status Code",
    method: "Method",
    ipAddress: "IP Address",
    createdAt: "Created At",
    apiUrl: "API URL",
    user: "User",
    params: "Params",
    query: "Query",
    message: "Message",
    errorMessage: "Error Message",
    stackTrace: "Stack Trace",
    allTypes: "All Types",
    allMethods: "All Methods",
    phId: "e.g. 12",
    phStatusCode: "e.g. 500",
    phIp: "Search IP address...",
    phUrl: "Search API URL...",
    phUser: "Name, email or ID...",
    phParams: "Search params...",
    phQuery: "Search query...",
    phMessage: "Search message...",
    phErrorMessage: "Search error message...",
    phStack: "Search stack trace...",
    loading: "Loading API error logs...",
    empty: "No API error logs found.",
    view: "View",
    delete: "Delete",
    deleting: "Deleting...",
    cancel: "Cancel",
    close: "Close",
    viewTitle: "API Error Details",
    deleteTitle: "Delete API Error Log",
    deleteConfirmPrefix: "Are you sure you want to delete the API error log",
    deleteConfirmFor: "for",
    deleteConfirmSuffix: "? This action cannot be undone.",
    toastDeleted: "API error log deleted",
    toastDeleteFailed: "Failed to delete API error log",
  },
  hi: {
    title: "API त्रुटियाँ",
    srNo: "क्र. सं.",
    id: "ID",
    errorType: "त्रुटि प्रकार",
    status: "स्थिति",
    statusCode: "स्टेटस कोड",
    method: "मेथड",
    ipAddress: "IP पता",
    createdAt: "बनाने का समय",
    apiUrl: "API URL",
    user: "उपयोगकर्ता",
    params: "पैराम्स",
    query: "क्वेरी",
    message: "संदेश",
    errorMessage: "त्रुटि संदेश",
    stackTrace: "स्टैक ट्रेस",
    allTypes: "सभी प्रकार",
    allMethods: "सभी मेथड",
    phId: "जैसे 12",
    phStatusCode: "जैसे 500",
    phIp: "IP पता खोजें...",
    phUrl: "API URL खोजें...",
    phUser: "नाम, ईमेल या ID...",
    phParams: "पैराम्स खोजें...",
    phQuery: "क्वेरी खोजें...",
    phMessage: "संदेश खोजें...",
    phErrorMessage: "त्रुटि संदेश खोजें...",
    phStack: "स्टैक ट्रेस खोजें...",
    loading: "API त्रुटि लॉग लोड हो रहे हैं...",
    empty: "कोई API त्रुटि लॉग नहीं मिला।",
    view: "देखें",
    delete: "हटाएं",
    deleting: "हटा रहे हैं...",
    cancel: "रद्द करें",
    close: "बंद करें",
    viewTitle: "API त्रुटि विवरण",
    deleteTitle: "API त्रुटि लॉग हटाएं",
    deleteConfirmPrefix: "क्या आप वाकई API त्रुटि लॉग हटाना चाहते हैं",
    deleteConfirmFor: "के लिए",
    deleteConfirmSuffix: "? यह क्रिया पूर्ववत नहीं की जा सकती।",
    toastDeleted: "API त्रुटि लॉग हटा दिया गया",
    toastDeleteFailed: "API त्रुटि लॉग हटाने में विफल",
  },
  gu: {
    title: "API ભૂલો",
    srNo: "ક્રમ",
    id: "ID",
    errorType: "ભૂલનો પ્રકાર",
    status: "સ્થિતિ",
    statusCode: "સ્ટેટસ કોડ",
    method: "મેથડ",
    ipAddress: "IP સરનામું",
    createdAt: "બનાવવાનો સમય",
    apiUrl: "API URL",
    user: "વપરાશકર્તા",
    params: "પેરામ્સ",
    query: "ક્વેરી",
    message: "સંદેશ",
    errorMessage: "ભૂલ સંદેશ",
    stackTrace: "સ્ટેક ટ્રેસ",
    allTypes: "બધા પ્રકાર",
    allMethods: "બધી મેથડ",
    phId: "દા.ત. 12",
    phStatusCode: "દા.ત. 500",
    phIp: "IP સરનામું શોધો...",
    phUrl: "API URL શોધો...",
    phUser: "નામ, ઈમેલ અથવા ID...",
    phParams: "પેરામ્સ શોધો...",
    phQuery: "ક્વેરી શોધો...",
    phMessage: "સંદેશ શોધો...",
    phErrorMessage: "ભૂલ સંદેશ શોધો...",
    phStack: "સ્ટેક ટ્રેસ શોધો...",
    loading: "API ભૂલ લોગ લોડ થઈ રહ્યા છે...",
    empty: "કોઈ API ભૂલ લોગ મળ્યા નથી.",
    view: "જુઓ",
    delete: "કાઢી નાખો",
    deleting: "કાઢી રહ્યું છે...",
    cancel: "રદ કરો",
    close: "બંધ કરો",
    viewTitle: "API ભૂલ વિગતો",
    deleteTitle: "API ભૂલ લોગ કાઢી નાખો",
    deleteConfirmPrefix: "શું તમે ખરેખર API ભૂલ લોગ કાઢી નાખવા માંગો છો",
    deleteConfirmFor: "માટે",
    deleteConfirmSuffix: "? આ ક્રિયા પૂર્વવત કરી શકાતી નથી.",
    toastDeleted: "API ભૂલ લોગ કાઢી નાખ્યો",
    toastDeleteFailed: "API ભૂલ લોગ કાઢી નાખવામાં નિષ્ફળ",
  },
};

export default function ApiErrorsPage() {
  const { lang } = useLanguage();
  const t = translations[lang] || translations.en;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: profileData } = useGetProfileQuery();
  const userPermissions = profileData?.user?.permissions || [];
  const isSuperAdmin = profileData?.user?.roleName === "super_admin";
  const canDelete = isSuperAdmin || userPermissions.includes("apierror.delete");

  const errorTypeOptions = [
    { label: t.allTypes, value: "" },
    { label: "server_error", value: "server_error" },
    { label: "db_connection_error", value: "db_connection_error" },
    { label: "duplicate_entry", value: "duplicate_entry" },
    { label: "foreign_key_error", value: "foreign_key_error" },
    { label: "foreign_key_constraint", value: "foreign_key_constraint" },
    { label: "validation_error", value: "validation_error" },
    { label: "auth_error", value: "auth_error" },
  ];

  const methodOptions = [
    { label: t.allMethods, value: "" },
    { label: "GET", value: "GET" },
    { label: "POST", value: "POST" },
    { label: "PUT", value: "PUT" },
    { label: "PATCH", value: "PATCH" },
    { label: "DELETE", value: "DELETE" },
  ];

  const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const initialLimit = Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10);

  const initialFilters = {
    id: searchParams.get("id") || "",
    error_type: searchParams.get("error_type") || "",
    status_code: searchParams.get("status_code") || "",
    method: searchParams.get("method") || "",
    ip_address: searchParams.get("ip_address") || "",
    created_at: searchParams.get("created_at") || "",
    api_url: searchParams.get("api_url") || "",
    user: searchParams.get("user") || "",
    params: searchParams.get("params") || "",
    query: searchParams.get("query") || "",
    message: searchParams.get("message") || "",
    error_message: searchParams.get("error_message") || "",
    error_stack: searchParams.get("error_stack") || "",
  };

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [filterOpen, setFilterOpen] = useState(
    Boolean(Object.values(initialFilters).some(Boolean))
  );
  const [filters, setFilters] = useState(initialFilters);
  const [applied, setApplied] = useState(initialFilters);

  const syncUrl = (nextPage: number, nextLimit: number, nextFilters: typeof applied) => {
    const q = new URLSearchParams();
    q.set("page", String(nextPage));
    q.set("limit", String(nextLimit));
    Object.entries(nextFilters).forEach(([k, v]) => {
      if (v.trim()) q.set(k, v.trim());
    });
    router.replace(`/admin/api-errors?${q.toString()}`, { scroll: false });
  };

  const { data, isLoading } = useGetApiErrorsQuery({
    page,
    limit,
    id: applied.id || undefined,
    error_type: applied.error_type || undefined,
    status_code: applied.status_code || undefined,
    method: applied.method || undefined,
    ip_address: applied.ip_address || undefined,
    created_at: applied.created_at || undefined,
    api_url: applied.api_url || undefined,
    user: applied.user || undefined,
    params: applied.params || undefined,
    query: applied.query || undefined,
    message: applied.message || undefined,
    error_message: applied.error_message || undefined,
    error_stack: applied.error_stack || undefined,
  });

  const [deleteApiError, { isLoading: isDeleting }] = useDeleteApiErrorMutation();
  const [viewTarget, setViewTarget] = useState<ApiErrorLog | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiErrorLog | null>(null);

  const rows = data?.data || [];
  const pagination = data?.pagination;
  const activeFilterCount = Object.values(applied).filter(Boolean).length;

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteApiError(deleteTarget.id).unwrap();
      toast.success(t.toastDeleted);
      setDeleteTarget(null);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        t.toastDeleteFailed;
      toast.error(msg);
    }
  };

  const columns: AdminTableColumn<ApiErrorLog>[] = [
    {
      key: "sr_no",
      header: t.srNo,
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "id",
      header: t.id,
      render: (item) => <span className="font-semibold text-slate-800">#{item.id}</span>,
    },
    {
      key: "error_type",
      header: t.errorType,
      render: (item) => (
        <span className="inline-flex rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
          {item.error_type}
        </span>
      ),
    },
    {
      key: "status_code",
      header: t.status,
      render: (item) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            item.status_code >= 500
              ? "bg-rose-50 text-rose-700"
              : item.status_code >= 400
                ? "bg-amber-50 text-amber-700"
                : "bg-slate-100 text-slate-700"
          }`}
        >
          {item.status_code}
        </span>
      ),
    },
    {
      key: "method",
      header: t.method,
      render: (item) => (
        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
          {item.method || "—"}
        </span>
      ),
    },
    {
      key: "api_url",
      header: t.apiUrl,
      render: (item) => (
        <span className="block max-w-xs truncate font-mono text-xs text-slate-700">
          {item.api_url || "—"}
        </span>
      ),
    },
    {
      key: "message",
      header: t.message,
      render: (item) => (
        <span className="block max-w-xs truncate text-xs text-slate-800">
          {item.message || item.error_message || "—"}
        </span>
      ),
    },
    {
      key: "created_at",
      header: t.createdAt,
      render: (item) => (
        <span className="whitespace-nowrap text-xs text-slate-600">
          {formatDisplayDateTime(item.created_at)}
        </span>
      ),
    },
  ];

  const emptyFilters = {
    id: "",
    error_type: "",
    status_code: "",
    method: "",
    ip_address: "",
    created_at: "",
    api_url: "",
    user: "",
    params: "",
    query: "",
    message: "",
    error_message: "",
    error_stack: "",
  };

  return (
    <>
      <AdminPageLayout
        title={t.title}
        totalCount={pagination?.total ?? rows.length}
        canCreate={false}
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((o) => !o)}
        activeFilterCount={activeFilterCount}
        onApplyFilters={(e) => {
          e.preventDefault();
          setApplied(filters);
          setPage(1);
          syncUrl(1, limit, filters);
        }}
        onClearFilters={() => {
          setFilters(emptyFilters);
          setApplied(emptyFilters);
          setPage(1);
          syncUrl(1, limit, emptyFilters);
        }}
        filterContent={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.id}</label>
              <input
                type="number"
                value={filters.id}
                onChange={(e) => setFilters((p) => ({ ...p, id: e.target.value }))}
                placeholder={t.phId}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.errorType}</label>
              <SearchableSelect
                searchable={false}
                value={filters.error_type}
                placeholder={t.allTypes}
                options={errorTypeOptions}
                onChange={(val) => setFilters((p) => ({ ...p, error_type: val }))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.statusCode}</label>
              <input
                type="number"
                value={filters.status_code}
                onChange={(e) => setFilters((p) => ({ ...p, status_code: e.target.value }))}
                placeholder={t.phStatusCode}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.method}</label>
              <SearchableSelect
                searchable={false}
                value={filters.method}
                placeholder={t.allMethods}
                options={methodOptions}
                onChange={(val) => setFilters((p) => ({ ...p, method: val }))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.ipAddress}</label>
              <input
                type="text"
                value={filters.ip_address}
                onChange={(e) => setFilters((p) => ({ ...p, ip_address: e.target.value }))}
                placeholder={t.phIp}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.createdAt}</label>
              <input
                type="date"
                value={filters.created_at}
                onChange={(e) => setFilters((p) => ({ ...p, created_at: e.target.value }))}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.apiUrl}</label>
              <input
                type="text"
                value={filters.api_url}
                onChange={(e) => setFilters((p) => ({ ...p, api_url: e.target.value }))}
                placeholder={t.phUrl}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.user}</label>
              <input
                type="text"
                value={filters.user}
                onChange={(e) => setFilters((p) => ({ ...p, user: e.target.value }))}
                placeholder={t.phUser}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.params}</label>
              <input
                type="text"
                value={filters.params}
                onChange={(e) => setFilters((p) => ({ ...p, params: e.target.value }))}
                placeholder={t.phParams}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.query}</label>
              <input
                type="text"
                value={filters.query}
                onChange={(e) => setFilters((p) => ({ ...p, query: e.target.value }))}
                placeholder={t.phQuery}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.message}</label>
              <input
                type="text"
                value={filters.message}
                onChange={(e) => setFilters((p) => ({ ...p, message: e.target.value }))}
                placeholder={t.phMessage}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.errorMessage}</label>
              <input
                type="text"
                value={filters.error_message}
                onChange={(e) => setFilters((p) => ({ ...p, error_message: e.target.value }))}
                placeholder={t.phErrorMessage}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div className="sm:col-span-2 md:col-span-3 lg:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">{t.stackTrace}</label>
              <input
                type="text"
                value={filters.error_stack}
                onChange={(e) => setFilters((p) => ({ ...p, error_stack: e.target.value }))}
                placeholder={t.phStack}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>
        }
        columns={columns}
        data={rows}
        rowKey={(item) => item.id}
        isLoading={isLoading}
        loadingText={t.loading}
        emptyText={t.empty}
        renderActions={(item) => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setViewTarget(item)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {t.view}
            </button>
            {canDelete && (
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                {t.delete}
              </button>
            )}
          </div>
        )}
        page={page}
        limit={limit}
        totalPages={pagination?.totalPages ?? 1}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          syncUrl(nextPage, limit, applied);
        }}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
          syncUrl(1, newLimit, applied);
        }}
      />

      {/* View Details Modal */}
      <AnimatedModal open={Boolean(viewTarget)} onClose={() => setViewTarget(null)}>
        <div className="mb-4 flex items-center justify-between border-b border-slate-300 pb-3">
          <h2 className="text-lg font-bold text-slate-900">{t.viewTitle}</h2>
          <button
            type="button"
            onClick={() => setViewTarget(null)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        {viewTarget && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.id}</p>
                <p className="mt-0.5 font-semibold text-slate-900">#{viewTarget.id}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.errorType}</p>
                <p className="mt-0.5 font-semibold text-rose-700">{viewTarget.error_type}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.statusCode}</p>
                <p className="mt-0.5 font-semibold text-slate-900">{viewTarget.status_code}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.method}</p>
                <p className="mt-0.5 font-semibold text-slate-900">{viewTarget.method || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.ipAddress}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-800">{viewTarget.ip_address || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.createdAt}</p>
                <p className="mt-0.5 text-slate-800">
                  {formatDisplayDateTime(viewTarget.created_at)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">{t.apiUrl}</p>
                <p className="mt-0.5 break-all font-mono text-xs text-slate-800">
                  {viewTarget.api_url || "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">{t.user}</p>
                <p className="mt-0.5 text-slate-800">
                  {viewTarget.user_name
                    ? `${viewTarget.user_name} (${viewTarget.user_email || ""}) — ID: ${viewTarget.user_id ?? "—"}`
                    : viewTarget.user_id != null
                      ? `ID: ${viewTarget.user_id}`
                      : "—"}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-xs font-semibold text-slate-500">{t.params}</p>
                <pre className="max-h-28 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-800">
                  {viewTarget.params
                    ? typeof viewTarget.params === "string"
                      ? viewTarget.params
                      : JSON.stringify(viewTarget.params, null, 2)
                    : "—"}
                </pre>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-slate-500">{t.query}</p>
                <pre className="max-h-28 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-800">
                  {viewTarget.query
                    ? typeof viewTarget.query === "string"
                      ? viewTarget.query
                      : JSON.stringify(viewTarget.query, null, 2)
                    : "—"}
                </pre>
              </div>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-slate-500">{t.message}</p>
              <p className="rounded-lg border border-slate-200 p-3 text-sm text-slate-800">
                {viewTarget.message || "—"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-slate-500">{t.errorMessage}</p>
              <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 font-mono text-xs text-rose-900">
                {viewTarget.error_message || "—"}
              </p>
            </div>
            {viewTarget.error_stack && (
              <div>
                <p className="mb-1 text-xs font-semibold text-slate-500">{t.stackTrace}</p>
                <pre className="max-h-48 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100">
                  {viewTarget.error_stack}
                </pre>
              </div>
            )}
            <div className="flex justify-end border-t border-slate-200 pt-3">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                {t.close}
              </button>
            </div>
          </div>
        )}
      </AnimatedModal>

      {/* Delete Confirmation Modal */}
      <AnimatedModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
            <h2 className="text-lg font-bold text-slate-900">{t.deleteTitle}</h2>
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
          <p className="text-sm text-slate-600">
            {t.deleteConfirmPrefix}{" "}
            <span className="font-semibold text-slate-900">
              #{deleteTarget?.id}
            </span>
            {deleteTarget?.api_url ? (
              <>
                {" "}
                {t.deleteConfirmFor}{" "}
                <span className="font-semibold text-slate-900">
                  {deleteTarget.api_url}
                </span>
              </>
            ) : null}
            {t.deleteConfirmSuffix}
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              {isDeleting ? t.deleting : t.delete}
            </button>
          </div>
        </div>
      </AnimatedModal>
    </>
  );
}
