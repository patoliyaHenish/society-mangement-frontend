"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import AdminPageLayout, { AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import SearchableSelect from "@/components/SearchableSelect";
import { useLanguage } from "@/components/LanguageContext";
import { formatDisplayDate as formatDate } from "@/lib/dateFormat";
import {
  OccupantType,
  OccupancyRecord,
  useCreateOccupancyMutation,
  useGetEligibleOwnersQuery,
  useGetEligibleTenantsQuery,
  useGetOccupanciesQuery,
  useGetOccupancyByIdQuery,
  useMoveOutOccupantMutation,
  useUpdateOccupancyMutation,
} from "@/store/api/occupancy.api";
import {
  useGetPropertyFloorsQuery,
  useGetSocietyPropertyOptionsQuery,
} from "@/store/api/societyProperty.api";
import { useGetResidentOptionsQuery } from "@/store/api/resident.api";
import { useGetProfileQuery } from "@/store/api/auth.api";

const TRANSLATIONS = {
  en: {
    title: "Property Occupancy",
    addOccupant: "+ Add Occupant",
    editOccupant: "Edit Occupant",
    viewDetails: "Occupancy Details",
    moveOut: "Move Out",
    moveOutTitle: "Move Out Occupant",
    history: "Occupancy History",
    totalOccupants: "Total Occupants",
    activeOccupants: "Active Occupants",
    inactiveOccupants: "Inactive Occupants",
    ownerOccupants: "Owner Occupants",
    tenantOccupants: "Tenant Occupants",
    srNo: "Sr. No.",
    resident: "Resident",
    mobile: "Mobile",
    property: "Property",
    scope: "Occupancy Scope",
    floor: "Floor",
    occupantType: "Occupant Type",
    primaryPerson: "Primary Person",
    startDate: "Start Date",
    endDate: "End Date",
    status: "Status",
    actions: "Actions",
    entireProperty: "Entire Property",
    specificFloor: "Specific Floor",
    selectProperty: "Select Property",
    selectFloor: "Select Floor",
    selectResident: "Select Resident",
    selectPrimaryOwner: "Select Primary Owner",
    selectPrimaryTenant: "Select Primary Tenant",
    noFloorsAvailable: "No active floors available for this property.",
    noEligibleOwners: "No active owners found for this property/floor.",
    noEligibleTenants: "No active tenants found for this property/floor.",
    relationship: "Relationship",
    remarks: "Remarks",
    reason: "Reason",
    actualMoveOutDate: "Actual Move-out Date",
    active: "Active",
    inactive: "Inactive",
    cancel: "Cancel",
    save: "Save",
    update: "Update",
    confirmMoveOut: "Confirm Move Out",
    loading: "Loading...",
    empty: "No occupancy records found.",
    view: "View",
    edit: "Edit",
    types: {
      owner: "Owner",
      tenant: "Tenant",
      owner_family: "Owner Family Member",
      tenant_family: "Tenant Family Member",
      other: "Other Occupant",
    },
  },
  hi: {
    title: "संपत्ति अधिभोग",
    addOccupant: "+ निवासी जोड़ें",
    editOccupant: "निवासी संपादित करें",
    viewDetails: "अधिभोग विवरण",
    moveOut: "मूव आउट",
    moveOutTitle: "निवासी मूव आउट करें",
    history: "अधिभोग इतिहास",
    totalOccupants: "कुल निवासी",
    activeOccupants: "सक्रिय निवासी",
    inactiveOccupants: "निष्क्रिय निवासी",
    ownerOccupants: "मालिक निवासी",
    tenantOccupants: "किरायेदार निवासी",
    srNo: "क्र.",
    resident: "निवासी",
    mobile: "मोबाइल",
    property: "संपत्ति",
    scope: "अधिभोग दायरा",
    floor: "मंज़िल",
    occupantType: "निवासी प्रकार",
    primaryPerson: "मुख्य व्यक्ति",
    startDate: "प्रारंभ तिथि",
    endDate: "समाप्ति तिथि",
    status: "स्थिति",
    actions: "कार्रवाई",
    entireProperty: "संपूर्ण संपत्ति",
    specificFloor: "विशिष्ट मंज़िल",
    selectProperty: "संपत्ति चुनें",
    selectFloor: "मंज़िल चुनें",
    selectResident: "निवासी चुनें",
    selectPrimaryOwner: "मुख्य मालिक चुनें",
    selectPrimaryTenant: "मुख्य किरायेदार चुनें",
    noFloorsAvailable: "इस संपत्ति के लिए कोई सक्रिय मंज़िल उपलब्ध नहीं है।",
    noEligibleOwners: "इस संपत्ति/मंज़िल के लिए कोई सक्रिय मालिक नहीं मिला।",
    noEligibleTenants: "इस संपत्ति/मंज़िल के लिए कोई सक्रिय किरायेदार नहीं मिला।",
    relationship: "संबंध",
    remarks: "टिप्पणी",
    reason: "कारण",
    actualMoveOutDate: "वास्तविक मूव-आउट तिथि",
    active: "सक्रिय",
    inactive: "निष्क्रिय",
    cancel: "रद्द करें",
    save: "सहेजें",
    update: "अपडेट करें",
    confirmMoveOut: "मूव आउट की पुष्टि करें",
    loading: "लोड हो रहा है...",
    empty: "कोई अधिभोग रिकॉर्ड नहीं मिला।",
    view: "देखें",
    edit: "संपादित करें",
    types: {
      owner: "मालिक",
      tenant: "किरायेदार",
      owner_family: "मालिक का परिवार सदस्य",
      tenant_family: "किरायेदार का परिवार सदस्य",
      other: "अन्य निवासी",
    },
  },
  gu: {
    title: "મિલકત કબજો",
    addOccupant: "+ રહેવાસી ઉમેરો",
    editOccupant: "રહેવાસી સંપાદિત કરો",
    viewDetails: "કબજાની વિગતો",
    moveOut: "મૂવ આઉટ",
    moveOutTitle: "રહેવાસી મૂવ આઉટ કરો",
    history: "કબજાનો ઇતિહાસ",
    totalOccupants: "કુલ રહેવાસીઓ",
    activeOccupants: "સક્રિય રહેવાસીઓ",
    inactiveOccupants: "નિષ્ક્રિય રહેવાસીઓ",
    ownerOccupants: "માલિક રહેવાસીઓ",
    tenantOccupants: "ભાડૂત રહેવાસીઓ",
    srNo: "ક્રમ",
    resident: "રહેવાસી",
    mobile: "મોબાઇલ",
    property: "મિલકત",
    scope: "કબજાનો વિસ્તાર",
    floor: "માળ",
    occupantType: "રહેવાસીનો પ્રકાર",
    primaryPerson: "મુખ્ય વ્યક્તિ",
    startDate: "શરૂઆતની તારીખ",
    endDate: "અંતિમ તારીખ",
    status: "સ્થિતિ",
    actions: "ક્રિયાઓ",
    entireProperty: "સમગ્ર મિલકત",
    specificFloor: "ચોક્કસ માળ",
    selectProperty: "મિલકત પસંદ કરો",
    selectFloor: "માળ પસંદ કરો",
    selectResident: "રહેવાસી પસંદ કરો",
    selectPrimaryOwner: "મુખ્ય માલિક પસંદ કરો",
    selectPrimaryTenant: "મુખ્ય ભાડૂત પસંદ કરો",
    noFloorsAvailable: "આ મિલકત માટે કોઈ સક્રિય માળ ઉપલબ્ધ નથી.",
    noEligibleOwners: "આ મિલકત/માળ માટે કોઈ સક્રિય માલિક મળ્યા નથી.",
    noEligibleTenants: "આ મિલકત/માળ માટે કોઈ સક્રિય ભાડૂત મળ્યા નથી.",
    relationship: "સંબંધ",
    remarks: "નોંધ",
    reason: "કારણ",
    actualMoveOutDate: "વાસ્તવિક મૂવ-આઉટ તારીખ",
    active: "સક્રિય",
    inactive: "નિષ્ક્રિય",
    cancel: "રદ કરો",
    save: "સાચવો",
    update: "અપડેટ કરો",
    confirmMoveOut: "મૂવ આઉટની પુષ્ટિ કરો",
    loading: "લોડ થઈ રહ્યું છે...",
    empty: "કોઈ કબજાનો રેકોર્ડ મળ્યો નથી.",
    view: "જુઓ",
    edit: "સંપાદિત કરો",
    types: {
      owner: "માલિક",
      tenant: "ભાડૂત",
      owner_family: "માલિકના પરિવારના સભ્ય",
      tenant_family: "ભાડૂતના પરિવારના સભ્ય",
      other: "અન્ય રહેવાસી",
    },
  },
};

export default function OccupancyPage() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const { data: profileData } = useGetProfileQuery();
  const userPermissions = profileData?.user?.permissions || [];
  const isSuperAdmin = profileData?.user?.roleName === "super_admin";
  const canView = isSuperAdmin || userPermissions.includes("occupancy.view");
  const canCreate = isSuperAdmin || userPermissions.includes("occupancy.create");
  const canEdit = isSuperAdmin || userPermissions.includes("occupancy.update");
  const canMoveOut = isSuperAdmin || userPermissions.includes("occupancy.move_out");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [filterPropertyId, setFilterPropertyId] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [applied, setApplied] = useState({
    search: "",
    property_id: "",
    occupant_type: "",
    status: "",
  });

  const { data, isLoading } = useGetOccupanciesQuery({
    search: applied.search || undefined,
    property_id: applied.property_id || undefined,
    occupant_type: applied.occupant_type || undefined,
    status: applied.status || undefined,
    page,
    limit,
  });

  const { data: propertiesData } = useGetSocietyPropertyOptionsQuery();
  const { data: residentsData } = useGetResidentOptionsQuery();
  const properties = propertiesData?.data || [];
  const residents = residentsData?.data || [];

  const [createOccupancy, { isLoading: isCreating }] = useCreateOccupancyMutation();
  const [updateOccupancy, { isLoading: isUpdating }] = useUpdateOccupancyMutation();
  const [moveOutOccupant, { isLoading: isMovingOut }] = useMoveOutOccupantMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<OccupancyRecord | null>(null);
  const [moveOutTarget, setMoveOutTarget] = useState<OccupancyRecord | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);

  const [form, setForm] = useState({
    property_id: "",
    occupancy_scope: "whole_property" as "whole_property" | "floor",
    floor_id: "",
    occupant_type: "owner" as OccupantType,
    resident_id: "",
    primary_resident_id: "",
    relationship_to_primary_occupant: "",
    start_date: new Date().toISOString().slice(0, 10),
    remarks: "",
  });

  const [moveOutForm, setMoveOutForm] = useState({
    end_date: new Date().toISOString().slice(0, 10),
    reason: "Moved Out",
    remarks: "",
  });

  const { data: floorsData } = useGetPropertyFloorsQuery(
    { propertyId: form.property_id, active_only: true },
    { skip: !form.property_id }
  );
  const propertyFloors = floorsData?.data || [];

  const floorParam = form.occupancy_scope === "floor" ? form.floor_id || null : null;
  const shouldFetchEligible = Boolean(
    form.property_id && (form.occupancy_scope === "whole_property" || form.floor_id)
  );

  const { data: eligibleOwnersData } = useGetEligibleOwnersQuery(
    { property_id: form.property_id, floor_id: floorParam },
    { skip: !shouldFetchEligible }
  );
  const { data: eligibleTenantsData } = useGetEligibleTenantsQuery(
    { property_id: form.property_id, floor_id: floorParam },
    { skip: !shouldFetchEligible }
  );
  const eligibleOwners = eligibleOwnersData?.data || [];
  const eligibleTenants = eligibleTenantsData?.data || [];

  const { data: detailData } = useGetOccupancyByIdQuery(detailId ?? 0, {
    skip: !detailId,
  });

  const rows = data?.data || [];
  const summary = data?.summary || { total: 0, active: 0, inactive: 0, owners: 0, tenants: 0 };
  const pagination = data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 };

  const openAdd = () => {
    setEditingRecord(null);
    setForm({
      property_id: "",
      occupancy_scope: "whole_property",
      floor_id: "",
      occupant_type: "owner",
      resident_id: "",
      primary_resident_id: "",
      relationship_to_primary_occupant: "",
      start_date: new Date().toISOString().slice(0, 10),
      remarks: "",
    });
    setFormOpen(true);
  };

  const openEdit = (rec: OccupancyRecord) => {
    setEditingRecord(rec);
    setForm({
      property_id: String(rec.property_id),
      occupancy_scope: rec.floor_id ? "floor" : "whole_property",
      floor_id: rec.floor_id ? String(rec.floor_id) : "",
      occupant_type: rec.occupant_type,
      resident_id: String(rec.resident_id),
      primary_resident_id: rec.primary_resident_id ? String(rec.primary_resident_id) : "",
      relationship_to_primary_occupant: rec.relationship_to_primary_occupant || "",
      start_date: rec.start_date ? String(rec.start_date).slice(0, 10) : "",
      remarks: rec.remarks || "",
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        await updateOccupancy({
          id: editingRecord.id,
          body: {
            start_date: form.start_date,
            relationship_to_primary_occupant: form.relationship_to_primary_occupant || null,
            remarks: form.remarks || null,
          },
        }).unwrap();
        toast.success("Occupancy updated");
      } else {
        if (!form.property_id) {
          toast.error(t.selectProperty);
          return;
        }
        if (form.occupancy_scope === "floor" && !form.floor_id) {
          toast.error(t.selectFloor);
          return;
        }
        if (!form.resident_id) {
          toast.error(t.selectResident);
          return;
        }
        const selectedProp = properties.find((p) => p.id === Number(form.property_id));
        await createOccupancy({
          society_id: selectedProp?.society_id,
          property_id: Number(form.property_id),
          occupancy_scope: form.occupancy_scope,
          floor_id: form.occupancy_scope === "floor" ? Number(form.floor_id) : null,
          occupant_type: form.occupant_type,
          resident_id: Number(form.resident_id),
          primary_resident_id: form.primary_resident_id
            ? Number(form.primary_resident_id)
            : null,
          relationship_to_primary_occupant: form.relationship_to_primary_occupant || null,
          start_date: form.start_date,
          remarks: form.remarks || null,
        }).unwrap();
        toast.success("Occupant added");
      }
      setFormOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message || "Failed to save occupancy";
      toast.error(msg);
    }
  };

  const handleMoveOut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moveOutTarget) return;
    try {
      await moveOutOccupant({
        id: moveOutTarget.id,
        end_date: moveOutForm.end_date,
        reason: moveOutForm.reason,
        remarks: moveOutForm.remarks || undefined,
      }).unwrap();
      toast.success("Occupant moved out");
      setMoveOutTarget(null);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message || "Failed to move out occupant";
      toast.error(msg);
    }
  };

  const columns: AdminTableColumn<OccupancyRecord>[] = [
    {
      key: "sr_no",
      header: t.srNo,
      render: (_item, idx) => (page - 1) * limit + idx + 1,
    },
    {
      key: "resident_name",
      header: t.resident,
      render: (rec) => (
        <div>
          <div className="font-medium text-slate-900">{rec.resident_name}</div>
          <div className="text-xs text-slate-500">{rec.resident_mobile}</div>
        </div>
      ),
    },
    {
      key: "property_number",
      header: t.property,
      render: (rec) => (
        <span className="font-medium text-slate-900">{rec.property_number || "—"}</span>
      ),
    },
    {
      key: "occupancy_scope",
      header: t.scope,
      render: (rec) => (
        <span
          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${
            rec.floor_id ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-700"
          }`}
        >
          {rec.floor_id ? `${t.specificFloor} – ${rec.floor_name || ""}` : t.entireProperty}
        </span>
      ),
    },
    {
      key: "occupant_type",
      header: t.occupantType,
      render: (rec) => (
        <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
          {t.types[rec.occupant_type] || rec.occupant_type}
        </span>
      ),
    },
    {
      key: "primary_resident_name",
      header: t.primaryPerson,
      render: (rec) => rec.primary_resident_name || "—",
    },
    {
      key: "start_date",
      header: t.startDate,
      render: (rec) => formatDate(rec.start_date),
    },
    {
      key: "end_date",
      header: t.endDate,
      render: (rec) => formatDate(rec.end_date),
    },
    {
      key: "status",
      header: t.status,
      render: (rec) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            rec.status === "active"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {rec.status === "active" ? t.active : t.inactive}
        </span>
      ),
    },
  ];

  const residentOptionsForType =
    form.occupant_type === "owner"
      ? eligibleOwners
      : form.occupant_type === "tenant"
        ? eligibleTenants
        : residents;

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: t.totalOccupants, value: summary.total, color: "text-slate-900" },
          { label: t.activeOccupants, value: summary.active, color: "text-emerald-700" },
          { label: t.inactiveOccupants, value: summary.inactive, color: "text-slate-500" },
          { label: t.ownerOccupants, value: summary.owners, color: "text-indigo-700" },
          { label: t.tenantOccupants, value: summary.tenants, color: "text-amber-700" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs"
          >
            <div className="text-xs font-medium text-slate-500">{card.label}</div>
            <div className={`mt-1 text-2xl font-bold ${card.color}`}>{card.value}</div>
          </div>
        ))}
      </div>

      <AdminPageLayout
        title={t.title}
        totalCount={pagination.total}
        addButtonLabel={t.addOccupant.replace("+ ", "")}
        onAddClick={openAdd}
        canCreate={canCreate}
        data={rows}
        columns={columns}
        rowKey={(rec) => rec.id}
        isLoading={isLoading}
        loadingText={t.loading}
        emptyText={t.empty}
        page={pagination.page}
        limit={pagination.limit}
        totalPages={pagination.totalPages}
        onPageChange={(p) => setPage(p)}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
        activeFilterCount={Object.values(applied).filter(Boolean).length}
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((prev) => !prev)}
        onApplyFilters={() => {
          setPage(1);
          setApplied({
            search,
            property_id: filterPropertyId,
            occupant_type: filterType,
            status: filterStatus,
          });
        }}
        onClearFilters={() => {
          setSearch("");
          setFilterPropertyId("");
          setFilterType("");
          setFilterStatus("");
          setApplied({ search: "", property_id: "", occupant_type: "", status: "" });
          setPage(1);
        }}
        filterContent={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.resident}</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`${t.resident} / ${t.mobile}`}
                className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.property}</label>
              <SearchableSelect
                value={filterPropertyId}
                placeholder={t.selectProperty}
                options={[
                  { label: "All", value: "" },
                  ...properties.map((p) => ({
                    label: `${p.property_number} (${p.structure_name || "Structure"})`,
                    value: String(p.id),
                  })),
                ]}
                onChange={(val) => setFilterPropertyId(val)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.occupantType}</label>
              <SearchableSelect
                searchable={false}
                value={filterType}
                options={[
                  { label: "All", value: "" },
                  { label: t.types.owner, value: "owner" },
                  { label: t.types.tenant, value: "tenant" },
                  { label: t.types.owner_family, value: "owner_family" },
                  { label: t.types.tenant_family, value: "tenant_family" },
                  { label: t.types.other, value: "other" },
                ]}
                onChange={(val) => setFilterType(val)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.status}</label>
              <SearchableSelect
                searchable={false}
                value={filterStatus}
                options={[
                  { label: "All", value: "" },
                  { label: t.active, value: "active" },
                  { label: t.inactive, value: "inactive" },
                ]}
                onChange={(val) => setFilterStatus(val)}
              />
            </div>
          </div>
        }
        renderActions={(rec) => (
          <div className="flex items-center gap-1.5">
            {canView && (
              <button
                type="button"
                onClick={() => setDetailId(rec.id)}
                className="cursor-pointer rounded-md border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
              >
                {t.view}
              </button>
            )}
            {canEdit && (
              <button
                type="button"
                onClick={() => openEdit(rec)}
                className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.edit}
              </button>
            )}
            {canMoveOut && rec.status === "active" && (
              <button
                type="button"
                onClick={() => {
                  setMoveOutTarget(rec);
                  setMoveOutForm({
                    end_date: new Date().toISOString().slice(0, 10),
                    reason: "Moved Out",
                    remarks: "",
                  });
                }}
                className="cursor-pointer rounded-md border border-amber-200 bg-amber-50/40 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50"
              >
                {t.moveOut}
              </button>
            )}
          </div>
        )}
      />

      {/* Add / Edit Occupant Modal */}
      <AnimatedModal open={formOpen} onClose={() => setFormOpen(false)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          {editingRecord ? t.editOccupant : t.addOccupant.replace("+ ", "")}
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          {!editingRecord && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.property} *
                </label>
                <SearchableSelect
                  value={form.property_id}
                  placeholder={t.selectProperty}
                  options={properties.map((p) => ({
                    label: `${p.property_number} (${p.structure_name || "Structure"})`,
                    value: String(p.id),
                  }))}
                  onChange={(val) =>
                    setForm({
                      ...form,
                      property_id: val,
                      floor_id: "",
                      resident_id: "",
                      primary_resident_id: "",
                    })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">{t.scope} *</label>
                <div className="mt-1.5 flex gap-4 text-xs font-medium text-slate-700">
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="radio"
                      name="occupancy_scope"
                      checked={form.occupancy_scope === "whole_property"}
                      onChange={() =>
                        setForm({
                          ...form,
                          occupancy_scope: "whole_property",
                          floor_id: "",
                          resident_id: "",
                          primary_resident_id: "",
                        })
                      }
                    />
                    {t.entireProperty}
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="radio"
                      name="occupancy_scope"
                      checked={form.occupancy_scope === "floor"}
                      onChange={() =>
                        setForm({
                          ...form,
                          occupancy_scope: "floor",
                          resident_id: "",
                          primary_resident_id: "",
                        })
                      }
                    />
                    {t.specificFloor}
                  </label>
                </div>
              </div>

              {form.occupancy_scope === "floor" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.selectFloor} *
                  </label>
                  {propertyFloors.length === 0 ? (
                    <p className="mt-1 text-xs text-amber-600">{t.noFloorsAvailable}</p>
                  ) : (
                    <SearchableSelect
                      value={form.floor_id}
                      placeholder={t.selectFloor}
                      options={propertyFloors.map((f) => ({
                        label: `${f.floor_name}${
                          f.floor_number !== null && f.floor_number !== undefined
                            ? ` (Floor ${f.floor_number})`
                            : ""
                        }`,
                        value: String(f.id),
                      }))}
                      onChange={(val) =>
                        setForm({
                          ...form,
                          floor_id: val,
                          resident_id: "",
                          primary_resident_id: "",
                        })
                      }
                    />
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.occupantType} *
                </label>
                <SearchableSelect
                  searchable={false}
                  value={form.occupant_type}
                  options={[
                    { label: t.types.owner, value: "owner" },
                    { label: t.types.tenant, value: "tenant" },
                    { label: t.types.owner_family, value: "owner_family" },
                    { label: t.types.tenant_family, value: "tenant_family" },
                    { label: t.types.other, value: "other" },
                  ]}
                  onChange={(val) =>
                    setForm({
                      ...form,
                      occupant_type: val as OccupantType,
                      resident_id: "",
                      primary_resident_id: "",
                    })
                  }
                />
              </div>

              {form.occupant_type === "owner_family" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.selectPrimaryOwner}
                  </label>
                  <SearchableSelect
                    value={form.primary_resident_id}
                    placeholder={t.selectPrimaryOwner}
                    options={eligibleOwners.map((o) => ({
                      label: `${o.name} (${o.mobile})`,
                      value: String(o.id),
                    }))}
                    onChange={(val) => setForm({ ...form, primary_resident_id: val })}
                  />
                </div>
              )}

              {form.occupant_type === "tenant_family" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.selectPrimaryTenant}
                  </label>
                  <SearchableSelect
                    value={form.primary_resident_id}
                    placeholder={t.selectPrimaryTenant}
                    options={eligibleTenants.map((o) => ({
                      label: `${o.name} (${o.mobile})`,
                      value: String(o.id),
                    }))}
                    onChange={(val) => setForm({ ...form, primary_resident_id: val })}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.resident} *
                </label>
                {form.occupant_type === "owner" &&
                  shouldFetchEligible &&
                  eligibleOwners.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">{t.noEligibleOwners}</p>
                  )}
                {form.occupant_type === "tenant" &&
                  shouldFetchEligible &&
                  eligibleTenants.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">{t.noEligibleTenants}</p>
                  )}
                <SearchableSelect
                  value={form.resident_id}
                  placeholder={t.selectResident}
                  options={residentOptionsForType.map((r) => ({
                    label: `${r.name} (${r.mobile})`,
                    value: String(r.id),
                  }))}
                  onChange={(val) => setForm({ ...form, resident_id: val })}
                />
              </div>
            </>
          )}

          {(form.occupant_type === "owner_family" ||
            form.occupant_type === "tenant_family" ||
            form.occupant_type === "other") && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.relationship}
              </label>
              <input
                type="text"
                value={form.relationship_to_primary_occupant}
                onChange={(e) =>
                  setForm({ ...form, relationship_to_primary_occupant: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">{t.startDate} *</label>
            <input
              type="date"
              required
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">{t.remarks}</label>
            <textarea
              rows={2}
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isCreating || isUpdating}
              className="cursor-pointer rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {editingRecord ? t.update : t.save}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* Move Out Modal */}
      <AnimatedModal open={Boolean(moveOutTarget)} onClose={() => setMoveOutTarget(null)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">{t.moveOutTitle}</h2>
        <form onSubmit={handleMoveOut} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.actualMoveOutDate} *
            </label>
            <input
              type="date"
              required
              value={moveOutForm.end_date}
              onChange={(e) => setMoveOutForm({ ...moveOutForm, end_date: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t.reason}</label>
            <input
              type="text"
              value={moveOutForm.reason}
              onChange={(e) => setMoveOutForm({ ...moveOutForm, reason: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t.remarks}</label>
            <textarea
              rows={2}
              value={moveOutForm.remarks}
              onChange={(e) => setMoveOutForm({ ...moveOutForm, remarks: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMoveOutTarget(null)}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isMovingOut}
              className="cursor-pointer rounded-md bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {t.confirmMoveOut}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* View Occupancy Details & History Modal */}
      <AnimatedModal open={Boolean(detailId)} onClose={() => setDetailId(null)}>
        <h2 className="mb-4 text-lg font-bold text-slate-900">{t.viewDetails}</h2>
        {!detailData?.data ? (
          <p className="text-sm text-slate-500">{t.loading}</p>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 p-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.resident}</p>
                <p className="font-semibold text-slate-900">{detailData.data.resident_name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.property}</p>
                <p className="font-semibold text-slate-900">{detailData.data.property_number}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.scope}</p>
                <p className="font-medium text-slate-800">
                  {detailData.data.floor_id
                    ? `${t.specificFloor} – ${detailData.data.floor_name}`
                    : t.entireProperty}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.occupantType}</p>
                <p className="font-medium text-slate-800">
                  {t.types[detailData.data.occupant_type]}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.startDate}</p>
                <p>{formatDate(detailData.data.start_date)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.endDate}</p>
                <p>{formatDate(detailData.data.end_date)}</p>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-800">{t.history}</h3>
              <div className="max-h-60 space-y-2 overflow-y-auto">
                {(detailData.history || []).map((h) => (
                  <div
                    key={h.id}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span className="capitalize">{h.action.replace("_", " ")}</span>
                      <span className="text-slate-500">{formatDate(h.created_at)}</span>
                    </div>
                    {h.reason && <div className="mt-0.5 text-slate-600">{h.reason}</div>}
                    {h.remarks && <div className="mt-0.5 text-slate-500">{h.remarks}</div>}
                    {h.performed_by_name && (
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        By {h.performed_by_name}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AnimatedModal>
    </>
  );
}
