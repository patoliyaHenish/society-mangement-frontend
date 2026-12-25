"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AdminPageLayout, {
  type AdminTableColumn,
} from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import { useLanguage, type Language } from "@/components/LanguageContext";
import SearchableSelect from "@/components/SearchableSelect";
import { useGetProfileQuery } from "@/store/api/auth.api";
import {
  type Resident,
  type ResidentStatus,
  type ResidentType,
  useCreateResidentMutation,
  useGetPropertyResidentsOptionsQuery,
  useGetResidentByIdQuery,
  useGetResidentsQuery,
  useUpdateResidentMutation,
  useUpdateResidentStatusMutation,
} from "@/store/api/resident.api";
import { useGetSocietyPropertiesQuery } from "@/store/api/societyProperty.api";
import {
  useGetSocietyOptionsQuery,
  useGetStructureOptionsQuery,
} from "@/store/api/societyStructure.api";

const RESIDENT_TYPE_LABELS: Record<ResidentType, string> = {
  primary_owner: "Primary Owner",
  co_owner: "Co-owner",
  tenant: "Tenant",
  family_member: "Family Member",
};

const RELATIONSHIP_OPTIONS = [
  { value: "father", label: "Father" },
  { value: "mother", label: "Mother" },
  { value: "husband", label: "Husband" },
  { value: "wife", label: "Wife" },
  { value: "son", label: "Son" },
  { value: "daughter", label: "Daughter" },
  { value: "brother", label: "Brother" },
  { value: "sister", label: "Sister" },
  { value: "other", label: "Other" },
];

const residentTranslations: Record<
  Language,
  {
    title: string;
    addBtn: string;
    all: string;
    apply: string;
    clear: string;
    no: string;
    residentName: string;
    mobile: string;
    societyName: string;
    propertyNumber: string;
    residentType: string;
    ownershipShare: string;
    relationship: string;
    status: string;
    actions: string;
    view: string;
    edit: string;
    manageProps: string;
    statusBtn: string;
    addTitle: string;
    editTitle: string;
    detailsTitle: string;
    statusModalTitle: string;
    cancel: string;
    create: string;
    update: string;
    confirm: string;
    saving: string;
    empty: string;
    loading: string;
    searchPlaceholder: string;
    statuses: Record<ResidentStatus, string>;
    toasts: {
      created: string;
      updated: string;
      statusUpdated: string;
      operationFailed: string;
      statusFailed: string;
    };
  }
> = {
  en: {
    title: "Residents",
    addBtn: "+ Add Resident",
    all: "All",
    apply: "Apply Filters",
    clear: "Clear Filters",
    no: "Sr. No.",
    residentName: "Resident Name",
    mobile: "Mobile Number",
    societyName: "Society Name",
    propertyNumber: "Property Number",
    residentType: "Resident Type",
    ownershipShare: "Ownership Share",
    relationship: "Relationship",
    status: "Status",
    actions: "Actions",
    view: "View",
    edit: "Edit",
    manageProps: "Manage Properties",
    statusBtn: "Change Status",
    addTitle: "Add Resident",
    editTitle: "Edit Resident",
    detailsTitle: "Resident Details",
    statusModalTitle: "Change Resident Status",
    cancel: "Cancel",
    create: "Create",
    update: "Update",
    confirm: "Confirm",
    saving: "Saving...",
    empty: "No residents found",
    loading: "Loading residents...",
    searchPlaceholder: "Search by name, mobile, email, or property number...",
    statuses: { active: "Active", inactive: "Inactive" },
    toasts: {
      created: "Resident saved successfully",
      updated: "Resident updated successfully",
      statusUpdated: "Resident status updated",
      operationFailed: "Operation failed",
      statusFailed: "Failed to update status",
    },
  },
  hi: {
    title: "निवासी",
    addBtn: "+ निवासी जोड़ें",
    all: "सभी",
    apply: "फ़िल्टर लागू करें",
    clear: "फ़िल्टर साफ़ करें",
    no: "क्र.",
    residentName: "निवासी का नाम",
    mobile: "मोबाइल नंबर",
    societyName: "सोसायटी का नाम",
    propertyNumber: "संपत्ति संख्या",
    residentType: "निवासी प्रकार",
    ownershipShare: "स्वामित्व हिस्सा",
    relationship: "रिश्ता",
    status: "स्थिति",
    actions: "कार्रवाई",
    view: "देखें",
    edit: "संपादित करें",
    manageProps: "संपत्ति प्रबंधित करें",
    statusBtn: "स्थिति बदलें",
    addTitle: "निवासी जोड़ें",
    editTitle: "निवासी संपादित करें",
    detailsTitle: "निवासी विवरण",
    statusModalTitle: "निवासी स्थिति बदलें",
    cancel: "रद्द करें",
    create: "बनाएं",
    update: "अपडेट करें",
    confirm: "पुष्टि करें",
    saving: "सहेजा जा रहा है...",
    empty: "कोई निवासी नहीं मिला",
    loading: "निवासी लोड हो रहे हैं...",
    searchPlaceholder: "नाम, मोबाइल, ईमेल या संपत्ति संख्या से खोजें...",
    statuses: { active: "सक्रिय", inactive: "निष्क्रिय" },
    toasts: {
      created: "निवासी सफलतापूर्वक सहेजा गया",
      updated: "निवासी सफलतापूर्वक अपडेट किया गया",
      statusUpdated: "निवासी की स्थिति अपडेट हो गई",
      operationFailed: "ऑपरेशन विफल रहा",
      statusFailed: "स्थिति अपडेट करने में विफल",
    },
  },
  gu: {
    title: "રહેવાસીઓ",
    addBtn: "+ રહેવાસી ઉમેરો",
    all: "બધા",
    apply: "ફિલ્ટર લાગુ કરો",
    clear: "ફિલ્ટર સાફ કરો",
    no: "ક્રમ",
    residentName: "રહેવાસીનું નામ",
    mobile: "મોબાઇલ નંબર",
    societyName: "સોસાયટીનું નામ",
    propertyNumber: "મિલકત નંબર",
    residentType: "રહેવાસી પ્રકાર",
    ownershipShare: "માલિકી હિસ્સો",
    relationship: "સંબંધ",
    status: "સ્થિતિ",
    actions: "ક્રિયાઓ",
    view: "જુઓ",
    edit: "ફેરફાર કરો",
    manageProps: "મિલકત મેનેજ કરો",
    statusBtn: "સ્થિતિ બદલો",
    addTitle: "રહેવાસી ઉમેરો",
    editTitle: "રહેવાસીમાં ફેરફાર કરો",
    detailsTitle: "રહેવાસીની વિગતો",
    statusModalTitle: "રહેવાસીની સ્થિતિ બદલો",
    cancel: "રદ કરો",
    create: "ઉમેરો",
    update: "અપડેટ કરો",
    confirm: "પુષ્ટિ કરો",
    saving: "સાચવી રહ્યું છે...",
    empty: "કોઈ રહેવાસી મળ્યા નથી",
    loading: "રહેવાસીઓ લોડ થઈ રહ્યા છે...",
    searchPlaceholder: "નામ, મોબાઇલ, ઇમેઇલ અથવા મિલકત નંબરથી શોધો...",
    statuses: { active: "સક્રિય", inactive: "નિષ્ક્રિય" },
    toasts: {
      created: "રહેવાસી સફળતાપૂર્વક સાચવ્યા",
      updated: "રહેવાસી સફળતાપૂર્વક અપડેટ થયા",
      statusUpdated: "રહેવાસીની સ્થિતિ અપડેટ થઈ",
      operationFailed: "કામગીરી નિષ્ફળ ગઈ",
      statusFailed: "સ્થિતિ અપડેટ કરવામાં નિષ્ફળ",
    },
  },
};

export default function ResidentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const t = residentTranslations[lang];

  const { data: profileData, isLoading: profileLoading } = useGetProfileQuery();
  const permissions: string[] = profileData?.user?.permissions ?? [];
  const roleName = profileData?.user?.role || "";
  const isSuperAdmin = roleName === "super_admin";

  const canView = permissions.includes("resident.view");
  const canCreate = permissions.includes("resident.create");
  const canUpdate = permissions.includes("resident.update");
  const canChangeStatus = permissions.includes("resident.change_status");
  const canManageOwners = permissions.includes("property_owner.manage");
  const canManageTenants = permissions.includes("property_tenant.manage");
  const canManageFamily = permissions.includes("property_family_member.manage");
  const canManageProperties =
    canManageOwners || canManageTenants || canManageFamily;

  useEffect(() => {
    if (!profileLoading && profileData && !canView) {
      router.replace("/admin/dashboard");
    }
  }, [profileLoading, profileData, canView, router]);

  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page")) || 1)
  );
  const [limit, setLimit] = useState(
    Math.max(1, Number(searchParams.get("limit")) || 10)
  );

  // Search & 9 Filter states
  const [searchText, setSearchText] = useState("");
  const [filterSocietyId, setFilterSocietyId] = useState("");
  const [filterResidentType, setFilterResidentType] = useState("");
  const [filterPropertyType, setFilterPropertyType] = useState("");
  const [filterPropertyNumber, setFilterPropertyNumber] = useState("");
  const [filterStructureId, setFilterStructureId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterOccupancy, setFilterOccupancy] = useState("");
  const [filterOwnershipType, setFilterOwnershipType] = useState("");
  const [filterTenancyStatus, setFilterTenancyStatus] = useState("");

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    society_id: "",
    resident_type: "",
    property_type: "",
    property_number: "",
    structure_id: "",
    status: "",
    occupancy_status: "",
    ownership_type: "",
    tenancy_status: "",
  });

  const { data: societyOptionsRes } = useGetSocietyOptionsQuery(undefined, {
    skip: !isSuperAdmin,
  });
  const societyOptions = societyOptionsRes?.data ?? [];

  const { data: filterStructuresRes } = useGetStructureOptionsQuery({
    society_id: isSuperAdmin ? filterSocietyId || undefined : undefined,
  });
  const filterStructures = filterStructuresRes?.data ?? [];

  const { data: residentsRes, isLoading } = useGetResidentsQuery(
    {
      search: appliedFilters.search || undefined,
      society_id: appliedFilters.society_id || undefined,
      resident_type: appliedFilters.resident_type || undefined,
      property_type: appliedFilters.property_type || undefined,
      property_number: appliedFilters.property_number || undefined,
      structure_id: appliedFilters.structure_id || undefined,
      status: appliedFilters.status || undefined,
      occupancy_status: appliedFilters.occupancy_status || undefined,
      ownership_type: appliedFilters.ownership_type || undefined,
      tenancy_status: appliedFilters.tenancy_status || undefined,
      page,
      limit,
    },
    { skip: !canView }
  );

  const residents = residentsRes?.data ?? [];
  const pagination = residentsRes?.pagination ?? {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  const [createResident, { isLoading: isCreating }] =
    useCreateResidentMutation();
  const [updateResident, { isLoading: isUpdating }] =
    useUpdateResidentMutation();
  const [updateResidentStatus, { isLoading: isUpdatingStatus }] =
    useUpdateResidentStatusMutation();

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Resident | null>(null);
  const [existingResidentId, setExistingResidentId] = useState("");
  const [formState, setFormState] = useState({
    society_id: "",
    name: "",
    mobile: "",
    email: "",
    profile_image: "",
    residential_address: "",
    status: "active" as ResidentStatus,
    property_id: "",
    resident_type: "primary_owner" as ResidentType,
    ownership_percentage: "100",
    start_date: "",
    end_date: "",
    monthly_rent: "",
    agreement_file: "",
    relationship: "other",
    related_to_resident_id: "",
    move_in_date: "",
    notes: "",
  });

  const { data: formPropertiesRes } = useGetSocietyPropertiesQuery(
    {
      society_id: isSuperAdmin ? formState.society_id || undefined : undefined,
      limit: 200,
    },
    { skip: !modalOpen }
  );
  const formProperties = formPropertiesRes?.data ?? [];

  const { data: propertyResidentsRes } = useGetPropertyResidentsOptionsQuery(
    Number(formState.property_id),
    {
      skip:
        !modalOpen ||
        !formState.property_id ||
        formState.resident_type !== "family_member",
    }
  );
  const propertyResidents = propertyResidentsRes?.data ?? [];

  // View & Status Modals
  const [viewTargetId, setViewTargetId] = useState<number | null>(null);
  const { data: viewRes, isLoading: viewLoading } = useGetResidentByIdQuery(
    viewTargetId!,
    { skip: !viewTargetId }
  );
  const viewTarget = viewRes?.data ?? null;

  const [statusTarget, setStatusTarget] = useState<Resident | null>(null);
  const [nextStatus, setNextStatus] = useState<ResidentStatus>("active");

  const openCreateModal = (preselectedResident?: Resident) => {
    setEditingItem(null);
    setExistingResidentId(
      preselectedResident ? String(preselectedResident.id) : ""
    );
    setFormState({
      society_id: preselectedResident
        ? String(preselectedResident.society_id)
        : isSuperAdmin && societyOptions[0]
          ? String(societyOptions[0].id)
          : "",
      name: preselectedResident?.name || "",
      mobile: preselectedResident?.mobile || "",
      email: preselectedResident?.email || "",
      profile_image: preselectedResident?.profile_image || "",
      residential_address: preselectedResident?.residential_address || "",
      status: preselectedResident?.status || "active",
      property_id: "",
      resident_type: "primary_owner",
      ownership_percentage: "100",
      start_date: new Date().toISOString().split("T")[0],
      end_date: "",
      monthly_rent: "",
      agreement_file: "",
      relationship: "other",
      related_to_resident_id: "",
      move_in_date: "",
      notes: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (item: Resident) => {
    setEditingItem(item);
    setExistingResidentId("");
    setFormState({
      society_id: String(item.society_id),
      name: item.name,
      mobile: item.mobile,
      email: item.email || "",
      profile_image: item.profile_image || "",
      residential_address: item.residential_address || "",
      status: item.status,
      property_id: item.property_id ? String(item.property_id) : "",
      resident_type: item.resident_type || "primary_owner",
      ownership_percentage: item.ownership_percentage
        ? String(item.ownership_percentage)
        : "100",
      start_date: "",
      end_date: "",
      monthly_rent: "",
      agreement_file: "",
      relationship: item.relationship || "other",
      related_to_resident_id: "",
      move_in_date: item.move_in_date
        ? String(item.move_in_date).split("T")[0]
        : "",
      notes: item.notes || "",
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingResidentId && (!formState.name.trim() || !formState.mobile.trim())) {
      toast.error("Full name and mobile number are required");
      return;
    }

    try {
      if (editingItem) {
        await updateResident({
          id: editingItem.id,
          body: {
            name: formState.name.trim(),
            mobile: formState.mobile.trim(),
            email: formState.email.trim() || null,
            profile_image: formState.profile_image.trim() || null,
            residential_address: formState.residential_address.trim() || null,
            move_in_date: formState.move_in_date || null,
            notes: formState.notes.trim() || null,
          },
        }).unwrap();
        toast.success(t.toasts.updated);
      } else {
        await createResident({
          ...(formState.society_id
            ? { society_id: Number(formState.society_id) }
            : {}),
          existing_resident_id: existingResidentId
            ? Number(existingResidentId)
            : null,
          name: formState.name.trim(),
          mobile: formState.mobile.trim(),
          email: formState.email.trim() || null,
          profile_image: formState.profile_image.trim() || null,
          residential_address: formState.residential_address.trim() || null,
          move_in_date: formState.move_in_date || null,
          notes: formState.notes.trim() || null,
          status: formState.status,
          property_id: formState.property_id
            ? Number(formState.property_id)
            : null,
          resident_type: formState.property_id
            ? formState.resident_type
            : null,
          ownership_percentage: formState.ownership_percentage
            ? Number(formState.ownership_percentage)
            : 100,
          start_date: formState.start_date || null,
          end_date: formState.end_date || null,
          monthly_rent: formState.monthly_rent
            ? Number(formState.monthly_rent)
            : null,
          agreement_file: formState.agreement_file.trim() || null,
          relationship: formState.relationship,
          related_to_resident_id: formState.related_to_resident_id
            ? Number(formState.related_to_resident_id)
            : null,
        }).unwrap();
        toast.success(t.toasts.created);
      }
      setModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        t.toasts.operationFailed;
      toast.error(msg);
    }
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusTarget) return;
    try {
      await updateResidentStatus({
        id: statusTarget.id,
        status: nextStatus,
      }).unwrap();
      toast.success(t.toasts.statusUpdated);
      setStatusTarget(null);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        t.toasts.statusFailed;
      toast.error(msg);
    }
  };

  const applyFilters = () => {
    setPage(1);
    setAppliedFilters({
      search: searchText,
      society_id: filterSocietyId,
      resident_type: filterResidentType,
      property_type: filterPropertyType,
      property_number: filterPropertyNumber,
      structure_id: filterStructureId,
      status: filterStatus,
      occupancy_status: filterOccupancy,
      ownership_type: filterOwnershipType,
      tenancy_status: filterTenancyStatus,
    });
  };

  const clearFilters = () => {
    setPage(1);
    setSearchText("");
    setFilterSocietyId("");
    setFilterResidentType("");
    setFilterPropertyType("");
    setFilterPropertyNumber("");
    setFilterStructureId("");
    setFilterStatus("");
    setFilterOccupancy("");
    setFilterOwnershipType("");
    setFilterTenancyStatus("");
    setAppliedFilters({
      search: "",
      society_id: "",
      resident_type: "",
      property_type: "",
      property_number: "",
      structure_id: "",
      status: "",
      occupancy_status: "",
      ownership_type: "",
      tenancy_status: "",
    });
  };

  const columns: AdminTableColumn<Resident>[] = [
    {
      key: "no",
      header: t.no,
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "name",
      header: t.residentName,
      render: (item) => (
        <div className="flex items-center gap-2">
          {item.profile_image ? (
            <img
              src={item.profile_image}
              alt={item.name}
              className="h-7 w-7 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
              {item.name.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="font-semibold text-slate-800">{item.name}</span>
        </div>
      ),
    },
    {
      key: "mobile",
      header: t.mobile,
      render: (item) => item.mobile,
    },
    {
      key: "society_name",
      header: t.societyName,
      render: (item) => item.society_name || "—",
    },
    {
      key: "property_number",
      header: t.propertyNumber,
      render: (item) => item.property_number || "—",
    },
    {
      key: "resident_type",
      header: t.residentType,
      render: (item) =>
        item.resident_type ? (
          <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            {RESIDENT_TYPE_LABELS[item.resident_type] || item.resident_type}
          </span>
        ) : (
          "—"
        ),
    },
    {
      key: "ownership_percentage",
      header: t.ownershipShare,
      render: (item) =>
        item.resident_type === "primary_owner" ||
        item.resident_type === "co_owner"
          ? `${item.ownership_percentage ?? 100}%`
          : "—",
    },
    {
      key: "relationship",
      header: t.relationship,
      render: (item) =>
        item.resident_type === "family_member" && item.relationship ? (
          <span className="capitalize">{item.relationship}</span>
        ) : (
          "—"
        ),
    },
    {
      key: "status",
      header: t.status,
      render: (item) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            item.status === "active"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {t.statuses[item.status]}
        </span>
      ),
    },
    {
      key: "actions",
      header: t.actions,
      render: (item) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {canView && (
            <button
              type="button"
              onClick={() => setViewTargetId(item.id)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              {t.view}
            </button>
          )}
          {canUpdate && (
            <button
              type="button"
              onClick={() => openEditModal(item)}
              className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700 hover:bg-sky-100"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              {t.edit}
            </button>
          )}
          {canManageProperties && (
            <button
              type="button"
              onClick={() => openCreateModal(item)}
              className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 hover:bg-violet-100"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              {t.manageProps}
            </button>
          )}
          {canChangeStatus && (
            <button
              type="button"
              onClick={() => {
                setStatusTarget(item);
                setNextStatus(
                  item.status === "active" ? "inactive" : "active"
                );
              }}
              className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {t.statusBtn}
            </button>
          )}
        </div>
      ),
    },
  ];

  if (!profileLoading && profileData && !canView) {
    return null;
  }

  return (
    <>
      <AdminPageLayout
        title={t.title}
        totalCount={pagination.total}
        addButtonLabel={canCreate ? t.addBtn : undefined}
        onAddClick={canCreate ? () => openCreateModal() : undefined}
        columns={columns}
        data={residents}
        rowKey={(item) => item.row_key || item.id}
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
        filterContent={
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600">
                  Search
                </label>
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {isSuperAdmin && (
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    {t.societyName}
                  </label>
                  <SearchableSelect
                    searchable={true}
                    value={filterSocietyId}
                    placeholder={t.all}
                    options={[
                      { label: t.all, value: "" },
                      ...societyOptions.map((s) => ({
                        label: `${s.name} (${s.society_code})`,
                        value: String(s.id),
                      })),
                    ]}
                    onChange={(val) => {
                      setFilterSocietyId(val);
                      setFilterStructureId("");
                    }}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.residentType}
                </label>
                <SearchableSelect
                  searchable={false}
                  value={filterResidentType}
                  placeholder={t.all}
                  options={[
                    { label: t.all, value: "" },
                    { label: "Primary Owner", value: "primary_owner" },
                    { label: "Co-owner", value: "co_owner" },
                    { label: "Tenant", value: "tenant" },
                    { label: "Family Member", value: "family_member" },
                  ]}
                  onChange={(val) => setFilterResidentType(val)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Property Type
                </label>
                <SearchableSelect
                  searchable={false}
                  value={filterPropertyType}
                  placeholder={t.all}
                  options={[
                    { label: t.all, value: "" },
                    { label: "Flat", value: "flat" },
                    { label: "Row House", value: "row_house" },
                    { label: "Bungalow", value: "bungalow" },
                    { label: "Shop", value: "shop" },
                    { label: "Office", value: "office" },
                    { label: "Other", value: "other" },
                  ]}
                  onChange={(val) => setFilterPropertyType(val)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {t.propertyNumber}
                </label>
                <input
                  type="text"
                  value={filterPropertyNumber}
                  onChange={(e) => setFilterPropertyNumber(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Structure
                </label>
                <SearchableSelect
                  searchable={true}
                  value={filterStructureId}
                  placeholder={t.all}
                  options={[
                    { label: t.all, value: "" },
                    ...filterStructures.map((s) => ({
                      label: s.hierarchy_label || s.name,
                      value: String(s.id),
                    })),
                  ]}
                  onChange={(val) => setFilterStructureId(val)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Resident Status
                </label>
                <SearchableSelect
                  searchable={false}
                  value={filterStatus}
                  placeholder={t.all}
                  options={[
                    { label: t.all, value: "" },
                    { label: t.statuses.active, value: "active" },
                    { label: t.statuses.inactive, value: "inactive" },
                  ]}
                  onChange={(val) => setFilterStatus(val)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Property Occupancy
                </label>
                <SearchableSelect
                  searchable={false}
                  value={filterOccupancy}
                  placeholder={t.all}
                  options={[
                    { label: t.all, value: "" },
                    { label: "Occupied", value: "occupied" },
                    { label: "Vacant", value: "vacant" },
                  ]}
                  onChange={(val) => setFilterOccupancy(val)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Ownership Type
                </label>
                <SearchableSelect
                  searchable={false}
                  value={filterOwnershipType}
                  placeholder={t.all}
                  options={[
                    { label: t.all, value: "" },
                    { label: "Primary", value: "primary" },
                    { label: "Co-owner", value: "co_owner" },
                  ]}
                  onChange={(val) => setFilterOwnershipType(val)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Tenancy Status
                </label>
                <SearchableSelect
                  searchable={false}
                  value={filterTenancyStatus}
                  placeholder={t.all}
                  options={[
                    { label: t.all, value: "" },
                    { label: "Active", value: "active" },
                    { label: "Inactive", value: "inactive" },
                  ]}
                  onChange={(val) => setFilterTenancyStatus(val)}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyFilters}
                className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {t.apply}
              </button>
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.clear}
              </button>
            </div>
          </div>
        }
      />

      {/* Add / Edit Resident Modal */}
      <AnimatedModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        <h2 className="mb-3 text-base font-bold text-slate-900">
          {editingItem ? t.editTitle : t.addTitle}
        </h2>
        <form
          onSubmit={handleFormSubmit}
          className="max-h-[75vh] space-y-4 overflow-y-auto pr-1"
        >
          {/* A. Personal Information */}
          <div className="rounded-lg border border-slate-200 p-3">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
              A. Personal Information
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required={!existingResidentId}
                  disabled={!!existingResidentId}
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, name: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  type="text"
                  required={!existingResidentId}
                  disabled={!!existingResidentId}
                  value={formState.mobile}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, mobile: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled={!!existingResidentId}
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, email: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Profile Image URL
                </label>
                <input
                  type="text"
                  disabled={!!existingResidentId}
                  value={formState.profile_image}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, profile_image: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Residential Address
                </label>
                <input
                  type="text"
                  disabled={!!existingResidentId}
                  value={formState.residential_address}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      residential_address: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Resident Status
                </label>
                <SearchableSelect
                  searchable={false}
                  value={formState.status}
                  options={[
                    { label: t.statuses.active, value: "active" },
                    { label: t.statuses.inactive, value: "inactive" },
                  ]}
                  onChange={(val) =>
                    setFormState((p) => ({
                      ...p,
                      status: val as ResidentStatus,
                    }))
                  }
                />
              </div>
            </div>
          </div>

          {/* B. Property Information (for Add / Manage Properties) */}
          {!editingItem && (
            <div className="rounded-lg border border-slate-200 p-3">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                B. Property Information
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {isSuperAdmin && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Society *
                    </label>
                    <SearchableSelect
                      value={formState.society_id}
                      placeholder="Select Society"
                      options={societyOptions.map((s) => ({
                        label: `${s.name} (${s.society_code})`,
                        value: String(s.id),
                      }))}
                      onChange={(val) =>
                        setFormState((p) => ({
                          ...p,
                          society_id: val,
                          property_id: "",
                        }))
                      }
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Property Number
                  </label>
                  <SearchableSelect
                    searchable={true}
                    value={formState.property_id}
                    placeholder="Select Property"
                    options={[
                      { label: "None", value: "" },
                      ...formProperties.map((p) => ({
                        label: `${p.property_number} (${p.property_type})`,
                        value: String(p.id),
                      })),
                    ]}
                    onChange={(val) =>
                      setFormState((p) => ({
                        ...p,
                        property_id: val,
                        related_to_resident_id: "",
                      }))
                    }
                  />
                </div>

                {formState.property_id && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Resident Type *
                    </label>
                    <SearchableSelect
                      searchable={false}
                      value={formState.resident_type}
                      options={[
                        { label: "Primary Owner", value: "primary_owner" },
                        { label: "Co-owner", value: "co_owner" },
                        { label: "Tenant", value: "tenant" },
                        { label: "Family Member", value: "family_member" },
                      ]}
                      onChange={(val) =>
                        setFormState((p) => ({
                          ...p,
                          resident_type: val as ResidentType,
                        }))
                      }
                    />
                  </div>
                )}
              </div>

              {/* C. Conditional Fields */}
              {formState.property_id &&
                (formState.resident_type === "primary_owner" ||
                  formState.resident_type === "co_owner") && (
                  <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Ownership Share (%)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        step="0.01"
                        value={formState.ownership_percentage}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            ownership_percentage: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Ownership Start Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={formState.start_date}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            start_date: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}

              {formState.property_id &&
                formState.resident_type === "tenant" && (
                  <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Lease Start Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={formState.start_date}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            start_date: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Lease End Date
                      </label>
                      <input
                        type="date"
                        value={formState.end_date}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            end_date: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Monthly Rent Amount
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formState.monthly_rent}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            monthly_rent: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Rental Agreement Document (URL)
                      </label>
                      <input
                        type="text"
                        value={formState.agreement_file}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            agreement_file: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}

              {formState.property_id &&
                formState.resident_type === "family_member" && (
                  <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Relationship *
                      </label>
                      <SearchableSelect
                        searchable={false}
                        value={formState.relationship}
                        options={RELATIONSHIP_OPTIONS}
                        onChange={(val) =>
                          setFormState((p) => ({ ...p, relationship: val }))
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Related To *
                      </label>
                      <SearchableSelect
                        searchable={true}
                        value={formState.related_to_resident_id}
                        placeholder="Select Resident"
                        options={propertyResidents.map((r) => ({
                          label: `${r.name} (${r.mobile})`,
                          value: String(r.id),
                        }))}
                        onChange={(val) =>
                          setFormState((p) => ({
                            ...p,
                            related_to_resident_id: val,
                          }))
                        }
                      />
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* D. Additional Information */}
          <div className="rounded-lg border border-slate-200 p-3">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
              D. Additional Information
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Move-in Date
                </label>
                <input
                  type="date"
                  value={formState.move_in_date}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, move_in_date: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Notes
                </label>
                <input
                  type="text"
                  value={formState.notes}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, notes: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isCreating || isUpdating}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isCreating || isUpdating
                ? t.saving
                : editingItem
                  ? t.update
                  : t.create}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* View Modal */}
      <AnimatedModal
        open={!!viewTargetId}
        onClose={() => setViewTargetId(null)}
      >
        <h2 className="mb-3 text-base font-bold text-slate-900">
          {t.detailsTitle}
        </h2>
        {viewLoading || !viewTarget ? (
          <p className="py-4 text-sm text-slate-500">{t.loading}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {t.residentName}
              </p>
              <p className="mt-0.5 text-slate-800">{viewTarget.name}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">{t.mobile}</p>
              <p className="mt-0.5 text-slate-800">{viewTarget.mobile}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Email</p>
              <p className="mt-0.5 text-slate-800">{viewTarget.email || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">{t.status}</p>
              <p className="mt-0.5 text-slate-800">
                {t.statuses[viewTarget.status]}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-slate-500">
                Residential Address
              </p>
              <p className="mt-0.5 text-slate-800">
                {viewTarget.residential_address || "—"}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-slate-500">Notes</p>
              <p className="mt-0.5 text-slate-800">{viewTarget.notes || "—"}</p>
            </div>
          </div>
        )}
      </AnimatedModal>

      {/* Change Status Modal */}
      <AnimatedModal
        open={!!statusTarget}
        onClose={() => setStatusTarget(null)}
      >
        <h2 className="mb-3 text-base font-bold text-slate-900">
          {t.statusModalTitle}
        </h2>
        <form onSubmit={handleStatusSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.status}
            </label>
            <SearchableSelect
              searchable={false}
              value={nextStatus}
              options={[
                { label: t.statuses.active, value: "active" },
                { label: t.statuses.inactive, value: "inactive" },
              ]}
              onChange={(val) => setNextStatus(val as ResidentStatus)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStatusTarget(null)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isUpdatingStatus}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isUpdatingStatus ? t.saving : t.confirm}
            </button>
          </div>
        </form>
      </AnimatedModal>
    </>
  );
}
