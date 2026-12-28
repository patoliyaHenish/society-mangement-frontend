"use client";

import { useState } from "react";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import {
  useGetActivityHistoryQuery,
  type ActivityHistoryRecord,
} from "@/store/api/activityHistory.api";

import { formatDisplayDateTime } from "@/lib/dateFormat";

const formatDateTime = (v?: string | null) => formatDisplayDateTime(v);

export default function ActivityHistoryPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [applied, setApplied] = useState({
    search: "",
    moduleFilter: "",
    startDate: "",
    endDate: "",
  });

  const { data, isLoading } = useGetActivityHistoryQuery({
    page,
    limit,
    search: applied.search || undefined,
    module: applied.moduleFilter || undefined,
    start_date: applied.startDate || undefined,
    end_date: applied.endDate || undefined,
  });

  const rows = data?.data || [];
  const pagination = data?.pagination;
  const activeFilterCount = Object.values(applied).filter(Boolean).length;

  const columns: AdminTableColumn<ActivityHistoryRecord>[] = [
    {
      key: "sr_no",
      header: "Sr. No.",
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "activity_type",
      header: "Activity",
      render: (rec) => <span className="font-medium text-slate-900">{rec.activity_type}</span>,
    },
    {
      key: "resident_name",
      header: "Resident",
      render: (rec) => rec.resident_name || "—",
    },
    {
      key: "property_number",
      header: "Property",
      render: (rec) => rec.property_number || "—",
    },
    {
      key: "entity_type",
      header: "Module",
      render: (rec) => (
        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {rec.entity_type}
        </span>
      ),
    },
    {
      key: "performed_by_name",
      header: "Performed By",
      render: (rec) => rec.performed_by_name || "System",
    },
    {
      key: "created_at",
      header: "Date & Time",
      render: (rec) => (
        <span className="whitespace-nowrap text-slate-600">
          {formatDateTime(rec.created_at)}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (rec) => rec.description || "—",
    },
  ];

  return (
    <AdminPageLayout
      title="Activity History"
      totalCount={pagination?.total ?? rows.length}
      canCreate={false}
      filterOpen={filterOpen}
      onToggleFilter={() => setFilterOpen((o) => !o)}
      activeFilterCount={activeFilterCount}
      onApplyFilters={(e) => {
        e.preventDefault();
        setApplied({ search, moduleFilter, startDate, endDate });
        setPage(1);
      }}
      onClearFilters={() => {
        setSearch("");
        setModuleFilter("");
        setStartDate("");
        setEndDate("");
        setApplied({ search: "", moduleFilter: "", startDate: "", endDate: "" });
        setPage(1);
      }}
      filterContent={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resident, property, user, description..."
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          >
            <option value="">All Modules</option>
            <option value="resident">Residents</option>
            <option value="property_owner">Ownership</option>
            <option value="property_tenant">Tenants</option>
            <option value="property_family_member">Family Members</option>
          </select>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      }
      columns={columns}
      data={rows}
      rowKey={(rec) => rec.id}
      isLoading={isLoading}
      loadingText="Loading activity history..."
      emptyText="No activity records found."
      page={page}
      limit={limit}
      totalPages={pagination?.totalPages ?? 1}
      onPageChange={setPage}
      onLimitChange={(newLimit) => {
        setLimit(newLimit);
        setPage(1);
      }}
    />
  );
}
