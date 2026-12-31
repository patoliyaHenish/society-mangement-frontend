"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import SearchableSelect from "@/components/SearchableSelect";
import {
  useCreateTenantMutation,
  useGetTenantByIdQuery,
  useGetTenantsQuery,
  useTenantActionMutation,
  useUpdateTenantMutation,
  type TenantRecord,
} from "@/store/api/tenant.api";
import { useGetResidentOptionsQuery } from "@/store/api/resident.api";
import { useGetSocietyStructuresQuery } from "@/store/api/societyStructure.api";
import {
  useGetPropertyFloorsQuery,
  useGetSocietyPropertiesQuery,
} from "@/store/api/societyProperty.api";
import { useGetProfileQuery } from "@/store/api/auth.api";
import { useGetSocietyOptionsQuery } from "@/store/api/society.api";

import { formatDisplayDate } from "@/lib/dateFormat";

const formatDate = (v?: string | null) => formatDisplayDate(v);

export default function TenantsPage() {
  const { data: profileData } = useGetProfileQuery();
  const userPermissions = profileData?.user?.permissions || [];
  const isSuperAdmin = profileData?.user?.roleName === "super_admin";
  const canCreate = isSuperAdmin || userPermissions.includes("tenant.create");
  const canEdit = isSuperAdmin || userPermissions.includes("tenant.update");
  const canRenew = isSuperAdmin || userPermissions.includes("tenant.renew");
  const canTerminate = isSuperAdmin || userPermissions.includes("tenant.terminate");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [structureId, setStructureId] = useState("");
  const [tenantType, setTenantType] = useState("");
  const [tenancyStatus, setTenancyStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [applied, setApplied] = useState({
    search: "",
    structureId: "",
    tenantType: "",
    tenancyStatus: "",
    startDate: "",
    endDate: "",
  });

  const { data, isLoading } = useGetTenantsQuery({
    page,
    limit,
    search: applied.search || undefined,
    structure_id: applied.structureId || undefined,
    tenant_type: applied.tenantType || undefined,
    tenancy_status: applied.tenancyStatus || undefined,
    start_date: applied.startDate || undefined,
    end_date: applied.endDate || undefined,
  });

  const { data: societiesData } = useGetSocietyOptionsQuery();
  const { data: structuresData } = useGetSocietyStructuresQuery({});
  const { data: propertiesData } = useGetSocietyPropertiesQuery({});
  const { data: residentsData } = useGetResidentOptionsQuery();

  const [createTenant, { isLoading: isCreating }] = useCreateTenantMutation();
  const [updateTenant, { isLoading: isUpdating }] = useUpdateTenantMutation();
  const [tenantAction, { isLoading: isActing }] = useTenantActionMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TenantRecord | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [renewOpen, setRenewOpen] = useState(false);
  const [renewRecord, setRenewRecord] = useState<TenantRecord | null>(null);
  const [renewForm, setRenewForm] = useState({
    agreement_start_date: new Date().toISOString().slice(0, 10),
    agreement_end_date: "",
    monthly_rent: "",
    notes: "",
  });

  const { data: detailData } = useGetTenantByIdQuery(detailId ?? 0, {
    skip: !detailId,
  });

  const [form, setForm] = useState({
    society_id: "",
    structure_id: "",
    property_id: "",
    occupancy_scope: "whole_property" as "whole_property" | "floor",
    floor_id: "",
    resident_mode: "existing" as "existing" | "new",
    resident_id: "",
    name: "",
    mobile: "",
    email: "",
    tenant_type: "primary" as "primary" | "additional",
    rent_agreement: null as File | null,
    aadhar_card_photo: null as File | null,
    move_in_date: "",
    move_out_date: "",
    notes: "",
  });
  const [aadharPreview, setAadharPreview] = useState<string>("");

  const rows = data?.data || [];
  const pagination = data?.pagination;
  const societies = (societiesData?.data || []).filter((s) => s.status === "active");
  const structures = structuresData?.data || [];
  const activeStructures = structures.filter(
    (s) =>
      s.status === "active" &&
      (!form.society_id || String(s.society_id) === String(form.society_id))
  );
  const properties = propertiesData?.data || [];
  const activeProperties = properties.filter(
    (p) =>
      p.property_status === "active" &&
      (!form.society_id || String(p.society_id) === String(form.society_id)) &&
      (!form.structure_id || String(p.structure_id) === String(form.structure_id))
  );
  const residents = residentsData?.data || [];
  const activeFilterCount = Object.values(applied).filter(Boolean).length;

  const { data: propertyFloorsData } = useGetPropertyFloorsQuery(
    { propertyId: form.property_id, active_only: true },
    { skip: !form.property_id }
  );
  const propertyFloors = propertyFloorsData?.data || [];

  const openAdd = () => {
    setEditingRecord(null);
    setAadharPreview("");
    setForm({
      society_id: "",
      structure_id: "",
      property_id: "",
      occupancy_scope: "whole_property",
      floor_id: "",
      resident_mode: "existing",
      resident_id: "",
      name: "",
      mobile: "",
      email: "",
      tenant_type: "primary",
      rent_agreement: null,
      aadhar_card_photo: null,
      move_in_date: "",
      move_out_date: "",
      notes: "",
    });
    setFormOpen(true);
  };

  const openEdit = (rec: TenantRecord) => {
    setEditingRecord(rec);
    setAadharPreview("");
    setForm({
      society_id: rec.society_id ? String(rec.society_id) : "",
      structure_id: rec.structure_id ? String(rec.structure_id) : "",
      property_id: String(rec.property_id),
      occupancy_scope: rec.floor_id ? "floor" : "whole_property",
      floor_id: rec.floor_id ? String(rec.floor_id) : "",
      resident_mode: "existing",
      resident_id: String(rec.resident_id),
      name: rec.tenant_name || "",
      mobile: rec.tenant_mobile || "",
      email: rec.tenant_email || "",
      tenant_type: rec.tenant_type,
      rent_agreement: null,
      aadhar_card_photo: null,
      move_in_date: rec.move_in_date ? String(rec.move_in_date).slice(0, 10) : "",
      move_out_date: rec.move_out_date ? String(rec.move_out_date).slice(0, 10) : "",
      notes: rec.notes || "",
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        await updateTenant({
          id: editingRecord.id,
          body: {
            tenant_type: form.tenant_type,
            move_in_date: form.move_in_date || null,
            move_out_date: form.move_out_date || null,
            notes: form.notes || null,
          },
        }).unwrap();
        toast.success("Tenant updated");
      } else {
        if (!form.property_id) {
          toast.error("Please select a property");
          return;
        }
        if (form.occupancy_scope === "floor" && !form.floor_id) {
          toast.error("Please select a floor");
          return;
        }
        const selectedProp = properties.find((p) => p.id === Number(form.property_id));
        const payload: Record<string, unknown> = {
          society_id: selectedProp?.society_id,
          property_id: Number(form.property_id),
          occupancy_scope: form.occupancy_scope,
          floor_id: form.occupancy_scope === "floor" ? Number(form.floor_id) : null,
          tenant_type: form.tenant_type,
          move_in_date: form.move_in_date || null,
          move_out_date: form.move_out_date || null,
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
        await createTenant(payload).unwrap();
        toast.success("Tenant assigned");
      }
      setFormOpen(false);
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to save tenant";
      toast.error(msg);
    }
  };

  const handleRenew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewRecord) return;
    try {
      await tenantAction({
        id: renewRecord.id,
        action: "renew",
        agreement_start_date: renewForm.agreement_start_date || null,
        agreement_end_date: renewForm.agreement_end_date || null,
        monthly_rent: renewForm.monthly_rent ? Number(renewForm.monthly_rent) : null,
        notes: renewForm.notes || null,
      }).unwrap();
      toast.success("Tenancy renewed");
      setRenewOpen(false);
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to renew tenancy";
      toast.error(msg);
    }
  };

  const handleTerminateOrComplete = async (
    rec: TenantRecord,
    action: "terminate" | "complete"
  ) => {
    const label = action === "terminate" ? "Terminate" : "Mark Completed";
    if (!confirm(`${label} tenancy for ${rec.tenant_name} on ${rec.property_number}?`)) return;
    try {
      await tenantAction({ id: rec.id, action }).unwrap();
      toast.success(`Tenancy ${action === "terminate" ? "terminated" : "completed"}`);
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Action failed";
      toast.error(msg);
    }
  };

  const columns: AdminTableColumn<TenantRecord>[] = [
    {
      key: "sr_no",
      header: "Sr. No.",
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "society_name",
      header: "Society",
      render: (rec) => <span className="font-medium text-slate-900">{rec.society_name || "—"}</span>,
    },
    {
      key: "structure_name",
      header: "Structure",
      render: (rec) => rec.structure_name || "—",
    },
    {
      key: "property_number",
      header: "Property / Scope",
      render: (rec) => {
        const scopeLabel = rec.floor_id
          ? rec.floor_name || `Floor #${rec.floor_id}`
          : "Entire Property";
        return (
          <div>
            <div className="font-medium text-slate-900">
              {scopeLabel} – {rec.property_number || "—"}
            </div>
            <div className="text-xs text-slate-500">
              {rec.floor_id ? "Specific Floor" : "Whole Property"}
            </div>
          </div>
        );
      },
    },
    {
      key: "tenant_name",
      header: "Tenant",
      render: (rec) => (
        <div>
          <div className="font-medium text-slate-900">{rec.tenant_name}</div>
          <div className="text-xs text-slate-500">{rec.tenant_mobile}</div>
        </div>
      ),
    },
    {
      key: "tenant_type",
      header: "Type",
      render: (rec) => (
        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {rec.tenant_type === "primary" ? "Primary" : "Additional"}
        </span>
      ),
    },
    {
      key: "rent_agreement",
      header: "Rent Agreement",
      render: () => <span className="text-xs text-slate-500">—</span>,
    },
    {
      key: "tenancy_status",
      header: "Status",
      render: (rec) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            rec.tenancy_status === "active"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {rec.tenancy_status}
        </span>
      ),
    },
  ];

  return (
    <>
      <AdminPageLayout
        title="Tenants"
        totalCount={pagination?.total ?? rows.length}
        addButtonLabel="+ Add Tenant"
        onAddClick={openAdd}
        canCreate={true}
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((o) => !o)}
        activeFilterCount={activeFilterCount}
        onApplyFilters={(e) => {
          e.preventDefault();
          setApplied({ search, structureId, tenantType, tenancyStatus, startDate, endDate });
          setPage(1);
        }}
        onClearFilters={() => {
          setSearch("");
          setStructureId("");
          setTenantType("");
          setTenancyStatus("");
          setStartDate("");
          setEndDate("");
          setApplied({
            search: "",
            structureId: "",
            tenantType: "",
            tenancyStatus: "",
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
              placeholder="Search tenant, mobile, property..."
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
              value={tenantType}
              onChange={(e) => setTenantType(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Tenant Types</option>
              <option value="primary">Primary Tenant</option>
              <option value="additional">Additional Tenant</option>
            </select>
            <select
              value={tenancyStatus}
              onChange={(e) => setTenancyStatus(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="terminated">Terminated</option>
              <option value="completed">Completed</option>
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
        loadingText="Loading tenant records..."
        emptyText="No tenant records found."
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
            {rec.tenancy_status === "active" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setRenewRecord(rec);
                    setRenewForm({
                      agreement_start_date: new Date().toISOString().slice(0, 10),
                      agreement_end_date: "",
                      monthly_rent: rec.monthly_rent ? String(rec.monthly_rent) : "",
                      notes: "",
                    });
                    setRenewOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                >
                  Renew
                </button>
                <button
                  type="button"
                  onClick={() => handleTerminateOrComplete(rec, "terminate")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Terminate
                </button>
                <button
                  type="button"
                  onClick={() => handleTerminateOrComplete(rec, "complete")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Complete
                </button>
              </>
            )}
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
          {editingRecord ? "Edit Tenant" : "Add Tenant"}
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          {!editingRecord && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Society *
                </label>
                <SearchableSelect
                  value={form.society_id}
                  placeholder="Select Society"
                  options={societies.map((s) => ({
                    label: `${s.name} (${s.society_code})`,
                    value: String(s.id),
                  }))}
                  onChange={(val) =>
                    setForm({
                      ...form,
                      society_id: val,
                      structure_id: "",
                      property_id: "",
                      floor_id: "",
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Society Structure *
                </label>
                <SearchableSelect
                  value={form.structure_id}
                  placeholder="Select Structure"
                  options={activeStructures.map((st) => ({
                    label: `${st.name} (${st.structure_type})`,
                    value: String(st.id),
                  }))}
                  onChange={(val) =>
                    setForm({
                      ...form,
                      structure_id: val,
                      property_id: "",
                      floor_id: "",
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Property *
                </label>
                <SearchableSelect
                  value={form.property_id}
                  placeholder="Select Property"
                  options={activeProperties.map((p) => ({
                    label: `${p.property_number} (${p.structure_name || "Structure"})`,
                    value: String(p.id),
                  }))}
                  onChange={(val) =>
                    setForm({ ...form, property_id: val, floor_id: "" })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Occupancy Scope *
                </label>
                <div className="mt-1.5 flex gap-4 text-xs font-medium text-slate-700">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="occupancy_scope"
                      checked={form.occupancy_scope === "whole_property"}
                      onChange={() =>
                        setForm({ ...form, occupancy_scope: "whole_property", floor_id: "" })
                      }
                    />
                    Entire Property
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="occupancy_scope"
                      checked={form.occupancy_scope === "floor"}
                      onChange={() => setForm({ ...form, occupancy_scope: "floor" })}
                    />
                    Specific Floor
                  </label>
                </div>
              </div>
              {form.occupancy_scope === "floor" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Select Floor *
                  </label>
                  {propertyFloors.length === 0 ? (
                    <p className="mt-1 text-xs text-amber-600">
                      No active floors available for this property.
                    </p>
                  ) : (
                    <select
                      value={form.floor_id}
                      onChange={(e) => setForm({ ...form, floor_id: e.target.value })}
                      required
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="">Select Floor</option>
                      {propertyFloors.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.floor_name}
                          {f.floor_number !== null && f.floor_number !== undefined
                            ? ` (Floor ${f.floor_number})`
                            : ""}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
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
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Tenant Type
            </label>
            <select
              value={form.tenant_type}
              onChange={(e) =>
                setForm({
                  ...form,
                  tenant_type: e.target.value as "primary" | "additional",
                })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="primary">Primary Tenant</option>
              <option value="additional">Additional Tenant</option>
            </select>
          </div>

          {/* Rent Agreement Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Rent Agreement
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setForm({ ...form, rent_agreement: file });
              }}
              className="mt-1 block w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
            />
            {form.rent_agreement && (
              <div className="mt-1.5 flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800">
                <span className="truncate font-medium">
                  {form.rent_agreement.name}
                </span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, rent_agreement: null })}
                  className="ml-2 cursor-pointer font-semibold text-rose-600 hover:text-rose-700"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Aadhar Card Photo Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Aadhar Card Photo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setForm({ ...form, aadhar_card_photo: file });
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => setAadharPreview(String(reader.result || ""));
                  reader.readAsDataURL(file);
                } else {
                  setAadharPreview("");
                }
              }}
              className="mt-1 block w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
            />
            {form.aadhar_card_photo && (
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800">
                  <span className="truncate font-medium">
                    {form.aadhar_card_photo.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setForm({ ...form, aadhar_card_photo: null });
                      setAadharPreview("");
                    }}
                    className="ml-2 cursor-pointer font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Remove
                  </button>
                </div>
                {aadharPreview && (
                  <img
                    src={aadharPreview}
                    alt="Aadhar Card Preview"
                    className="h-28 w-auto rounded-lg border border-slate-200 object-cover"
                  />
                )}
              </div>
            )}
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

      {/* Renew Modal */}
      <AnimatedModal open={renewOpen} onClose={() => setRenewOpen(false)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Renew Tenancy
        </h2>
        <form onSubmit={handleRenew} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                New Start Date
              </label>
              <input
                type="date"
                value={renewForm.agreement_start_date}
                onChange={(e) =>
                  setRenewForm({ ...renewForm, agreement_start_date: e.target.value })
                }
                required
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                New End Date
              </label>
              <input
                type="date"
                value={renewForm.agreement_end_date}
                onChange={(e) =>
                  setRenewForm({ ...renewForm, agreement_end_date: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Monthly Rent
            </label>
            <input
              type="number"
              value={renewForm.monthly_rent}
              onChange={(e) =>
                setRenewForm({ ...renewForm, monthly_rent: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenewOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isActing}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isActing ? "Renewing..." : "Renew"}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* Details & History Modal */}
      <AnimatedModal open={Boolean(detailId)} onClose={() => setDetailId(null)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Tenant Details & History
        </h2>
        {detailData?.data ? (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="font-semibold text-slate-900">
                {detailData.data.property_number} — {detailData.data.tenant_name}
              </p>
              <p className="text-xs text-slate-500">
                {detailData.data.tenant_type} • {detailData.data.tenancy_status}
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                Tenancy History
              </h3>
              <div className="max-h-60 space-y-2 overflow-y-auto">
                {(detailData.history || []).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{h.tenant_name}</p>
                      <p className="text-slate-500">
                        {formatDate(h.agreement_start_date)} → {formatDate(h.agreement_end_date)}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {h.tenancy_status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Loading...</p>
        )}
      </AnimatedModal>
    </>
  );
}
