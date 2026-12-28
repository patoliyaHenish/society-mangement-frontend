"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import {
  useChangeFamilyMemberStatusMutation,
  useCreateFamilyMemberMutation,
  useGetFamilyMembersQuery,
  useUpdateFamilyMemberMutation,
  type FamilyMemberRecord,
} from "@/store/api/familyMember.api";
import { useGetResidentsQuery } from "@/store/api/resident.api";
import { useGetSocietyStructuresQuery } from "@/store/api/societyStructure.api";
import { useGetSocietyPropertiesQuery } from "@/store/api/societyProperty.api";

import { formatDisplayDate } from "@/lib/dateFormat";

const formatDate = (v?: string | null) => formatDisplayDate(v);

const RELATIONSHIPS = [
  "Spouse",
  "Son",
  "Daughter",
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Other",
];

export default function FamilyMembersPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [structureId, setStructureId] = useState("");
  const [relationship, setRelationship] = useState("");
  const [status, setStatus] = useState("");

  const [applied, setApplied] = useState({
    search: "",
    structureId: "",
    relationship: "",
    status: "",
  });

  const { data, isLoading } = useGetFamilyMembersQuery({
    page,
    limit,
    search: applied.search || undefined,
    structure_id: applied.structureId || undefined,
    relationship: applied.relationship || undefined,
    status: applied.status || undefined,
  });

  const { data: structuresData } = useGetSocietyStructuresQuery({});
  const { data: propertiesData } = useGetSocietyPropertiesQuery({});
  const { data: residentsData } = useGetResidentsQuery({ limit: 100 });

  const [createFamilyMember, { isLoading: isCreating }] =
    useCreateFamilyMemberMutation();
  const [updateFamilyMember, { isLoading: isUpdating }] =
    useUpdateFamilyMemberMutation();
  const [changeStatus] = useChangeFamilyMemberStatusMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FamilyMemberRecord | null>(
    null
  );
  const [form, setForm] = useState({
    property_id: "",
    resident_mode: "existing" as "existing" | "new",
    resident_id: "",
    name: "",
    mobile: "",
    related_to_resident_id: "",
    relationship: "Spouse",
    custom_relationship: "",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: "",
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
      related_to_resident_id: "",
      relationship: "Spouse",
      custom_relationship: "",
      start_date: new Date().toISOString().slice(0, 10),
      end_date: "",
      notes: "",
    });
    setFormOpen(true);
  };

  const openEdit = (rec: FamilyMemberRecord) => {
    setEditingRecord(rec);
    setForm({
      property_id: String(rec.property_id),
      resident_mode: "existing",
      resident_id: String(rec.resident_id),
      name: rec.resident_name || "",
      mobile: rec.resident_mobile || "",
      related_to_resident_id: rec.related_to_resident_id
        ? String(rec.related_to_resident_id)
        : "",
      relationship: rec.relationship,
      custom_relationship: rec.custom_relationship || "",
      start_date: rec.start_date ? String(rec.start_date).slice(0, 10) : "",
      end_date: rec.end_date ? String(rec.end_date).slice(0, 10) : "",
      notes: rec.notes || "",
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.relationship === "Other" && !form.custom_relationship.trim()) {
      toast.error("Custom relationship is required when Other is selected");
      return;
    }
    if (
      form.resident_mode === "existing" &&
      form.resident_id &&
      form.related_to_resident_id &&
      form.resident_id === form.related_to_resident_id
    ) {
      toast.error("A resident cannot be related to themselves");
      return;
    }

    try {
      if (editingRecord) {
        await updateFamilyMember({
          id: editingRecord.id,
          body: {
            related_to_resident_id: form.related_to_resident_id
              ? Number(form.related_to_resident_id)
              : null,
            relationship: form.relationship,
            custom_relationship:
              form.relationship === "Other"
                ? form.custom_relationship.trim()
                : null,
            start_date: form.start_date || null,
            end_date: form.end_date || null,
            notes: form.notes || null,
          },
        }).unwrap();
        toast.success("Family member updated");
      } else {
        if (!form.property_id) {
          toast.error("Please select a property");
          return;
        }
        const selectedProp = properties.find((p) => p.id === Number(form.property_id));
        const payload: Record<string, unknown> = {
          society_id: selectedProp?.society_id,
          property_id: Number(form.property_id),
          related_to_resident_id: form.related_to_resident_id
            ? Number(form.related_to_resident_id)
            : null,
          relationship: form.relationship,
          custom_relationship:
            form.relationship === "Other"
              ? form.custom_relationship.trim()
              : null,
          start_date: form.start_date || null,
          end_date: form.end_date || null,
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
            toast.error("Name and mobile are required");
            return;
          }
          payload.name = form.name.trim();
          payload.mobile = form.mobile.trim();
        }
        await createFamilyMember(payload).unwrap();
        toast.success("Family member added");
      }
      setFormOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to save family member";
      toast.error(msg);
    }
  };

  const toggleStatus = async (rec: FamilyMemberRecord) => {
    const next = rec.status === "active" ? "inactive" : "active";
    try {
      await changeStatus({ id: rec.id, status: next }).unwrap();
      toast.success(`Status changed to ${next}`);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to change status";
      toast.error(msg);
    }
  };

  const columns: AdminTableColumn<FamilyMemberRecord>[] = [
    {
      key: "sr_no",
      header: "Sr. No.",
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "resident_name",
      header: "Resident",
      render: (rec) => (
        <div>
          <div className="font-medium text-slate-900">{rec.resident_name}</div>
          <div className="text-xs text-slate-500">{rec.resident_mobile}</div>
        </div>
      ),
    },
    {
      key: "related_to_name",
      header: "Related To",
      render: (rec) => rec.related_to_name || "—",
    },
    {
      key: "property_number",
      header: "Property",
      render: (rec) => <span className="font-medium text-slate-900">{rec.property_number || "—"}</span>,
    },
    {
      key: "relationship",
      header: "Relationship",
      render: (rec) =>
        rec.relationship === "Other" && rec.custom_relationship
          ? rec.custom_relationship
          : rec.relationship,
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
        title="Family Members"
        totalCount={pagination?.total ?? rows.length}
        addButtonLabel="+ Add Family Member"
        onAddClick={openAdd}
        canCreate={true}
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((o) => !o)}
        activeFilterCount={activeFilterCount}
        onApplyFilters={(e) => {
          e.preventDefault();
          setApplied({ search, structureId, relationship, status });
          setPage(1);
        }}
        onClearFilters={() => {
          setSearch("");
          setStructureId("");
          setRelationship("");
          setStatus("");
          setApplied({ search: "", structureId: "", relationship: "", status: "" });
          setPage(1);
        }}
        filterContent={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Relationships</option>
              {RELATIONSHIPS.map((rel) => (
                <option key={rel} value={rel}>
                  {rel}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        }
        columns={columns}
        data={rows}
        rowKey={(rec) => rec.id}
        isLoading={isLoading}
        loadingText="Loading family members..."
        emptyText="No family member records found."
        renderActions={(rec) => (
          <div className="flex items-center justify-end gap-1.5">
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
            <button
              type="button"
              onClick={() => toggleStatus(rec)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
            >
              {rec.status === "active" ? "Deactivate" : "Activate"}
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
          {editingRecord ? "Edit Family Member" : "Add Family Member"}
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
                    Family Member Resident *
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
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Related To Resident
            </label>
            <select
              value={form.related_to_resident_id}
              onChange={(e) =>
                setForm({ ...form, related_to_resident_id: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select Primary Resident (optional)</option>
              {residents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.mobile})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Relationship
              </label>
              <select
                value={form.relationship}
                onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {RELATIONSHIPS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>
            {form.relationship === "Other" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Custom Relationship *
                </label>
                <input
                  type="text"
                  value={form.custom_relationship}
                  onChange={(e) =>
                    setForm({ ...form, custom_relationship: e.target.value })
                  }
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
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
                End Date
              </label>
              <input
                type="date"
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <textarea
            rows={2}
            placeholder="Notes..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium"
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
    </>
  );
}
