"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import {
  useCreateOwnershipMutation,
  useDeleteOwnershipMutation,
  useEndOwnershipMutation,
  useGetOwnershipByIdQuery,
  useGetOwnershipsQuery,
  useTransferOwnershipMutation,
  useUpdateOwnershipMutation,
  type OwnershipRecord,
} from "@/store/api/ownership.api";
import { useGetResidentsQuery } from "@/store/api/resident.api";
import { useGetSocietyStructuresQuery } from "@/store/api/societyStructure.api";
import { useGetSocietyPropertiesQuery } from "@/store/api/societyProperty.api";

import { formatDisplayDate } from "@/lib/dateFormat";

const formatDate = (v?: string | null) => formatDisplayDate(v);

export default function OwnershipsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [structureId, setStructureId] = useState("");
  const [ownershipType, setOwnershipType] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [applied, setApplied] = useState({
    search: "",
    structureId: "",
    ownershipType: "",
    status: "",
    startDate: "",
    endDate: "",
  });

  const { data, isLoading } = useGetOwnershipsQuery({
    page,
    limit,
    search: applied.search || undefined,
    structure_id: applied.structureId || undefined,
    ownership_type: applied.ownershipType || undefined,
    status: applied.status || undefined,
    start_date: applied.startDate || undefined,
    end_date: applied.endDate || undefined,
  });

  const { data: structuresData } = useGetSocietyStructuresQuery({});
  const { data: propertiesData } = useGetSocietyPropertiesQuery({});
  const { data: residentsData } = useGetResidentsQuery({ limit: 100 });

  const [createOwnership, { isLoading: isCreating }] = useCreateOwnershipMutation();
  const [updateOwnership, { isLoading: isUpdating }] = useUpdateOwnershipMutation();
  const [endOwnership] = useEndOwnershipMutation();
  const [deleteOwnership] = useDeleteOwnershipMutation();
  const [transferOwnership, { isLoading: isTransferring }] = useTransferOwnershipMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<OwnershipRecord | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferRecord, setTransferRecord] = useState<OwnershipRecord | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);

  const { data: detailData } = useGetOwnershipByIdQuery(detailId ?? 0, {
    skip: !detailId,
  });

  const [form, setForm] = useState({
    property_id: "",
    resident_mode: "existing" as "existing" | "new",
    resident_id: "",
    name: "",
    mobile: "",
    email: "",
    ownership_type: "primary" as "primary" | "co_owner",
    ownership_percentage: "100",
    start_date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  const [transferForm, setTransferForm] = useState({
    new_resident_id: "",
    transfer_date: new Date().toISOString().slice(0, 10),
    ownership_percentage: "100",
    notes: "",
  });

  const rows = data?.data || [];
  const pagination = data?.pagination;
  const structures = structuresData?.data || [];
  const properties = propertiesData?.data || [];
  const residents = residentsData?.data || [];

  const activeFilterCount = Object.values(applied).filter(Boolean).length;

  const openAdd = () => {
    setEditingRecord(null);
    setForm({
      property_id: "",
      resident_mode: "existing",
      resident_id: "",
      name: "",
      mobile: "",
      email: "",
      ownership_type: "primary",
      ownership_percentage: "100",
      start_date: new Date().toISOString().slice(0, 10),
      notes: "",
    });
    setFormOpen(true);
  };

  const openEdit = (rec: OwnershipRecord) => {
    setEditingRecord(rec);
    setForm({
      property_id: String(rec.property_id),
      resident_mode: "existing",
      resident_id: String(rec.resident_id),
      name: rec.resident_name || "",
      mobile: rec.resident_mobile || "",
      email: rec.resident_email || "",
      ownership_type: rec.ownership_type,
      ownership_percentage: String(rec.ownership_percentage ?? "100"),
      start_date: rec.start_date ? String(rec.start_date).slice(0, 10) : "",
      notes: rec.notes || "",
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const pct = Number(form.ownership_percentage);
      if (Number.isNaN(pct) || pct <= 0 || pct > 100) {
        toast.error("Ownership percentage must be between 1 and 100");
        return;
      }

      if (editingRecord) {
        await updateOwnership({
          id: editingRecord.id,
          body: {
            ownership_type: form.ownership_type,
            ownership_percentage: pct,
            start_date: form.start_date || null,
            notes: form.notes || null,
          },
        }).unwrap();
        toast.success("Ownership updated");
      } else {
        if (!form.property_id) {
          toast.error("Please select a property");
          return;
        }
        const selectedProp = properties.find((p) => p.id === Number(form.property_id));
        const payload: Record<string, unknown> = {
          society_id: selectedProp?.society_id,
          property_id: Number(form.property_id),
          ownership_type: form.ownership_type,
          ownership_percentage: pct,
          start_date: form.start_date || new Date().toISOString().slice(0, 10),
          notes: form.notes || null,
        };
        if (form.resident_mode === "existing") {
          if (!form.resident_id) {
            toast.error("Please select a resident");
            return;
          }
          payload.resident_id = Number(form.resident_id);
        } else {
          if (!form.name.trim() || !form.mobile.trim()) {
            toast.error("Name and mobile are required for new resident");
            return;
          }
          payload.name = form.name.trim();
          payload.mobile = form.mobile.trim();
          payload.email = form.email.trim() || null;
        }
        await createOwnership(payload).unwrap();
        toast.success("Ownership assigned");
      }
      setFormOpen(false);
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to save ownership";
      toast.error(msg);
    }
  };

  const handleEnd = async (rec: OwnershipRecord) => {
    if (!confirm(`End ownership for ${rec.resident_name} on ${rec.property_number}?`)) return;
    try {
      await endOwnership({ id: rec.id }).unwrap();
      toast.success("Ownership ended");
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to end ownership";
      toast.error(msg);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferRecord || !transferForm.new_resident_id) {
      toast.error("Please select the new owner");
      return;
    }
    try {
      await transferOwnership({
        property_id: transferRecord.property_id,
        from_ownership_id: transferRecord.id,
        to_resident_id: Number(transferForm.new_resident_id),
        transfer_date: transferForm.transfer_date,
        ownership_percentage: Number(transferForm.ownership_percentage) || 100,
        notes: transferForm.notes || null,
      }).unwrap();
      toast.success("Ownership transferred");
      setTransferOpen(false);
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to transfer ownership";
      toast.error(msg);
    }
  };

  const columns: AdminTableColumn<OwnershipRecord>[] = [
    {
      key: "sr_no",
      header: "Sr. No.",
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "property_number",
      header: "Property",
      render: (rec) => <span className="font-medium text-slate-900">{rec.property_number || "—"}</span>,
    },
    {
      key: "structure_name",
      header: "Structure",
      render: (rec) => rec.structure_name || "—",
    },
    {
      key: "resident_name",
      header: "Owner",
      render: (rec) => (
        <div>
          <div className="font-medium text-slate-900">{rec.resident_name}</div>
          <div className="text-xs text-slate-500">{rec.resident_mobile}</div>
        </div>
      ),
    },
    {
      key: "ownership_type",
      header: "Type",
      render: (rec) => (
        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {rec.ownership_type === "primary" ? "Primary Owner" : "Co-Owner"}
        </span>
      ),
    },
    {
      key: "ownership_percentage",
      header: "Share %",
      render: (rec) => `${rec.ownership_percentage ?? "—"}%`,
    },
    {
      key: "start_date",
      header: "Start Date",
      render: (rec) => formatDate(rec.start_date),
    },
    {
      key: "end_date",
      header: "End Date",
      render: (rec) => formatDate(rec.end_date),
    },
    {
      key: "status",
      header: "Status",
      render: (rec) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            rec.status === "active"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {rec.status}
        </span>
      ),
    },
  ];

  return (
    <>
      <AdminPageLayout
        title="Ownership"
        totalCount={pagination?.total ?? rows.length}
        addButtonLabel="+ Add Ownership"
        onAddClick={openAdd}
        canCreate={true}
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((o) => !o)}
        activeFilterCount={activeFilterCount}
        onApplyFilters={(e) => {
          e.preventDefault();
          setApplied({ search, structureId, ownershipType, status, startDate, endDate });
          setPage(1);
        }}
        onClearFilters={() => {
          setSearch("");
          setStructureId("");
          setOwnershipType("");
          setStatus("");
          setStartDate("");
          setEndDate("");
          setApplied({
            search: "",
            structureId: "",
            ownershipType: "",
            status: "",
            startDate: "",
            endDate: "",
          });
          setPage(1);
        }}
        filterContent={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, mobile, property..."
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={structureId}
              onChange={(e) => setStructureId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Structures</option>
              {structures.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={ownershipType}
              onChange={(e) => setOwnershipType(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="primary">Primary Owner</option>
              <option value="co_owner">Co-Owner</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="ended">Ended</option>
              <option value="transferred">Transferred</option>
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
        loadingText="Loading ownership records..."
        emptyText="No ownership records found."
        renderActions={(rec) => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setDetailId(rec.id)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View
            </button>
            <button
              type="button"
              onClick={() => openEdit(rec)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </button>
            {rec.status === "active" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setTransferRecord(rec);
                    setTransferForm({
                      new_resident_id: "",
                      transfer_date: new Date().toISOString().slice(0, 10),
                      ownership_percentage: String(rec.ownership_percentage ?? "100"),
                      notes: "",
                    });
                    setTransferOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                  Transfer
                </button>
                <button
                  type="button"
                  onClick={() => handleEnd(rec)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  End
                </button>
              </>
            )}
            <button
              type="button"
              onClick={async () => {
                if (!confirm(`Delete ownership record for ${rec.resident_name}?`)) return;
                try {
                  await deleteOwnership(rec.id).unwrap();
                  toast.success("Ownership deleted");
                } catch (err: unknown) {
                  const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to delete ownership";
                  toast.error(msg);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
            </button>
          </div>
        )}
        page={page}
        limit={limit}
        totalPages={pagination?.totalPages ?? 1}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
      />

      {/* Add/Edit Modal */}
      <AnimatedModal open={formOpen} onClose={() => setFormOpen(false)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          {editingRecord ? "Edit Ownership" : "Add Ownership"}
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          {!editingRecord && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Property *
                </label>
                <select
                  value={form.property_id}
                  onChange={(e) => setForm({ ...form, property_id: e.target.value })}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Select Property</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.property_number} ({p.structure_name || "Structure"})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-4 text-xs font-medium">
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    checked={form.resident_mode === "existing"}
                    onChange={() => setForm({ ...form, resident_mode: "existing" })}
                  />
                  Existing Resident
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    checked={form.resident_mode === "new"}
                    onChange={() => setForm({ ...form, resident_mode: "new" })}
                  />
                  Add New Resident
                </label>
              </div>
              {form.resident_mode === "existing" ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Resident *
                  </label>
                  <select
                    value={form.resident_id}
                    onChange={(e) => setForm({ ...form, resident_id: e.target.value })}
                    required
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select Resident</option>
                    {residents.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.mobile})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Mobile *"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
                  />
                </div>
              )}
            </>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Ownership Type
              </label>
              <select
                value={form.ownership_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ownership_type: e.target.value as "primary" | "co_owner",
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="primary">Primary Owner</option>
                <option value="co_owner">Co-Owner</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Ownership %
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={form.ownership_percentage}
                onChange={(e) =>
                  setForm({ ...form, ownership_percentage: e.target.value })
                }
                required
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Start Date
            </label>
            <input
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating || isUpdating}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isCreating || isUpdating ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* Transfer Modal */}
      <AnimatedModal open={transferOpen} onClose={() => setTransferOpen(false)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Transfer Ownership
        </h2>
        <form onSubmit={handleTransfer} className="space-y-4">
          <p className="text-xs text-slate-600">
            Transferring ownership of{" "}
            <span className="font-semibold">{transferRecord?.property_number}</span> from{" "}
            <span className="font-semibold">{transferRecord?.resident_name}</span>.
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              New Owner *
            </label>
            <select
              value={transferForm.new_resident_id}
              onChange={(e) =>
                setTransferForm({ ...transferForm, new_resident_id: e.target.value })
              }
              required
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select Resident</option>
              {residents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.mobile})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Transfer Date
              </label>
              <input
                type="date"
                value={transferForm.transfer_date}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, transfer_date: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Share %
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={transferForm.ownership_percentage}
                onChange={(e) =>
                  setTransferForm({
                    ...transferForm,
                    ownership_percentage: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <textarea
            rows={2}
            placeholder="Transfer notes..."
            value={transferForm.notes}
            onChange={(e) =>
              setTransferForm({ ...transferForm, notes: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTransferOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isTransferring}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isTransferring ? "Transferring..." : "Confirm Transfer"}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* View / History Modal */}
      <AnimatedModal open={Boolean(detailId)} onClose={() => setDetailId(null)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Ownership Details
        </h2>
        {detailData?.data ? (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Property</p>
                <p className="mt-0.5 font-medium text-slate-900">{detailData.data.property_number || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Structure</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.structure_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Owner Name</p>
                <p className="mt-0.5 font-medium text-slate-900">{detailData.data.resident_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Mobile</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.resident_mobile || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Ownership Type</p>
                <p className="mt-0.5 text-slate-800">
                  {detailData.data.ownership_type === "primary" ? "Primary Owner" : "Co-Owner"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Share %</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.ownership_percentage ?? "—"}%</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Start Date</p>
                <p className="mt-0.5 text-slate-800">{formatDate(detailData.data.start_date)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">End Date</p>
                <p className="mt-0.5 text-slate-800">{formatDate(detailData.data.end_date)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Status</p>
                <p className="mt-0.5 font-medium capitalize text-slate-800">{detailData.data.status}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Notes</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.notes || "—"}</p>
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                Property Ownership History
              </h3>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {(detailData.history || []).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{h.resident_name}</p>
                      <p className="text-slate-500">
                        {formatDate(h.start_date)} → {formatDate(h.end_date)}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {h.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetailId(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                Close
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Loading...</p>
        )}
      </AnimatedModal>
    </>
  );
}
