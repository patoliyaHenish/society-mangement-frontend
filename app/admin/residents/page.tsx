"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AdminPageLayout, {
  type AdminTableColumn,
} from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import { useLanguage, type Language } from "@/components/LanguageContext";
import { encodeId } from "@/lib/hashId";
import { formatDisplayDate, formatDisplayDateTime } from "@/lib/dateFormat";
import SearchableSelect from "@/components/SearchableSelect";
import { useGetProfileQuery } from "@/store/api/auth.api";
import { useGetSocietyOptionsQuery as useSearchSocietyOptionsQuery } from "@/store/api/society.api";
import {
  type Resident,
  type ResidentStatus,
  type ResidentType,
  useCreateResidentMutation,
  useDeleteResidentMutation,
  useRestoreResidentMutation,
  useGetPropertyResidentsOptionsQuery,
  useGetResidentByIdQuery,
  useGetResidentsQuery,
  useUpdateResidentMutation,
  useUpdateResidentStatusMutation,
  useArchiveResidentMutation,
  useImportResidentsMutation,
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
    showArchived: string;
    showingArchived: string;
    exportExcel: string;
    exporting: string;
    importCsv: string;
    importing: string;
    archive: string;
    restore: string;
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
    title: "Residents/Users",
    addBtn: "+ Add Resident/User",
    all: "All",
    apply: "Apply Filters",
    clear: "Clear Filters",
    no: "Sr. No.",
    residentName: "Resident/User Name",
    mobile: "Mobile Number",
    societyName: "Society Name",
    propertyNumber: "Property Number",
    residentType: "Resident/User Type",
    ownershipShare: "Ownership Share",
    relationship: "Relationship",
    status: "Status",
    actions: "Actions",
    view: "View",
    edit: "Edit",
    manageProps: "Manage Properties",
    statusBtn: "Change Status",
    addTitle: "Add Resident/User",
    editTitle: "Edit Resident/User",
    detailsTitle: "Resident/User Details",
    statusModalTitle: "Change Resident/User Status",
    cancel: "Cancel",
    create: "Create",
    update: "Update",
    confirm: "Confirm",
    saving: "Saving...",
    empty: "No residents/users found",
    loading: "Loading residents/users...",
    searchPlaceholder: "Search by name, mobile, email, or property number...",
    showArchived: "Show Archived",
    showingArchived: "Showing Archived",
    exportExcel: "Export Excel",
    exporting: "Exporting...",
    importCsv: "Import CSV",
    importing: "Importing...",
    archive: "Archive",
    restore: "Restore",
    statuses: { active: "Active", inactive: "Inactive" },
    toasts: {
      created: "Resident/User saved successfully",
      updated: "Resident/User updated successfully",
      statusUpdated: "Resident/User status updated",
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
    showArchived: "संग्रहीत दिखाएं",
    showingArchived: "संग्रहीत दिख रहा है",
    exportExcel: "Excel निर्यात करें",
    exporting: "निर्यात हो रहा है...",
    importCsv: "CSV आयात करें",
    importing: "आयात हो रहा है...",
    archive: "संग्रहित करें",
    restore: "पुनर्स्थापित करें",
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
    showArchived: "આર્કાઇવ કરેલ બતાવો",
    showingArchived: "આર્કાઇવ કરેલ બતાવી રહ્યું છે",
    exportExcel: "Excel નિકાસ કરો",
    exporting: "નિકાસ થઈ રહ્યું છે...",
    importCsv: "CSV આયાત કરો",
    importing: "આયાત થઈ રહ્યું છે...",
    archive: "આર્કાઇવ કરો",
    restore: "પુનઃસ્થાપિત કરો",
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
  const canArchive = false;
  const canRestore = permissions.includes("resident.restore");
  const canImport = permissions.includes("resident.import");
  const canExport = permissions.includes("resident.export");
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
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [filterFirstName, setFilterFirstName] = useState(
    () => searchParams.get("first_name") || ""
  );
  const [filterLastName, setFilterLastName] = useState(
    () => searchParams.get("last_name") || ""
  );
  const [filterResidentCode, setFilterResidentCode] = useState("");
  const [filterSocietyName, setFilterSocietyName] = useState(
    searchParams.get("society_name") || ""
  );
  const [filterSocietyCode, setFilterSocietyCode] = useState(
    searchParams.get("society_code") || ""
  );
  const [filterEmail, setFilterEmail] = useState(
    () => searchParams.get("email") || ""
  );
  const [filterMobile, setFilterMobile] = useState(
    () => searchParams.get("mobile") || ""
  );
  const [filterCreatedAt, setFilterCreatedAt] = useState(
    () => searchParams.get("created_at") || ""
  );
  const [filterUpdatedAt, setFilterUpdatedAt] = useState(
    () => searchParams.get("updated_at") || ""
  );
  const [filterCreatedBy, setFilterCreatedBy] = useState(
    () => searchParams.get("created_by") || ""
  );
  const [filterUpdatedBy, setFilterUpdatedBy] = useState(
    () => searchParams.get("updated_by") || ""
  );
  const [showDeleted, setShowDeleted] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("show_deleted") === "true"
  );
  const [filterDeletedAt, setFilterDeletedAt] = useState(
    () =>
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("deleted_at")) ||
      ""
  );
  const [filterDeletedBy, setFilterDeletedBy] = useState(
    () =>
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("deleted_by")) ||
      ""
  );
  const [appliedDeletedAt, setAppliedDeletedAt] = useState(filterDeletedAt);
  const [appliedDeletedBy, setAppliedDeletedBy] = useState(filterDeletedBy);
  const [filterWpNumber, setFilterWpNumber] = useState(
    () =>
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("wp_number")) ||
      ""
  );
  const [appliedWpNumber, setAppliedWpNumber] = useState(filterWpNumber);
  const [filterStatusReason, setFilterStatusReason] = useState(
    () => searchParams.get("status_reason") || ""
  );
  const [appliedStatusReason, setAppliedStatusReason] = useState(filterStatusReason);
  const [filterNotes, setFilterNotes] = useState(
    () => searchParams.get("notes") || ""
  );
  const [appliedNotes, setAppliedNotes] = useState(filterNotes);
  const [filterStatusUpdatedAt, setFilterStatusUpdatedAt] = useState(
    () => searchParams.get("status_updated_at") || ""
  );
  const [filterMoveInDate, setFilterMoveInDate] = useState(
    () => searchParams.get("move_in_date") || ""
  );
  const [filterSocietyId, setFilterSocietyId] = useState(
    () => searchParams.get("society_id") || ""
  );
  const [societySearch, setSocietySearch] = useState("");
  const { data: societySearchRes } = useSearchSocietyOptionsQuery(
    { search: societySearch.trim() },
    { skip: societySearch.trim().length === 0 }
  );
  const [filterResidentType, setFilterResidentType] = useState(
    () => searchParams.get("resident_type") || ""
  );
  const [filterPropertyType, setFilterPropertyType] = useState(
    () => searchParams.get("property_type") || ""
  );
  const [filterPropertyNumber, setFilterPropertyNumber] = useState(
    () => searchParams.get("property_number") || ""
  );
  const [filterStructureId, setFilterStructureId] = useState(
    () => searchParams.get("structure_id") || ""
  );
  const [filterStatus, setFilterStatus] = useState(
    () => searchParams.get("status") || ""
  );
  const [filterOccupancy, setFilterOccupancy] = useState(
    () => searchParams.get("occupancy_status") || ""
  );
  const [filterOwnershipType, setFilterOwnershipType] = useState(
    () => searchParams.get("ownership_type") || ""
  );
  const [filterTenancyStatus, setFilterTenancyStatus] = useState(
    () => searchParams.get("tenancy_status") || ""
  );
  const [showArchived, setShowArchived] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState({
    search: searchParams.get("search") || "",
    first_name: searchParams.get("first_name") || "",
    last_name: searchParams.get("last_name") || "",
    name: searchParams.get("name") || "",
    email: searchParams.get("email") || "",
    mobile: searchParams.get("mobile") || "",
    society_id: searchParams.get("society_id") || "",
    resident_type: searchParams.get("resident_type") || "",
    property_type: searchParams.get("property_type") || "",
    property_number: searchParams.get("property_number") || "",
    structure_id: searchParams.get("structure_id") || "",
    status: searchParams.get("status") || "",
    occupancy_status: searchParams.get("occupancy_status") || "",
    ownership_type: searchParams.get("ownership_type") || "",
    tenancy_status: searchParams.get("tenancy_status") || "",
    created_at: searchParams.get("created_at") || "",
    updated_at: searchParams.get("updated_at") || "",
    status_updated_at: searchParams.get("status_updated_at") || "",
    created_by: searchParams.get("created_by") || "",
    updated_by: searchParams.get("updated_by") || "",
    move_in_date: searchParams.get("move_in_date") || "",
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
      first_name: appliedFilters.first_name || undefined,
      last_name: appliedFilters.last_name || undefined,
      name: appliedFilters.name || undefined,
      email: appliedFilters.email || undefined,
      mobile: appliedFilters.mobile || undefined,
      society_id: appliedFilters.society_id || undefined,
      society_name: (appliedFilters as { society_name?: string }).society_name || undefined,
      society_code: (appliedFilters as { society_code?: string }).society_code || undefined,
      resident_type: appliedFilters.resident_type || undefined,
      property_type: appliedFilters.property_type || undefined,
      property_number: appliedFilters.property_number || undefined,
      structure_id: appliedFilters.structure_id || undefined,
      status: appliedFilters.status || undefined,
      occupancy_status: appliedFilters.occupancy_status || undefined,
      ownership_type: appliedFilters.ownership_type || undefined,
      tenancy_status: appliedFilters.tenancy_status || undefined,
      created_at: appliedFilters.created_at || undefined,
      updated_at: appliedFilters.updated_at || undefined,
      status_updated_at: appliedFilters.status_updated_at || undefined,
      created_by: (appliedFilters as { created_by?: string }).created_by || undefined,
      updated_by: (appliedFilters as { updated_by?: string }).updated_by || undefined,
      deleted_at: showDeleted ? appliedDeletedAt || undefined : undefined,
      deleted_by: showDeleted ? appliedDeletedBy || undefined : undefined,
      wp_number: appliedWpNumber || undefined,
      status_reason: appliedStatusReason || undefined,
      notes: appliedNotes || undefined,
      show_deleted: showDeleted ? "true" : undefined,
      move_in_date: appliedFilters.move_in_date || undefined,
      archived: showArchived ? "true" : undefined,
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
  const [archiveResident, { isLoading: isArchiving }] = useArchiveResidentMutation();
  const [archiveTarget, setArchiveTarget] = useState<Resident | null>(null);
  const [restoreResident] = useRestoreResidentMutation();
  const [importResidents, { isLoading: isImporting }] = useImportResidentsMutation();
  const [deleteResident] = useDeleteResidentMutation();

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Resident | null>(null);
  const [existingResidentId, setExistingResidentId] = useState("");
  const [hasSeparateAddress, setHasSeparateAddress] = useState(false);
  const [formState, setFormState] = useState({
    society_id: "",
    first_name: "",
    last_name: "",
    name: "",
    mobile: "",
    wp_number: "",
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
  const [statusReason, setStatusReason] = useState("");
  const [statusEffectiveDate, setStatusEffectiveDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [statusNotes, setStatusNotes] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Resident | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Resident | null>(null);
  const [permanentDelete, setPermanentDelete] = useState(false);

  const handleRestore = async (id: number) => {
    try {
      await restoreResident(id).unwrap();
      toast.success(
        lang === "hi"
          ? "निवासी पुनर्स्थापित किया गया"
          : lang === "gu"
            ? "રહેવાસી પુનઃસ્થાપિત થયા"
            : "Resident restored successfully"
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to restore resident";
      toast.error(msg);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (permanentDelete) {
        await deleteResident({
          id: deleteTarget.id,
          permanent: true,
        }).unwrap();
        toast.success("Resident deleted permanently");
      } else {
        await deleteResident({
          id: deleteTarget.id,
          permanent: false,
        }).unwrap();
        toast.success(t.toasts.statusUpdated);
      }
      setDeleteTarget(null);
      setPermanentDelete(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        t.toasts.statusFailed;
      toast.error(msg);
    }
  };

  const openCreateModal = (preselectedResident?: Resident) => {
    setEditingItem(null);
    setExistingResidentId(
      preselectedResident ? String(preselectedResident.id) : ""
    );
    setFormState({
      society_id: preselectedResident
        ? String(preselectedResident.society_id)
        : isSuperAdmin
          ? ""
          : "",
      first_name: preselectedResident?.first_name || preselectedResident?.name?.split(/\s+/)[0] || "",
      last_name: preselectedResident?.last_name || preselectedResident?.name?.split(/\s+/).slice(1).join(" ") || "",
      name: preselectedResident?.name || "",
      mobile: preselectedResident?.mobile || "",
      wp_number: "",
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
    setHasSeparateAddress(Boolean(item.residential_address));
    setFormState({
      society_id: String(item.society_id),
      first_name: item.first_name || item.name.split(/\s+/)[0] || "",
      last_name: item.last_name ?? (item.name.split(/\s+/).slice(1).join(" ") || ""),
      name: item.name,
      mobile: item.mobile,
      wp_number: (item as unknown as { wp_number?: string | null }).wp_number || "",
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
            first_name: formState.first_name.trim(),
            last_name: formState.last_name.trim() || null,
            name: `${formState.first_name.trim()} ${formState.last_name.trim()}`.trim(),
            mobile: formState.mobile.trim(),
            wp_number: formState.wp_number.trim() || null,
            email: formState.email.trim() || null,
            profile_image: formState.profile_image.trim() || null,
            residential_address: formState.residential_address.trim() || null,
            move_in_date: formState.move_in_date || null,
            notes: formState.notes.trim() || null,
          },
        }).unwrap();
        if (
          formState.property_id &&
          Number(formState.property_id) !== (editingItem.property_id ?? 0)
        ) {
          await createResident({
            ...(formState.society_id
              ? { society_id: Number(formState.society_id) }
              : {}),
            existing_resident_id: editingItem.id,
            name: formState.name.trim(),
            mobile: formState.mobile.trim(),
            property_id: Number(formState.property_id),
            resident_type: formState.resident_type,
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
        }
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
          wp_number: formState.wp_number.trim() || null,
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
        status_reason: statusReason.trim() || null,
        effective_date: statusEffectiveDate || null,
        status_notes: statusNotes.trim() || null,
      }).unwrap();
      toast.success(t.toasts.statusUpdated);
      setStatusTarget(null);
      setStatusReason("");
      setStatusEffectiveDate(new Date().toISOString().split("T")[0]);
      setStatusNotes("");
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        t.toasts.statusFailed;
      toast.error(msg);
    }
  };

  const applyFilters = () => {
    setPage(1);
    const nextFilters = {
      search: filterResidentCode || searchText,
      first_name: filterFirstName,
      last_name: filterLastName,
      name: "",
      email: filterEmail,
      mobile: filterMobile,
      society_id: filterSocietyId,
      society_name: filterSocietyName.trim(),
      society_code: filterSocietyCode.trim(),
      resident_type: filterResidentType,
      property_type: filterPropertyType,
      property_number: filterPropertyNumber,
      structure_id: filterStructureId,
      status: filterStatus,
      occupancy_status: filterOccupancy,
      ownership_type: filterOwnershipType,
      tenancy_status: filterTenancyStatus,
      created_at: filterCreatedAt,
      updated_at: filterUpdatedAt,
      status_updated_at: filterStatusUpdatedAt,
      created_by: filterCreatedBy.trim(),
      updated_by: filterUpdatedBy.trim(),
      move_in_date: filterMoveInDate,
    };
    setAppliedFilters(nextFilters);
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("limit", String(limit));
    Object.entries(nextFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    if (showDeleted) params.set("show_deleted", "true");
    if (filterDeletedAt) params.set("deleted_at", filterDeletedAt);
    if (filterDeletedBy) params.set("deleted_by", filterDeletedBy);
    if (filterWpNumber) params.set("wp_number", filterWpNumber);
    if (filterStatusReason) params.set("status_reason", filterStatusReason);
    if (filterNotes) params.set("notes", filterNotes);
    const qs = params.toString();
    router.replace(qs ? `/admin/residents?${qs}` : "/admin/residents", {
      scroll: false,
    });
  };

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    Object.entries(appliedFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    if (showDeleted) params.set("show_deleted", "true");
    if (showDeleted && appliedDeletedAt) params.set("deleted_at", appliedDeletedAt);
    if (showDeleted && appliedDeletedBy) params.set("deleted_by", appliedDeletedBy);
    if (appliedWpNumber) params.set("wp_number", appliedWpNumber);
    if (appliedStatusReason) params.set("status_reason", appliedStatusReason);
    if (appliedNotes) params.set("notes", appliedNotes);
    router.replace(`/admin/residents?${params.toString()}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, appliedFilters, showDeleted, appliedDeletedAt, appliedDeletedBy, appliedWpNumber, appliedStatusReason, appliedNotes]);

  const clearFilters = () => {
    setPage(1);
    setSearchText("");
    setFilterFirstName("");
    setFilterLastName("");
    setFilterResidentCode("");
    setFilterSocietyName("");
    setFilterSocietyCode("");
    setFilterEmail("");
    setFilterMobile("");
    setFilterCreatedAt("");
    setFilterUpdatedAt("");
    setFilterCreatedBy("");
    setFilterUpdatedBy("");
    setFilterStatusUpdatedAt("");
    setFilterMoveInDate("");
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
      first_name: "",
      last_name: "",
      name: "",
      email: "",
      mobile: "",
      society_id: "",
      resident_type: "",
      property_type: "",
      property_number: "",
      structure_id: "",
      status: "",
      occupancy_status: "",
      ownership_type: "",
      tenancy_status: "",
      created_at: "",
      updated_at: "",
      status_updated_at: "",
      created_by: "",
      updated_by: "",
      move_in_date: "",
    });
    router.replace("/admin/residents");
  };

  const columns: AdminTableColumn<Resident>[] = [
    {
      key: "no",
      header: t.no,
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "resident_code",
      header: lang === "hi" ? "निवासी कोड" : lang === "gu" ? "રહેવાસી કોડ" : "Resident Code",
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-slate-700">
          {item.resident_code ? `${item.resident_code} (#${item.id})` : `RES-${item.id}`}
        </span>
      ),
    },
    {
      key: "society_name",
      header: lang === "hi" ? "सोसायटी" : lang === "gu" ? "સોસાયટી" : "Society",
      render: (item) => (
        <span
          className="font-semibold text-slate-800"
          style={{
            color:
              (item as unknown as { society_color?: string | null }).society_color ||
              undefined,
          }}
        >
          {(item as unknown as { society_name?: string | null }).society_name || "—"}
        </span>
      ),
    },
    {
      key: "society_code",
      header: lang === "hi" ? "सोसायटी कोड" : lang === "gu" ? "સોસાયટી કોડ" : "Society Code",
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-slate-700">
          {(item as unknown as { society_code?: string | null }).society_code || "—"}
        </span>
      ),
    },
    {
      key: "name",
      header: t.residentName,
      render: (item) => (
        <button
          type="button"
          onClick={() => setViewTargetId(item.id)}
          className="cursor-pointer font-semibold text-emerald-700 hover:underline"
        >
          {item.name}
        </button>
      ),
    },
    {
      key: "mobile",
      header: t.mobile,
      render: (item) => item.mobile,
    },
    {
      key: "wp_number",
      header: lang === "hi" ? "व्हाट्सएप नंबर" : lang === "gu" ? "વોટ્સએપ નંબર" : "WhatsApp Number",
      render: (item) => (item as unknown as { wp_number?: string | null }).wp_number || "—",
    },
    {
      key: "email",
      header: lang === "hi" ? "ईमेल" : lang === "gu" ? "ઇમેઇલ" : "Email",
      render: (item) => item.email || "—",
    },
    {
      key: "status",
      header: t.status,
      render: (item) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.status === "active"
            ? "bg-emerald-50 text-emerald-700"
            : "bg-slate-100 text-slate-600"
            }`}
        >
          {t.statuses[item.status]}
        </span>
      ),
    },
    ...(showDeleted
      ? [
        {
          key: "deleted_at",
          header: lang === "hi" ? "हटाने की तिथि" : lang === "gu" ? "કાઢી નાખ્યાની તારીખ" : "Deleted At",
          render: (item: Resident) => {
            const d = (item as unknown as { deleted_at?: string | null }).deleted_at;
            if (!d) return "—";
            const dt = new Date(d);
            if (Number.isNaN(dt.getTime())) return "—";
            const day = dt.getDate();
            const sfx =
              day % 10 === 1 && day !== 11
                ? "st"
                : day % 10 === 2 && day !== 12
                  ? "nd"
                  : day % 10 === 3 && day !== 13
                    ? "rd"
                    : "th";
            const month = dt.toLocaleString("en-US", { month: "long" });
            const year = dt.getFullYear();
            const time = dt.toLocaleString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            });
            return `${day}${sfx} ${month} ${year}, ${time}`;
          },
        },
        {
          key: "deleted_by",
          header: lang === "hi" ? "किसके द्वारा हटाया गया" : lang === "gu" ? "કોના દ્વારા કાઢી નાખ્યું" : "Deleted By",
          render: (item: Resident) => {
            const r = item as unknown as { deleted_by_name?: string | null; deleted_by?: number | string | null };
            return r.deleted_by_name || r.deleted_by || "—";
          },
        },
      ]
      : []),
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
        actionsHeader={t.actions}
        renderActions={(item) =>
          showDeleted ? (
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setViewTargetId(item.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                {t.view}
              </button>
              {permissions.includes("resident.restore") && (
                <button
                  type="button"
                  onClick={() => setRestoreTarget(item)}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                  {lang === "hi" ? "पुनर्स्थापित करें" : lang === "gu" ? "પુનઃસ્થાપિત કરો" : "Restore"}
                </button>
              )}
              {permissions.includes("resident.permanent_delete") && (
                <button
                  type="button"
                  onClick={() => {
                    setPermanentDelete(true);
                    setDeleteTarget(item);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  {lang === "hi" ? "स्थायी हटाएं" : lang === "gu" ? "કાયમી કાઢી નાખો" : "Permanent Delete"}
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-nowrap items-center justify-end gap-1.5 whitespace-nowrap">
              {canView && (
                <button
                  type="button"
                  onClick={() => setViewTargetId(item.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  {t.view}
                </button>
              )}
              {canUpdate && (
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  {t.edit}
                </button>
              )}
              {canChangeStatus && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusTarget(item);
                    setNextStatus(item.status === "active" ? "inactive" : "active");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-200 bg-amber-50/40 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {t.statusBtn}
                </button>
              )}
              {!showArchived && canArchive && (
                <button
                  type="button"
                  onClick={() => setArchiveTarget(item)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {t.archive}
                </button>
              )}
              {showArchived && canRestore && (
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm(`Restore resident "${item.name}"?`)) return;
                    try {
                      await restoreResident(item.id).unwrap();
                      toast.success("Resident restored successfully");
                    } catch (err: unknown) {
                      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to restore resident";
                      toast.error(msg);
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  {t.restore}
                </button>
              )}
              {canChangeStatus && (
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50/40 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  {lang === "hi" ? "हटाएं" : lang === "gu" ? "કાઢી નાખો" : "Delete"}
                </button>
              )}
            </div>
          )}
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
        activeFilterCount={
          [
            appliedFilters.search,
            appliedFilters.society_id,
            appliedFilters.resident_type,
            appliedFilters.property_type,
            appliedFilters.property_number,
            appliedFilters.structure_id,
            appliedFilters.status,
            appliedFilters.occupancy_status,
            appliedFilters.ownership_type,
            appliedFilters.tenancy_status,
          ].filter(Boolean).length
        }
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((prev) => !prev)}
        onApplyFilters={(e) => {
          setAppliedDeletedAt(filterDeletedAt);
          setAppliedDeletedBy(filterDeletedBy);
          setAppliedWpNumber(filterWpNumber);
          setAppliedStatusReason(filterStatusReason);
          setAppliedNotes(filterNotes);
          const url = new URL(window.location.href);
          if (filterDeletedAt) url.searchParams.set("deleted_at", filterDeletedAt);
          else url.searchParams.delete("deleted_at");
          if (filterDeletedBy) url.searchParams.set("deleted_by", filterDeletedBy);
          else url.searchParams.delete("deleted_by");
          if (filterWpNumber) url.searchParams.set("wp_number", filterWpNumber);
          else url.searchParams.delete("wp_number");
          if (filterStatusReason) url.searchParams.set("status_reason", filterStatusReason);
          else url.searchParams.delete("status_reason");
          if (filterNotes) url.searchParams.set("notes", filterNotes);
          else url.searchParams.delete("notes");
          window.history.replaceState({}, "", url.toString());
          applyFilters();
        }}
        onClearFilters={() => {
          setShowDeleted(false);
          setFilterDeletedAt("");
          setFilterDeletedBy("");
          setAppliedDeletedAt("");
          setAppliedDeletedBy("");
          setFilterWpNumber("");
          setAppliedWpNumber("");
          setFilterStatusReason("");
          setAppliedStatusReason("");
          setFilterNotes("");
          setAppliedNotes("");
          const url = new URL(window.location.href);
          url.searchParams.delete("show_deleted");
          url.searchParams.delete("deleted_at");
          url.searchParams.delete("deleted_by");
          url.searchParams.delete("wp_number");
          url.searchParams.delete("status_reason");
          url.searchParams.delete("notes");
          window.history.replaceState({}, "", url.toString());
          clearFilters();
        }}
        deleteModalOpen={!!deleteTarget}
        deleteModalTitle={
          permanentDelete
            ? lang === "hi"
              ? "निवासी स्थायी रूप से हटाएं"
              : lang === "gu"
                ? "રહેવાસી કાયમી કાઢી નાખો"
                : "Permanent Delete Resident"
            : lang === "hi"
              ? "निवासी हटाएं"
              : lang === "gu"
                ? "રહેવાસી કાઢી નાખો"
                : "Delete Resident"
        }
        deleteModalMessage={
          deleteTarget ? (
            <p>
              {permanentDelete ? (
                <>
                  {lang === "hi"
                    ? "क्या आप वाकई "
                    : lang === "gu"
                      ? "શું તમે ખરેખર "
                      : "Are you sure you want to permanently delete "}
                  <span className="font-semibold text-slate-900">
                    {deleteTarget.name}
                  </span>
                  {lang === "hi"
                    ? " को स्थायी रूप से हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।"
                    : lang === "gu"
                      ? " ને કાયમી ધોરણે કાઢી નાખવા માંગો છો? આ ક્રિયા પૂર્વવત કરી શકાતી નથી."
                      : "? This action cannot be undone."}
                </>
              ) : (
                <>
                  {lang === "hi"
                    ? "क्या आप वाकई "
                    : lang === "gu"
                      ? "શું તમે ખરેખર "
                      : "Are you sure you want to deactivate "}
                  <span className="font-semibold text-slate-900">
                    {deleteTarget.name}
                  </span>
                  {lang === "hi"
                    ? " को निष्क्रिय करना चाहते हैं?"
                    : lang === "gu"
                      ? " ને નિષ્ક્રિય કરવા માંગો છો?"
                      : "?"}
                </>
              )}
            </p>
          ) : null
        }
        onCloseDeleteModal={() => {
          setDeleteTarget(null);
          setPermanentDelete(false);
        }}
        permanentDelete={permanentDelete}
        onPermanentDeleteChange={
          showDeleted || !permissions.includes("resident.permanent_delete")
            ? undefined
            : setPermanentDelete
        }
        onConfirmDelete={handleDelete}
        restoreModalOpen={!!restoreTarget}
        onCloseRestoreModal={() => setRestoreTarget(null)}
        restoreModalTitle={lang === "hi" ? "पुनर्स्थापित करें" : lang === "gu" ? "પુનઃસ્થાપિત કરો" : "Confirm Restore"}
        restoreModalMessage={
          restoreTarget ? (
            <span>
              {lang === "hi"
                ? `क्या आप वाकई "${restoreTarget.name}" को पुनर्स्थापित करना चाहते हैं?`
                : lang === "gu"
                  ? `શું તમે ખરેખર "${restoreTarget.name}" ને પુનઃસ્થાપિત કરવા માંગો છો?`
                  : `Are you sure you want to restore "${restoreTarget.name}"?`}
            </span>
          ) : null
        }
        onConfirmRestore={async () => {
          if (!restoreTarget) return;
          await handleRestore(restoreTarget.id);
          setRestoreTarget(null);
        }}
        filterContent={
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "निवासी कोड" : lang === "gu" ? "રહેવાસી કોડ" : "Resident Code"}
                </label>
                <input
                  type="text"
                  value={filterResidentCode}
                  onChange={(e) => setFilterResidentCode(e.target.value)}
                  placeholder={lang === "hi" ? "निवासी कोड" : lang === "gu" ? "રહેવાસી કોડ" : "Resident Code"}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {isSuperAdmin && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {lang === "hi" ? "सोसायटी" : lang === "gu" ? "સોસાયટી" : "Society"}
                  </label>
                  <SearchableSelect
                    value={filterSocietyId}
                    placeholder={
                      lang === "hi" ? "सभी सोसायटी" : lang === "gu" ? "બધી સોસાયટી" : "All Societies"
                    }
                    onSearchChange={(val) => setSocietySearch(val)}
                    options={[
                      {
                        label:
                          lang === "hi" ? "सभी सोसायटी" : lang === "gu" ? "બધી સોસાયટી" : "All Societies",
                        value: "",
                      },
                      ...(societySearch.trim() ? societySearchRes?.data || [] : []).map((s) => ({
                        label: `${s.name} (${s.society_code})`,
                        value: String(s.id),
                      })),
                    ]}
                    onChange={(val) => setFilterSocietyId(val)}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "निर्माता" : lang === "gu" ? "બનાવનાર" : "Created By"}
                </label>
                <input
                  type="text"
                  value={filterCreatedBy}
                  onChange={(e) => setFilterCreatedBy(e.target.value)}
                  placeholder={lang === "hi" ? "नाम से खोजें" : lang === "gu" ? "નામથી શોધો" : "Search by name"}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "अपडेट कर्ता" : lang === "gu" ? "અપડેટ કરનાર" : "Updated By"}
                </label>
                <input
                  type="text"
                  value={filterUpdatedBy}
                  onChange={(e) => setFilterUpdatedBy(e.target.value)}
                  placeholder={lang === "hi" ? "नाम से खोजें" : lang === "gu" ? "નામથી શોધો" : "Search by name"}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "पहला नाम" : lang === "gu" ? "પ્રથમ નામ" : "First Name"}
                </label>
                <input
                  type="text"
                  value={filterFirstName}
                  onChange={(e) => setFilterFirstName(e.target.value)}
                  placeholder={lang === "hi" ? "पहला नाम" : lang === "gu" ? "પ્રથમ નામ" : "First Name"}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "अंतिम नाम" : lang === "gu" ? "અટક" : "Last Name"}
                </label>
                <input
                  type="text"
                  value={filterLastName}
                  onChange={(e) => setFilterLastName(e.target.value)}
                  placeholder={lang === "hi" ? "अंतिम नाम" : lang === "gu" ? "અટક" : "Last Name"}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "ईमेल" : lang === "gu" ? "ઇમેઇલ" : "Email"}
                </label>
                <input
                  type="text"
                  value={filterEmail}
                  onChange={(e) => setFilterEmail(e.target.value)}
                  placeholder={lang === "hi" ? "ईमेल" : lang === "gu" ? "ઇમેઇલ" : "Email"}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.mobile}
                </label>
                <input
                  type="text"
                  value={filterMobile}
                  onChange={(e) => setFilterMobile(e.target.value)}
                  placeholder={t.mobile}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "व्हाट्सएप नंबर" : lang === "gu" ? "વોટ્સએપ નંબર" : "WhatsApp Number"}
                </label>
                <input
                  type="text"
                  value={filterWpNumber}
                  onChange={(e) => setFilterWpNumber(e.target.value)}
                  placeholder={lang === "hi" ? "व्हाट्सएप नंबर" : lang === "gu" ? "વોટ્સએપ નંબર" : "WhatsApp Number"}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "निर्माण तिथि" : lang === "gu" ? "બનાવ્યાની તારીખ" : "Created At"}
                </label>
                <input
                  type="date"
                  value={filterCreatedAt}
                  onChange={(e) => setFilterCreatedAt(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "अद्यतन तिथि" : lang === "gu" ? "અપડેટ તારીખ" : "Updated At"}
                </label>
                <input
                  type="date"
                  value={filterUpdatedAt}
                  onChange={(e) => setFilterUpdatedAt(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "स्थिति अपडेट समय" : lang === "gu" ? "સ્થિતિ અપડેટ સમય" : "Status Updated At"}
                </label>
                <input
                  type="date"
                  value={filterStatusUpdatedAt}
                  onChange={(e) => setFilterStatusUpdatedAt(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "प्रवेश तिथि" : lang === "gu" ? "પ્રવેશ તારીખ" : "Move-in Date"}
                </label>
                <input
                  type="date"
                  value={filterMoveInDate}
                  onChange={(e) => setFilterMoveInDate(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi"
                    ? "बदलाव का कारण"
                    : lang === "gu"
                      ? "ફેરફારનું કારણ"
                      : "Reason for Change"}
                </label>
                <input
                  type="text"
                  value={filterStatusReason}
                  onChange={(e) => setFilterStatusReason(e.target.value)}
                  placeholder={
                    lang === "hi"
                      ? "कारण से खोजें"
                      : lang === "gu"
                        ? "કારણથી શોધો"
                        : "Search by reason"
                  }
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "निवासी स्थिति" : lang === "gu" ? "રહેવાસી સ્થિતિ" : "Resident Status"}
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
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "नोट्स" : lang === "gu" ? "નોંધ" : "Notes"}
                </label>
                <input
                  type="text"
                  value={filterNotes}
                  onChange={(e) => setFilterNotes(e.target.value)}
                  placeholder={
                    lang === "hi"
                      ? "नोट्स से खोजें"
                      : lang === "gu"
                        ? "નોંધથી શોધો"
                        : "Search by notes"
                  }
                  className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              {showDeleted && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {lang === "hi" ? "हटाने की तिथि" : lang === "gu" ? "કાઢી નાખ્યાની તારીખ" : "Deleted At"}
                    </label>
                    <input
                      type="date"
                      value={filterDeletedAt}
                      onChange={(e) => setFilterDeletedAt(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {lang === "hi" ? "किसके द्वारा हटाया गया" : lang === "gu" ? "કોના દ્વારા કાઢી નાખ્યું" : "Deleted By"}
                    </label>
                    <input
                      type="text"
                      value={filterDeletedBy}
                      onChange={(e) => setFilterDeletedBy(e.target.value)}
                      placeholder={lang === "hi" ? "नाम से खोजें" : lang === "gu" ? "નામથી શોધો" : "Search by name"}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        }
        filterActions={
          <>
            <button
              type="button"
              onClick={() => {
                const next = !showDeleted;
                setShowDeleted(next);
                setPage(1);
                const url = new URL(window.location.href);
                if (next) url.searchParams.set("show_deleted", "true");
                else url.searchParams.delete("show_deleted");
                window.history.replaceState({}, "", url.toString());
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${showDeleted
                ? "border-rose-600 bg-rose-600 text-white hover:bg-rose-700"
                : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                }`}
            >
              <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              {lang === "hi"
                ? showDeleted ? "सक्रिय दिखाएं" : "हटाए गए दिखाएं"
                : lang === "gu"
                  ? showDeleted ? "સક્રિય બતાવો" : "કાઢી નાખેલા બતાવો"
                  : showDeleted ? "Show Active" : "Show Deleted"}
            </button>
            {canExport && (
              <button
                type="button"
                disabled={isExporting}
                onClick={async () => {
                  if (isExporting) return;
                  setIsExporting(true);
                  try {
                    const base =
                      process.env.NEXT_PUBLIC_API_URL ||
                      "http://localhost:5000/api";
                    const params = new URLSearchParams();
                    Object.entries(appliedFilters).forEach(([k, v]) => {
                      if (v !== undefined && v !== null && v !== "") {
                        params.append(k, String(v));
                      }
                    });
                    const qs = params.toString();
                    const url = `${base}/residents/export${qs ? `?${qs}` : ""}`;
                    const res = await fetch(url, {
                      method: "GET",
                      credentials: "include",
                    });
                    if (!res.ok) {
                      const errData = await res.json().catch(() => null);
                      throw new Error(
                        errData?.message || "Failed to export residents"
                      );
                    }
                    const blob = await res.blob();
                    const disposition =
                      res.headers.get("Content-Disposition") || "";
                    const match = disposition.match(/filename="?([^"]+)"?/i);
                    const today = new Date().toISOString().slice(0, 10);
                    const filename =
                      match?.[1] || `Society360_Residents_${today}.xlsx`;
                    const blobUrl = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = blobUrl;
                    a.download = filename;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(blobUrl);
                    toast.success("Residents exported successfully");
                  } catch (err) {
                    const message =
                      err instanceof Error
                        ? err.message
                        : "Failed to export residents";
                    toast.error(message);
                  } finally {
                    setIsExporting(false);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg
                  className="h-3.5 w-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                {isExporting ? t.exporting : t.exportExcel}
              </button>
            )}
            {canImport && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">
                <svg
                  className="h-3.5 w-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" x2="12" y1="3" y2="15" />
                </svg>
                {isImporting ? t.importing : t.importCsv}
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    const lines = text.split(/\r?\n/).filter((l) => l.trim());
                    if (lines.length < 2) {
                      toast.error("CSV must have a header row and at least one data row");
                      return;
                    }
                    const headers = lines[0].split(",").map((h) => h.replace(/^"|"$/g, "").trim().toLowerCase());
                    const rows = lines.slice(1).map((line) => {
                      const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
                      const obj: Record<string, string> = {};
                      headers.forEach((h, idx) => {
                        obj[h] = cols[idx] || "";
                      });
                      return obj;
                    });
                    try {
                      const res = await importResidents({
                        society_id: filterSocietyId ? Number(filterSocietyId) : undefined,
                        rows,
                      }).unwrap();
                      toast.success(res.message);
                    } catch (err: unknown) {
                      const msg = (err as { data?: { message?: string } })?.data?.message || "Import failed";
                      toast.error(msg);
                    }
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </>
        }
      />

      {/* Add / Edit Resident Modal */}
      <AnimatedModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-300 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            {editingItem ? t.editTitle : t.addTitle}
          </h2>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        <form
          onSubmit={handleFormSubmit}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "पहला नाम *" : lang === "gu" ? "પ્રથમ નામ *" : "First Name *"}
              </label>
              <input
                type="text"
                required={!existingResidentId}
                disabled={!!existingResidentId}
                value={formState.first_name}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    first_name: e.target.value,
                    name: `${e.target.value} ${p.last_name}`.trim(),
                  }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "अंतिम नाम" : lang === "gu" ? "અટક" : "Last Name"}
              </label>
              <input
                type="text"
                disabled={!!existingResidentId}
                value={formState.last_name}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    last_name: e.target.value,
                    name: `${p.first_name} ${e.target.value}`.trim(),
                  }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "मोबाइल नंबर *" : lang === "gu" ? "મોબાઇલ નંબર *" : "Mobile Number *"}
              </label>
              <input
                type="text"
                required={!existingResidentId}
                disabled={!!existingResidentId}
                value={formState.mobile}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, mobile: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "व्हाट्सएप नंबर" : lang === "gu" ? "વોટ્સએપ નંબર" : "WhatsApp Number"}
              </label>
              <input
                type="text"
                disabled={!!existingResidentId}
                value={formState.wp_number}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, wp_number: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "ईमेल पता" : lang === "gu" ? "ઈમેલ સરનામું" : "Email Address"}
              </label>
              <input
                type="email"
                disabled={!!existingResidentId}
                value={formState.email}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, email: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-100"
              />
            </div>
            {!editingItem && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "निवासी स्थिति" : lang === "gu" ? "રહેવાસી સ્થિતિ" : "Resident Status"}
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
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "प्रवेश तिथि" : lang === "gu" ? "પ્રવેશ તારીખ" : "Move-in Date"}
              </label>
              <input
                type="date"
                value={formState.move_in_date}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, move_in_date: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            {isSuperAdmin && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {lang === "hi" ? "सोसायटी *" : lang === "gu" ? "સોસાયટી *" : "Society *"}
                </label>
                <SearchableSelect
                  value={formState.society_id}
                  placeholder="Select Society"
                  selectedLabel={(() => {
                    const s = (societySearchRes?.data || societyOptions).find(
                      (opt) => String(opt.id) === String(formState.society_id)
                    );
                    if (s) return `${s.name} (${s.society_code})`;
                    if (
                      editingItem &&
                      String(editingItem.society_id) === String(formState.society_id)
                    ) {
                      const rec = editingItem as unknown as {
                        society_name?: string | null;
                        society_code?: string | null;
                      };
                      if (rec.society_name) {
                        return rec.society_code
                          ? `${rec.society_name} (${rec.society_code})`
                          : rec.society_name;
                      }
                    }
                    return undefined;
                  })()}
                  onSearchChange={(val) => setSocietySearch(val)}
                  options={(societySearch.trim() ? societySearchRes?.data || [] : []).map((s) => ({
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "नोट्स" : lang === "gu" ? "નોંધ" : "Notes"}
              </label>
              <textarea
                rows={3}
                value={formState.notes}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, notes: e.target.value }))
                }
                className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isCreating || isUpdating}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {editingItem ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              )}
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
        <div className="mb-4 flex items-center justify-between border-b border-slate-300 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t.detailsTitle}
          </h2>
          <button
            type="button"
            onClick={() => setViewTargetId(null)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        {viewLoading || !viewTarget ? (
          <p className="py-4 text-sm text-slate-500">{t.loading}</p>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "निवासी कोड" : lang === "gu" ? "રહેવાસી કોડ" : "Resident Code"}
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {(viewTarget as unknown as { resident_code?: string | null }).resident_code || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "सोसायटी कोड" : lang === "gu" ? "સોસાયટી કોડ" : "Society Code"}
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {(viewTarget as unknown as { society_code?: string | null }).society_code || "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "सोसायटी का नाम" : lang === "gu" ? "સોસાયટીનું નામ" : "Society Name"}
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {(viewTarget as unknown as { society_name?: string | null }).society_name || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "निर्माता" : lang === "gu" ? "બનાવનાર" : "Created By"}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {(viewTarget as unknown as { created_by_name?: string | null; created_by?: number | string | null })
                    .created_by_name ||
                    (viewTarget as unknown as { created_by?: number | string | null }).created_by ||
                    "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "अपडेट कर्ता" : lang === "gu" ? "અપડેટ કરનાર" : "Updated By"}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {(viewTarget as unknown as { updated_by_name?: string | null; updated_by?: number | string | null })
                    .updated_by_name ||
                    (viewTarget as unknown as { updated_by?: number | string | null }).updated_by ||
                    "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "पहला नाम" : lang === "gu" ? "પ્રથમ નામ" : "First Name"}
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {viewTarget.first_name || viewTarget.name?.split(/\s+/)[0] || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "अंतिम नाम" : lang === "gu" ? "અટક" : "Last Name"}
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {viewTarget.last_name || viewTarget.name?.split(/\s+/).slice(1).join(" ") || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.mobile}</p>
                <p className="mt-0.5 text-slate-800">{viewTarget.mobile}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "व्हाट्सएप नंबर" : lang === "gu" ? "વોટ્સએપ નંબર" : "WhatsApp Number"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {(viewTarget as unknown as { wp_number?: string | null }).wp_number || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "ईमेल" : lang === "gu" ? "ઇમેઇલ" : "Email"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {viewTarget.email || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.status}</p>
                <p className="mt-0.5 text-slate-800">
                  {t.statuses[viewTarget.status]}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "प्रवेश तिथि" : lang === "gu" ? "પ્રવેશ તારીખ" : "Move-in Date"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {viewTarget.move_in_date
                    ? (() => {
                      const dt = new Date(viewTarget.move_in_date);
                      if (Number.isNaN(dt.getTime())) return "—";
                      const d = dt.getDate();
                      const s = d % 10 === 1 && d !== 11 ? "st" : d % 10 === 2 && d !== 12 ? "nd" : d % 10 === 3 && d !== 13 ? "rd" : "th";
                      return `${d}${s} ${dt.toLocaleString("en-US", { month: "long" })} ${dt.getFullYear()}`;
                    })()
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi"
                    ? "प्रभावी तिथि"
                    : lang === "gu"
                      ? "અસરકારક તારીખ"
                      : "Effective Date"}
                </p>
                <p className="mt-0.5 text-slate-700">
                  {(viewTarget as unknown as { effective_date?: string | null })
                    .effective_date
                    ? (() => {
                      const dt = new Date(
                        (viewTarget as unknown as { effective_date: string })
                          .effective_date
                      );
                      if (Number.isNaN(dt.getTime())) return "—";
                      const d = dt.getDate();
                      const s = d % 10 === 1 && d !== 11 ? "st" : d % 10 === 2 && d !== 12 ? "nd" : d % 10 === 3 && d !== 13 ? "rd" : "th";
                      return `${d}${s} ${dt.toLocaleString("en-US", { month: "long" })} ${dt.getFullYear()}`;
                    })()
                    : "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "नोट्स" : lang === "gu" ? "નોંધ" : "Notes"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {viewTarget.notes || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi"
                    ? "बनाया गया"
                    : lang === "gu"
                      ? "બનાવ્યા તારીખ"
                      : "Created At"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {formatDisplayDateTime(viewTarget.created_at)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi"
                    ? "स्थिति अपडेट समय"
                    : lang === "gu"
                      ? "સ્થિતિ અપડેટ સમય"
                      : "Status Updated At"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {formatDisplayDateTime(
                    (viewTarget as unknown as { status_updated_at?: string | null })
                      .status_updated_at
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi"
                    ? "स्थिति अपडेट कर्ता"
                    : lang === "gu"
                      ? "સ્થિતિ અપડેટ કરનાર"
                      : "Status Updated By"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {(viewTarget as unknown as { status_updated_by_name?: string | null; status_updated_by?: number | string | null })
                    .status_updated_by_name ||
                    (viewTarget as unknown as { status_updated_by?: number | string | null }).status_updated_by ||
                    "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi"
                    ? "बदलाव का कारण"
                    : lang === "gu"
                      ? "ફેરફારનું કારણ"
                      : "Reason for Change"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {(viewTarget as unknown as { status_reason?: string | null }).status_reason || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi"
                    ? "स्थिति नोट्स"
                    : lang === "gu"
                      ? "સ્થિતિ નોંધ"
                      : "Status Notes"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {(viewTarget as unknown as { status_notes?: string | null }).status_notes || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi"
                    ? "अपडेट किया गया"
                    : lang === "gu"
                      ? "અપડેટ તારીખ"
                      : "Updated At"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {formatDisplayDateTime(viewTarget.updated_at)}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setViewTargetId(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                {lang === "hi"
                  ? "बंद करें"
                  : lang === "gu"
                    ? "બંધ કરો"
                    : "Close"}
              </button>
            </div>
          </div>
        )}
      </AnimatedModal>

      {/* Change Status Modal */}
      <AnimatedModal
        open={!!statusTarget}
        onClose={() => setStatusTarget(null)}
        maxWidthClass="max-w-sm"
        overflowVisible
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-300 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t.statusModalTitle}
          </h2>
          <button
            type="button"
            onClick={() => setStatusTarget(null)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleStatusSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "वर्तमान स्थिति" : lang === "gu" ? "વર્તમાન સ્થિતિ" : "Current Status"}
            </label>
            <div className="mt-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
              {statusTarget ? t.statuses[statusTarget.status] : "—"}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "नई स्थिति" : lang === "gu" ? "નવી સ્થિતિ" : "New Status"}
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
          {nextStatus === "inactive" && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Deactivating this resident will not delete or end their existing ownership, tenancy, or family relationships. All relationship history will be preserved.
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "बदलाव का कारण" : lang === "gu" ? "ફેરફારનું કારણ" : "Reason for Change"}
            </label>
            <input
              type="text"
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
              placeholder="Optional reason..."
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "प्रभावी तिथि" : lang === "gu" ? "અસરકારક તારીખ" : "Effective Date"}
            </label>
            <input
              type="date"
              value={statusEffectiveDate}
              onChange={(e) => setStatusEffectiveDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "नोट्स" : lang === "gu" ? "નોંધ" : "Notes"}
            </label>
            <textarea
              rows={3}
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
              placeholder="Optional notes..."
              className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {isUpdatingStatus ? t.saving : t.confirm}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* Archive Confirmation Modal */}
      <AnimatedModal
        open={!!archiveTarget}
        onClose={() => setArchiveTarget(null)}
        maxWidthClass="max-w-sm"
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-300 pb-3">
          <h2 className="text-lg font-bold text-slate-900">Archive Resident</h2>
          <button
            type="button"
            onClick={() => setArchiveTarget(null)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        <p className="text-sm text-slate-600">
          Are you sure you want to archive <span className="font-semibold text-slate-900">{archiveTarget?.name}</span>? Their historical ownership, tenancy, and family records will be preserved.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setArchiveTarget(null)}
            className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            disabled={isArchiving}
            onClick={async () => {
              if (!archiveTarget) return;
              try {
                await archiveResident(archiveTarget.id).unwrap();
                toast.success("Resident archived successfully");
                setArchiveTarget(null);
              } catch (err: unknown) {
                const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to archive resident";
                toast.error(msg);
              }
            }}
            className="cursor-pointer rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {isArchiving ? t.saving : "Archive"}
          </button>
        </div>
      </AnimatedModal>
    </>
  );
}
