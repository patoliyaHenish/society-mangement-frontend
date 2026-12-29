"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import { useLanguage, type Language } from "@/components/LanguageContext";
import { formatDisplayDateTime } from "@/lib/dateFormat";
import SearchableSelect from "@/components/SearchableSelect";
import { useGetProfileQuery } from "@/store/api/auth.api";
import {
  type AreaUnit,
  type OccupancyStatus,
  type PropertyFloorInput,
  type PropertyStatus,
  type PropertyType,
  type SocietyProperty,
  useCreateSocietyPropertyMutation,
  useDeleteSocietyPropertyMutation,
  useRestoreSocietyPropertyMutation,
  useGetSocietyPropertiesQuery,
  useGetSocietyPropertyByIdQuery,
  useUpdateSocietyPropertyMutation,
  useUpdateSocietyPropertyOccupancyMutation,
  useUpdateSocietyPropertyStatusMutation,
} from "@/store/api/societyProperty.api";
import {
  useGetSocietyOptionsQuery,
  useGetStructureOptionsQuery,
} from "@/store/api/societyStructure.api";

const BHK_OPTIONS = [
  "1 RK",
  "1 BHK",
  "2 BHK",
  "3 BHK",
  "4 BHK",
  "5 BHK",
  "6 BHK",
  "Other",
];
const BHK_ELIGIBLE_TYPES: PropertyType[] = ["flat", "row_house", "bungalow"];
const INDIVIDUAL_FLOOR_TYPES: PropertyType[] = ["row_house", "bungalow"];
const DEFAULT_FLOOR_OPTIONS = [
  "Ground Floor",
  "First Floor",
  "Second Floor",
  "Third Floor",
  "Fourth Floor",
  "Fifth Floor",
];

const propertyTranslations: Record<
  Language,
  {
    title: string;
    addBtn: string;
    filters: string;
    all: string;
    apply: string;
    clear: string;
    no: string;
    societyName: string;
    societyCode: string;
    propertyNumber: string;
    propertyType: string;
    structure: string;
    area: string;
    areaUnit: string;
    floorConfig: string;
    addFloor: string;
    removeFloor: string;
    occupancy: string;
    status: string;
    actions: string;
    view: string;
    edit: string;
    statusBtn: string;
    occupancyBtn: string;
    delete: string;
    deleteTitle: string;
    deletePrefix: string;
    deleteSuffix: string;
    addTitle: string;
    editTitle: string;
    detailsTitle: string;
    statusModalTitle: string;
    occupancyModalTitle: string;
    cancel: string;
    create: string;
    update: string;
    confirm: string;
    close: string;
    saving: string;
    createdAt: string;
    updatedAt: string;
    holdReason: string;
    notes: string;
    structureHierarchy: string;
    empty: string;
    loading: string;
    toasts: {
      created: string;
      updated: string;
      statusUpdated: string;
      occupancyUpdated: string;
      deactivated: string;
      operationFailed: string;
      statusFailed: string;
      occupancyFailed: string;
      deactivateFailed: string;
    };
    types: Record<PropertyType, string>;
    areaUnits: Record<AreaUnit, string>;
    occupancies: Record<OccupancyStatus, string>;
    statuses: Record<PropertyStatus, string>;
  }
> = {
  en: {
    title: "Properties",
    addBtn: "+ Add Property",
    filters: "Filters",
    all: "All",
    apply: "Apply Filters",
    clear: "Clear",
    no: "No.",
    societyName: "Society Name",
    societyCode: "Society Code",
    propertyNumber: "Property Number",
    propertyType: "Property Type",
    structure: "Structure",
    area: "Area",
    areaUnit: "Area Unit",
    floorConfig: "Floor Configuration",
    addFloor: "+ Add Floor",
    removeFloor: "Remove",
    occupancy: "Occupancy",
    status: "Status",
    actions: "Actions",
    view: "View",
    edit: "Edit",
    statusBtn: "Status",
    occupancyBtn: "Occupancy",
    delete: "Delete",
    deleteTitle: "Deactivate Property",
    deletePrefix: "Are you sure you want to deactivate ",
    deleteSuffix: "?",
    addTitle: "Add Property",
    editTitle: "Edit Property",
    detailsTitle: "Property Details",
    statusModalTitle: "Change Property Status",
    occupancyModalTitle: "Change Occupancy Status",
    cancel: "Cancel",
    create: "Create",
    update: "Update",
    confirm: "Confirm",
    close: "Close",
    saving: "Saving...",
    createdAt: "Created At",
    updatedAt: "Updated At",
    holdReason: "Hold Reason",
    notes: "Notes",
    structureHierarchy: "Structure Hierarchy",
    empty: "No properties found.",
    loading: "Loading properties...",
    toasts: {
      created: "Property created successfully",
      updated: "Property updated successfully",
      statusUpdated: "Property status updated",
      occupancyUpdated: "Property occupancy updated",
      deactivated: "Property deactivated successfully",
      operationFailed: "Operation failed",
      statusFailed: "Failed to update status",
      occupancyFailed: "Failed to update occupancy",
      deactivateFailed: "Failed to deactivate property",
    },
    types: {
      flat: "Flat",
      row_house: "Row House",
      bungalow: "Bungalow",
      shop: "Shop",
      office: "Office",
      other: "Other",
    },
    areaUnits: {
      sq_ft: "Square Feet",
      sq_m: "Square Meter",
    },
    occupancies: {
      occupied: "Occupied",
      vacant: "Vacant",
    },
    statuses: {
      active: "Active",
      on_hold: "On Hold",
      inactive: "Inactive",
    },
  },
  hi: {
    title: "संपत्ति प्रबंधन",
    addBtn: "+ संपत्ति जोड़ें",
    filters: "फ़िल्टर",
    all: "सभी",
    apply: "फ़िल्टर लागू करें",
    clear: "साफ़ करें",
    no: "क्र.",
    societyName: "सोसायटी नाम",
    societyCode: "सोसायटी कोड",
    propertyNumber: "संपत्ति संख्या",
    propertyType: "संपत्ति प्रकार",
    structure: "संरचना",
    area: "क्षेत्रफल",
    areaUnit: "क्षेत्रफल इकाई",
    floorConfig: "फ्लोर कॉन्फ़िगरेशन",
    addFloor: "+ फ्लोर जोड़ें",
    removeFloor: "हटाएं",
    occupancy: "अधिभोग",
    status: "स्थिति",
    actions: "क्रियाएं",
    view: "देखें",
    edit: "संपादित करें",
    statusBtn: "स्थिति",
    occupancyBtn: "अधिभोग",
    delete: "हटाएं",
    deleteTitle: "संपत्ति निष्क्रिय करें",
    deletePrefix: "क्या आप वाकई ",
    deleteSuffix: " को निष्क्रिय करना चाहते हैं?",
    addTitle: "संपत्ति जोड़ें",
    editTitle: "संपत्ति संपादित करें",
    detailsTitle: "संपत्ति विवरण",
    statusModalTitle: "संपत्ति की स्थिति बदलें",
    occupancyModalTitle: "अधिभोग स्थिति बदलें",
    cancel: "रद्द करें",
    create: "जोड़ें",
    update: "अपडेट करें",
    confirm: "पुष्टि करें",
    close: "बंद करें",
    saving: "सहेजा जा रहा है...",
    createdAt: "बनाया गया",
    updatedAt: "अपडेट किया गया",
    holdReason: "होल्ड का कारण",
    notes: "नोट्स",
    structureHierarchy: "संरचना पदानुक्रम",
    empty: "कोई संपत्ति नहीं मिली।",
    loading: "संपत्तियां लोड हो रही हैं...",
    toasts: {
      created: "संपत्ति सफलतापूर्वक बनाई गई",
      updated: "संपत्ति सफलतापूर्वक अपडेट की गई",
      statusUpdated: "संपत्ति की स्थिति अपडेट की गई",
      occupancyUpdated: "अधिभोग स्थिति अपडेट की गई",
      deactivated: "संपत्ति सफलतापूर्वक निष्क्रिय की गई",
      operationFailed: "प्रक्रिया विफल रही",
      statusFailed: "स्थिति अपडेट करने में विफल",
      occupancyFailed: "अधिभोग अपडेट करने में विफल",
      deactivateFailed: "संपत्ति निष्क्रिय करने में विफल",
    },
    types: {
      flat: "फ्लैट",
      row_house: "रो हाउस",
      bungalow: "बंगला",
      shop: "दुकान",
      office: "कार्यालय",
      other: "अन्य",
    },
    areaUnits: {
      sq_ft: "वर्ग फुट",
      sq_m: "वर्ग मीटर",
    },
    occupancies: {
      occupied: "अधिकृत",
      vacant: "खाली",
    },
    statuses: {
      active: "सक्रिय",
      on_hold: "होल्ड पर",
      inactive: "निष्क्रिय",
    },
  },
  gu: {
    title: "મિલકત વ્યવસ્થાપન",
    addBtn: "+ મિલકત ઉમેરો",
    filters: "ફિલ્ટર",
    all: "બધા",
    apply: "ફિલ્ટર લાગુ કરો",
    clear: "સાફ કરો",
    no: "ક્રમ",
    societyName: "સોસાયટી નામ",
    societyCode: "સોસાયટી કોડ",
    propertyNumber: "મિલકત નંબર",
    propertyType: "મિલકત પ્રકાર",
    structure: "માળખું",
    area: "વિસ્તાર",
    areaUnit: "વિસ્તાર એકમ",
    floorConfig: "ફ્લોર રૂપરેખાંકન",
    addFloor: "+ ફ્લોર ઉમેરો",
    removeFloor: "દૂર કરો",
    occupancy: "વપરાશ",
    status: "સ્થિતિ",
    actions: "ક્રિયાઓ",
    view: "જુઓ",
    edit: "સંપાદિત કરો",
    statusBtn: "સ્થિતિ",
    occupancyBtn: "વપરાશ",
    delete: "કાઢી નાખો",
    deleteTitle: "મિલકત નિષ્ક્રિય કરો",
    deletePrefix: "શું તમે ખરેખર ",
    deleteSuffix: " ને નિષ્ક્રિય કરવા માંગો છો?",
    addTitle: "મિલકત ઉમેરો",
    editTitle: "મિલકત સંપાદિત કરો",
    detailsTitle: "મિલકતની વિગતો",
    statusModalTitle: "મિલકતની સ્થિતિ બદલો",
    occupancyModalTitle: "વપરાશ સ્થિતિ બદલો",
    cancel: "રદ કરો",
    create: "ઉમેરો",
    update: "અપડેટ કરો",
    confirm: "ખાતરી કરો",
    close: "બંધ કરો",
    saving: "સાચવાઈ રહ્યું છે...",
    createdAt: "બનાવ્યું",
    updatedAt: "અપડેટ કર્યું",
    holdReason: "હોલ્ડનું કારણ",
    notes: "નોંધ",
    structureHierarchy: "માળખાનો ક્રમ",
    empty: "કોઈ મિલકત મળી નથી.",
    loading: "મિલકતો લોડ થઈ રહી છે...",
    toasts: {
      created: "મિલકત સફળતાપૂર્વક બનાવવામાં આવી",
      updated: "મિલકત સફળતાપૂર્વક અપડેટ થઈ",
      statusUpdated: "મિલકતની સ્થિતિ અપડેટ થઈ",
      occupancyUpdated: "વપરાશ સ્થિતિ અપડેટ થઈ",
      deactivated: "મિલકત સફળતાપૂર્વક નિષ્ક્રિય થઈ",
      operationFailed: "પ્રક્રિયા નિષ્ફળ ગઈ",
      statusFailed: "સ્થિતિ અપડેટ કરવામાં નિષ્ફળ",
      occupancyFailed: "વપરાશ અપડેટ કરવામાં નિષ્ફળ",
      deactivateFailed: "મિલકત નિષ્ક્રિય કરવામાં નિષ્ફળ",
    },
    types: {
      flat: "ફ્લેટ",
      row_house: "રો હાઉસ",
      bungalow: "બંગલો",
      shop: "દુકાન",
      office: "ઓફિસ",
      other: "અન્ય",
    },
    areaUnits: {
      sq_ft: "ચોરસ ફૂટ",
      sq_m: "ચોરસ મીટર",
    },
    occupancies: {
      occupied: "ભરેલ",
      vacant: "ખાલી",
    },
    statuses: {
      active: "સક્રિય",
      on_hold: "હોલ્ડ પર",
      inactive: "નિષ્ક્રિય",
    },
  },
};

export default function AdminPropertyPage() {
  const { lang } = useLanguage();
  const t = propertyTranslations[lang] || propertyTranslations.en;
  const PROPERTY_TYPE_LABELS = t.types;
  const AREA_UNIT_LABELS = t.areaUnits;
  const OCCUPANCY_LABELS = t.occupancies;
  const PROPERTY_STATUS_LABELS = t.statuses;
  const router = useRouter();
  const searchParams = useSearchParams();

  const { data: profileData } = useGetProfileQuery();
  const userPermissions = profileData?.user?.permissions || [];
  const isSuperAdmin = profileData?.user?.roleName === "super_admin";
  const canView = isSuperAdmin || userPermissions.includes("society_property.view");
  const canCreate = isSuperAdmin || userPermissions.includes("society_property.create");
  const canUpdate = isSuperAdmin || userPermissions.includes("society_property.update");
  const canChangeStatus =
    isSuperAdmin || userPermissions.includes("society_property.change_status");
  const canChangeOccupancy =
    isSuperAdmin || userPermissions.includes("society_property.change_occupancy");
  const canDelete =
    isSuperAdmin || userPermissions.includes("society_property.delete");
  const canRestore =
    isSuperAdmin || userPermissions.includes("society_property.restore");
  const canPermanentDelete =
    isSuperAdmin || userPermissions.includes("society_property.permanent_delete");

  const initialPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const initialLimit = Math.max(1, Number(searchParams.get("limit")) || 10);
  const initialSocietyId = searchParams.get("society_id") || "";
  const initialSocietyCode = searchParams.get("society_code") || "";
  const initialPropertyNumber = searchParams.get("property_number") || "";
  const initialPropertyType = searchParams.get("property_type") || "";
  const initialBhkType = searchParams.get("bhk_type") || "";
  const initialFloorName = searchParams.get("floor_name") || "";
  const initialStructureId = searchParams.get("structure_id") || "";
  const initialOccupancy = searchParams.get("occupancy_status") || "";
  const initialStatus = searchParams.get("property_status") || "";
  const initialCreatedAt = searchParams.get("created_at") || "";
  const initialUpdatedAt = searchParams.get("updated_at") || "";
  const initialArea = searchParams.get("area") || "";
  const initialAreaUnit = searchParams.get("area_unit") || "";
  const initialStatusUpdatedAt = searchParams.get("status_updated_at") || "";
  const initialOccupancyUpdatedAt = searchParams.get("occupancy_updated_at") || "";

  const [filterOpen, setFilterOpen] = useState(
    Boolean(
      initialSocietyId ||
      initialSocietyCode ||
      initialPropertyNumber ||
      initialPropertyType ||
      initialStructureId ||
      initialOccupancy ||
      initialStatus ||
      initialCreatedAt ||
      initialUpdatedAt
    )
  );
  const [filterSocietyId, setFilterSocietyId] = useState(initialSocietyId);
  const [filterSocietyCode, setFilterSocietyCode] = useState(initialSocietyCode);
  const [filterPropertyNumber, setFilterPropertyNumber] = useState(
    initialPropertyNumber
  );
  const [filterPropertyType, setFilterPropertyType] = useState(initialPropertyType);
  const [filterBhkType, setFilterBhkType] = useState(initialBhkType);
  const [filterFloorName, setFilterFloorName] = useState(initialFloorName);
  const [filterArea, setFilterArea] = useState(initialArea);
  const [filterAreaUnit, setFilterAreaUnit] = useState(initialAreaUnit);
  const [filterStructureId, setFilterStructureId] = useState(initialStructureId);
  const [filterOccupancy, setFilterOccupancy] = useState(initialOccupancy);
  const [filterStatus, setFilterStatus] = useState(initialStatus);
  const [filterCreatedAt, setFilterCreatedAt] = useState(initialCreatedAt);
  const [filterUpdatedAt, setFilterUpdatedAt] = useState(initialUpdatedAt);
  const [filterStatusUpdatedAt, setFilterStatusUpdatedAt] = useState(initialStatusUpdatedAt);
  const [filterOccupancyUpdatedAt, setFilterOccupancyUpdatedAt] = useState(initialOccupancyUpdatedAt);

  const [appliedFilters, setAppliedFilters] = useState({
    society_id: initialSocietyId,
    society_code: initialSocietyCode,
    property_number: initialPropertyNumber,
    property_type: initialPropertyType,
    bhk_type: initialBhkType,
    floor_name: initialFloorName,
    area: initialArea,
    area_unit: initialAreaUnit,
    structure_id: initialStructureId,
    occupancy_status: initialOccupancy,
    property_status: initialStatus,
    created_at: initialCreatedAt,
    updated_at: initialUpdatedAt,
    status_updated_at: initialStatusUpdatedAt,
    occupancy_updated_at: initialOccupancyUpdatedAt,
  });

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    if (appliedFilters.society_id) params.set("society_id", appliedFilters.society_id);
    if (appliedFilters.society_code.trim()) {
      params.set("society_code", appliedFilters.society_code.trim());
    }
    if (appliedFilters.property_number.trim()) {
      params.set("property_number", appliedFilters.property_number.trim());
    }
    if (appliedFilters.property_type) {
      params.set("property_type", appliedFilters.property_type);
    }
    if (appliedFilters.bhk_type) {
      params.set("bhk_type", appliedFilters.bhk_type);
    }
    if (appliedFilters.floor_name) {
      params.set("floor_name", appliedFilters.floor_name);
    }
    if (appliedFilters.area.trim()) {
      params.set("area", appliedFilters.area.trim());
    }
    if (appliedFilters.area_unit) {
      params.set("area_unit", appliedFilters.area_unit);
    }
    if (appliedFilters.structure_id) {
      params.set("structure_id", appliedFilters.structure_id);
    }
    if (appliedFilters.occupancy_status) {
      params.set("occupancy_status", appliedFilters.occupancy_status);
    }
    if (appliedFilters.property_status) {
      params.set("property_status", appliedFilters.property_status);
    }
    if (appliedFilters.created_at) params.set("created_at", appliedFilters.created_at);
    if (appliedFilters.updated_at) params.set("updated_at", appliedFilters.updated_at);
    if (appliedFilters.status_updated_at) params.set("status_updated_at", appliedFilters.status_updated_at);
    if (appliedFilters.occupancy_updated_at) params.set("occupancy_updated_at", appliedFilters.occupancy_updated_at);
    if (typeof window !== "undefined") {
      const current = new URLSearchParams(window.location.search);
      if (current.get("show_deleted") === "true")
        params.set("show_deleted", "true");
      const dAt = current.get("deleted_at");
      if (dAt) params.set("deleted_at", dAt);
      const dBy = current.get("deleted_by");
      if (dBy) params.set("deleted_by", dBy);
      const suBy = current.get("status_updated_by");
      if (suBy) params.set("status_updated_by", suBy);
      const ouBy = current.get("occupancy_updated_by");
      if (ouBy) params.set("occupancy_updated_by", ouBy);
      const nVal = current.get("notes");
      if (nVal) params.set("notes", nVal);
    }
    router.replace(`?${params.toString()}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, appliedFilters]);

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
  const [filterStatusUpdatedBy, setFilterStatusUpdatedBy] = useState(
    () =>
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("status_updated_by")) ||
      ""
  );
  const [appliedStatusUpdatedBy, setAppliedStatusUpdatedBy] = useState(
    filterStatusUpdatedBy
  );
  const [filterOccupancyUpdatedBy, setFilterOccupancyUpdatedBy] = useState(
    () =>
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get(
          "occupancy_updated_by"
        )) ||
      ""
  );
  const [appliedOccupancyUpdatedBy, setAppliedOccupancyUpdatedBy] = useState(
    filterOccupancyUpdatedBy
  );
  const [filterNotes, setFilterNotes] = useState(
    () => searchParams.get("notes") || ""
  );
  const [appliedNotes, setAppliedNotes] = useState(filterNotes);
  const { data: propertiesRes, isLoading } = useGetSocietyPropertiesQuery({
    page,
    limit,
    status_updated_by: appliedStatusUpdatedBy || undefined,
    occupancy_updated_by: appliedOccupancyUpdatedBy || undefined,
    notes: appliedNotes || undefined,
    deleted_at: showDeleted ? appliedDeletedAt || undefined : undefined,
    deleted_by: showDeleted ? appliedDeletedBy || undefined : undefined,
    show_deleted: showDeleted ? "true" : undefined,
    society_id: appliedFilters.society_id || undefined,
    society_code: appliedFilters.society_code || undefined,
    property_number: appliedFilters.property_number || undefined,
    property_type: appliedFilters.property_type || undefined,
    bhk_type: appliedFilters.bhk_type || undefined,
    floor_name: appliedFilters.floor_name || undefined,
    area: appliedFilters.area || undefined,
    area_unit: appliedFilters.area_unit || undefined,
    structure_id: appliedFilters.structure_id || undefined,
    occupancy_status: appliedFilters.occupancy_status || undefined,
    property_status: appliedFilters.property_status || undefined,
    created_at: appliedFilters.created_at || undefined,
    updated_at: appliedFilters.updated_at || undefined,
    status_updated_at: appliedFilters.status_updated_at || undefined,
    occupancy_updated_at: appliedFilters.occupancy_updated_at || undefined,
  });

  const { data: societyOptionsRes } = useGetSocietyOptionsQuery();
  const societyOptions = societyOptionsRes?.data ?? [];

  const { data: filterStructuresRes } = useGetStructureOptionsQuery({
    society_id: filterSocietyId || undefined,
  });
  const filterStructures = filterStructuresRes?.data ?? [];

  const [createProperty, { isLoading: isCreating }] =
    useCreateSocietyPropertyMutation();
  const [updateProperty, { isLoading: isUpdating }] =
    useUpdateSocietyPropertyMutation();
  const [updatePropertyStatus, { isLoading: isUpdatingStatus }] =
    useUpdateSocietyPropertyStatusMutation();
  const [updatePropertyOccupancy, { isLoading: isUpdatingOccupancy }] =
    useUpdateSocietyPropertyOccupancyMutation();
  const [deleteProperty, { isLoading: isDeletingProperty }] =
    useDeleteSocietyPropertyMutation();

  const properties = propertiesRes?.data ?? [];
  const pagination = propertiesRes?.pagination ?? {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  // Add/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SocietyProperty | null>(null);
  const [formState, setFormState] = useState<{
    society_id: string;
    property_number: string;
    property_type: PropertyType;
    bhk_type: string;
    structure_id: string;
    area: string;
    area_unit: AreaUnit;
    occupancy_status: OccupancyStatus;
    property_status: PropertyStatus;
    hold_reason: string;
    notes: string;
  }>({
    society_id: "",
    property_number: "",
    property_type: "flat",
    bhk_type: "",
    structure_id: "",
    area: "",
    area_unit: "sq_ft",
    occupancy_status: "vacant",
    property_status: "active",
    hold_reason: "",
    notes: "",
  });

  const [floors, setFloors] = useState<PropertyFloorInput[]>([]);
  const { data: editDetailRes } = useGetSocietyPropertyByIdQuery(
    editingItem?.id ?? 0,
    { skip: !modalOpen || !editingItem }
  );

  useEffect(() => {
    if (modalOpen && editingItem && editDetailRes?.data?.id === editingItem.id) {
      setFloors(
        (editDetailRes.data.floors ?? []).map((f, idx) => ({
          id: f.id,
          floor_name: f.floor_name,
          display_order: f.display_order ?? idx,
        }))
      );
    }
  }, [modalOpen, editingItem, editDetailRes]);

  const { data: formStructuresRes } = useGetStructureOptionsQuery(
    {
      society_id: isSuperAdmin ? formState.society_id || undefined : undefined,
    },
    { skip: !modalOpen }
  );
  const activeFormStructures = (formStructuresRes?.data ?? []).filter((s) => {
    if (s.status === "active") return true;
    return editingItem?.structure_id === s.id;
  });
  const hasFloorStructures = activeFormStructures.some(
    (s) => String(s.structure_type).toLowerCase() === "floor"
  );
  const formStructures =
    formState.property_type === "flat" && hasFloorStructures
      ? activeFormStructures.filter(
        (s) =>
          String(s.structure_type).toLowerCase() === "floor" ||
          editingItem?.structure_id === s.id
      )
      : activeFormStructures;

  // View modal state
  const [viewTargetId, setViewTargetId] = useState<number | null>(null);
  const { data: viewRes, isLoading: viewLoading } =
    useGetSocietyPropertyByIdQuery(viewTargetId!, {
      skip: !viewTargetId,
    });
  const viewTarget = viewRes?.data ?? null;

  // Change Status modal state
  const [statusTarget, setStatusTarget] = useState<SocietyProperty | null>(null);
  const [nextStatus, setNextStatus] = useState<PropertyStatus>("active");
  const [statusHoldReason, setStatusHoldReason] = useState("");

  // Change Occupancy modal state
  const [occupancyTarget, setOccupancyTarget] = useState<SocietyProperty | null>(
    null
  );
  const [nextOccupancy, setNextOccupancy] = useState<OccupancyStatus>("vacant");

  // Delete (deactivate / permanent) confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<SocietyProperty | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<SocietyProperty | null>(null);
  const [permanentDelete, setPermanentDelete] = useState(false);
  const [restoreProperty] = useRestoreSocietyPropertyMutation();

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (permanentDelete) {
        await deleteProperty({
          id: deleteTarget.id,
          permanent: true,
        }).unwrap();
        toast.success(
          lang === "hi"
            ? "संपत्ति स्थायी रूप से हटाई गई"
            : lang === "gu"
              ? "મિલકત કાયમ માટે કાઢી નાખવામાં આવી"
              : "Property deleted permanently"
        );
      } else {
        await deleteProperty({
          id: deleteTarget.id,
          permanent: false,
        }).unwrap();
        toast.success(t.toasts.deactivated);
      }
      setDeleteTarget(null);
      setPermanentDelete(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        t.toasts.deactivateFailed;
      toast.error(msg);
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setFloors([]);
    setFormState({
      society_id:
        isSuperAdmin && societyOptions[0] ? String(societyOptions[0].id) : "",
      property_number: "",
      property_type: "flat",
      bhk_type: "",
      structure_id: "",
      area: "",
      area_unit: "sq_ft",
      occupancy_status: "vacant",
      property_status: "active",
      hold_reason: "",
      notes: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (item: SocietyProperty) => {
    setEditingItem(item);
    setFloors(
      (item.floors ?? []).map((f, idx) => ({
        id: f.id,
        floor_name: f.floor_name,
        display_order: f.display_order ?? idx,
      }))
    );
    setFormState({
      society_id: String(item.society_id),
      property_number: item.property_number,
      property_type: item.property_type,
      bhk_type: item.bhk_type || "",
      structure_id: item.structure_id ? String(item.structure_id) : "",
      area: item.area !== null && item.area !== undefined ? String(item.area) : "",
      area_unit: item.area_unit,
      occupancy_status: item.occupancy_status,
      property_status: item.property_status,
      hold_reason: item.hold_reason || "",
      notes: item.notes || "",
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.property_number.trim()) {
      toast.error("Property number is required");
      return;
    }
    if (isSuperAdmin && !formState.society_id) {
      toast.error("Society is required");
      return;
    }
    if (formState.area.trim() && Number(formState.area) <= 0) {
      toast.error("Area must be a positive number");
      return;
    }
    if (formState.property_status === "on_hold" && !formState.hold_reason.trim()) {
      toast.error("Hold reason is required when status is On Hold");
      return;
    }

    const isIndividualFloor = INDIVIDUAL_FLOOR_TYPES.includes(
      formState.property_type
    );
    const cleanedFloors: PropertyFloorInput[] = [];
    if (isIndividualFloor) {
      const seenFloors = new Set<string>();
      for (let i = 0; i < floors.length; i += 1) {
        const name = floors[i].floor_name.trim();
        if (!name) {
          toast.error("Floor name cannot be empty");
          return;
        }
        const key = name.toLowerCase();
        if (seenFloors.has(key)) {
          toast.error(`Duplicate floor name: ${name}`);
          return;
        }
        seenFloors.add(key);
        cleanedFloors.push({
          ...(floors[i].id ? { id: floors[i].id } : {}),
          floor_name: name,
          display_order: i,
        });
      }
    }

    const payload = {
      ...(formState.society_id ? { society_id: Number(formState.society_id) } : {}),
      property_number: formState.property_number.trim(),
      property_type: formState.property_type,
      bhk_type:
        BHK_ELIGIBLE_TYPES.includes(formState.property_type) &&
          formState.bhk_type
          ? formState.bhk_type
          : null,
      structure_id: formState.structure_id ? Number(formState.structure_id) : null,
      ...(isIndividualFloor ? { floors: cleanedFloors } : {}),
      area: formState.area.trim() ? Number(formState.area) : null,
      area_unit: formState.area_unit,
      occupancy_status: formState.occupancy_status,
      property_status: formState.property_status,
      hold_reason:
        formState.property_status === "on_hold"
          ? formState.hold_reason.trim()
          : null,
      notes: formState.notes.trim() || null,
    };

    try {
      if (editingItem) {
        await updateProperty({ id: editingItem.id, body: payload }).unwrap();
        toast.success(t.toasts.updated);
      } else {
        await createProperty(payload).unwrap();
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
    if (nextStatus === "on_hold" && !statusHoldReason.trim()) {
      toast.error("Hold reason is required when status is On Hold");
      return;
    }
    try {
      await updatePropertyStatus({
        id: statusTarget.id,
        property_status: nextStatus,
        hold_reason: nextStatus === "on_hold" ? statusHoldReason.trim() : null,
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

  const handleOccupancySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occupancyTarget) return;
    try {
      await updatePropertyOccupancy({
        id: occupancyTarget.id,
        occupancy_status: nextOccupancy,
      }).unwrap();
      toast.success(t.toasts.occupancyUpdated);
      setOccupancyTarget(null);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        t.toasts.occupancyFailed;
      toast.error(msg);
    }
  };

  const columns: AdminTableColumn<SocietyProperty>[] = [
    {
      key: "no",
      header: t.no,
      render: (_item, index) => (
        <span className="font-medium text-slate-500">
          {(page - 1) * limit + index + 1}
        </span>
      ),
    },
    {
      key: "society_name",
      header: t.societyName,
      render: (item) => {
        const themeColor = (item as unknown as { society_theme_color?: string | null })
          .society_theme_color;
        const hexMap: Record<string, string> = {
          emerald: "#059669",
          blue: "#2563eb",
          indigo: "#4f46e5",
          purple: "#9333ea",
          rose: "#e11d48",
          amber: "#d97706",
          teal: "#0d9488",
          slate: "#475569",
          maroon: "#800000",
          crimson: "#dc143c",
        };
        const resolvedColor = themeColor
          ? hexMap[themeColor.toLowerCase()] || themeColor
          : undefined;
        return (
          <span
            className="font-semibold text-slate-700"
            style={resolvedColor ? { color: resolvedColor } : undefined}
          >
            {item.society_name || "—"}
          </span>
        );
      },
    },
    {
      key: "society_code",
      header: t.societyCode,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-slate-700">
          {item.society_code || "—"}
        </span>
      ),
    },
    {
      key: "property_number",
      header: t.propertyNumber,
      render: (item) => (
        <span className="font-semibold text-slate-900">
          {item.property_number}
        </span>
      ),
    },
    {
      key: "property_type",
      header: t.propertyType,
      render: (item) => (
        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {PROPERTY_TYPE_LABELS[item.property_type] || item.property_type}
          {item.bhk_type ? ` · ${item.bhk_type}` : ""}
        </span>
      ),
    },
    {
      key: "home_design",
      header: "Home Design",
      render: (item) => {
        const badgeStyles: Record<PropertyType, string> = {
          flat: "border-sky-200 bg-sky-50 text-sky-700",
          row_house: "border-emerald-200 bg-emerald-50 text-emerald-700",
          bungalow: "border-amber-200 bg-amber-50 text-amber-700",
          shop: "border-violet-200 bg-violet-50 text-violet-700",
          office: "border-indigo-200 bg-indigo-50 text-indigo-700",
          other: "border-slate-200 bg-slate-100 text-slate-700",
        };
        const isIndividual = INDIVIDUAL_FLOOR_TYPES.includes(item.property_type);
        const floorText = isIndividual
          ? item.floors && item.floors.length > 0
            ? item.floors.map((f) => f.floor_name).join(", ")
            : null
          : String(item.structure_type || "").toLowerCase() === "floor"
            ? item.structure_name || null
            : null;

        const renderTypeIcon = (type: PropertyType) => {
          switch (type) {
            case "flat":
              return (
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              );
            case "row_house":
              return (
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              );
            case "bungalow":
              return (
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                </svg>
              );
            case "shop":
              return (
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              );
            case "office":
              return (
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              );
            default:
              return (
                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              );
          }
        };

        const themeColorRaw = (
          item as unknown as { society_theme_color?: string | null }
        ).society_theme_color;
        const hexMap: Record<string, string> = {
          emerald: "#059669",
          blue: "#2563eb",
          indigo: "#4f46e5",
          purple: "#9333ea",
          rose: "#e11d48",
          amber: "#d97706",
          teal: "#0d9488",
          slate: "#475569",
          maroon: "#800000",
          crimson: "#dc143c",
        };
        const themeHex = themeColorRaw
          ? hexMap[themeColorRaw.toLowerCase()] || themeColorRaw
          : "#059669";

        if (isIndividual) {
          return (
            <div
              className="min-w-[155px] rounded-xl border border-dashed p-2"
              style={{
                borderColor: `${themeHex}66`,
                backgroundColor: `${themeHex}12`,
              }}
            >
              <div className="mb-1.5 flex flex-col items-center gap-0.5 text-center">
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    borderColor: `${themeHex}55`,
                    backgroundColor: `${themeHex}18`,
                    color: themeHex,
                  }}
                >
                  {renderTypeIcon(item.property_type)}
                  <span>
                    {PROPERTY_TYPE_LABELS[item.property_type] ||
                      item.property_type}
                    {item.bhk_type ? ` · ${item.bhk_type}` : ""}
                  </span>
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {item.property_number}
                </span>
              </div>
              {item.floors && item.floors.length > 0 ? (
                <div className="space-y-1">
                  {item.floors.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50/90 px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                    >
                      <span>{f.floor_name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-[11px] text-slate-400">
                  No floors
                </div>
              )}
            </div>
          );
        }

        return (
          <div
            className="min-w-[140px] rounded-xl border p-2 text-center"
            style={{
              borderColor: `${themeHex}55`,
              backgroundColor: `${themeHex}12`,
              color: themeHex,
            }}
          >
            <div className="flex flex-col items-center gap-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold shadow-2xs">
                {renderTypeIcon(item.property_type)}
                <span>
                  {PROPERTY_TYPE_LABELS[item.property_type] ||
                    item.property_type}
                  {item.bhk_type ? ` · ${item.bhk_type}` : ""}
                </span>
              </span>
              <span className="text-xs font-bold text-slate-800">
                {item.property_number}
              </span>
              {floorText && (
                <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                  {floorText}
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "structure",
      header: t.structure,
      render: (item) => (
        <span className="text-slate-600">{item.structure_name || "—"}</span>
      ),
    },
    {
      key: "area",
      header: t.area,
      render: (item) => (
        <span className="text-slate-600">
          {item.area ? `${item.area} ${AREA_UNIT_LABELS[item.area_unit]}` : "—"}
        </span>
      ),
    },
    {
      key: "occupancy_status",
      header: t.occupancy,
      render: (item) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.occupancy_status === "occupied"
            ? "bg-sky-100 text-sky-700"
            : "bg-slate-100 text-slate-600"
            }`}
        >
          {OCCUPANCY_LABELS[item.occupancy_status]}
        </span>
      ),
    },
    {
      key: "property_status",
      header: t.status,
      render: (item) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.property_status === "active"
            ? "bg-emerald-100 text-emerald-700"
            : item.property_status === "on_hold"
              ? "bg-amber-100 text-amber-700"
              : "bg-slate-100 text-slate-600"
            }`}
        >
          {PROPERTY_STATUS_LABELS[item.property_status]}
        </span>
      ),
    },
    ...(showDeleted
      ? [
        {
          key: "deleted_at",
          header: lang === "hi" ? "हटाने की तिथि" : lang === "gu" ? "કાઢી નાખ્યાની તારીખ" : "Deleted At",
          render: (item: SocietyProperty) => {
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
          render: (item: SocietyProperty) => {
            const r = item as unknown as { deleted_by_name?: string | null; deleted_by?: number | string | null };
            return r.deleted_by_name || r.deleted_by || "—";
          },
        },
      ]
      : []),
  ];

return (
  <>
    <AdminPageLayout
      title={t.title}
      totalCount={pagination.total}
      addButtonLabel={t.addBtn}
      onAddClick={openCreateModal}
      canCreate={canCreate}
      filtersTitle={t.filters}
      activeFilterCount={
        [
          appliedFilters.society_id,
          appliedFilters.society_code,
          appliedFilters.property_number,
          appliedFilters.property_type,
          appliedFilters.structure_id,
          appliedFilters.occupancy_status,
          appliedFilters.property_status,
          appliedFilters.created_at,
          appliedFilters.updated_at,
        ].filter(Boolean).length
      }
      filterOpen={filterOpen}
      onToggleFilter={() => setFilterOpen((prev) => !prev)}
      onApplyFilters={() => {
        setPage(1);
        setAppliedFilters({
          society_id: filterSocietyId,
          society_code: filterSocietyCode,
          property_number: filterPropertyNumber,
          property_type: filterPropertyType,
          bhk_type: filterBhkType,
          floor_name: filterFloorName,
          area: filterArea,
          area_unit: filterAreaUnit,
          structure_id: filterStructureId,
          occupancy_status: filterOccupancy,
          property_status: filterStatus,
          created_at: filterCreatedAt,
          updated_at: filterUpdatedAt,
          status_updated_at: filterStatusUpdatedAt,
          occupancy_updated_at: filterOccupancyUpdatedAt,
        });
        setAppliedDeletedAt(filterDeletedAt);
        setAppliedDeletedBy(filterDeletedBy);
        setAppliedStatusUpdatedBy(filterStatusUpdatedBy);
        setAppliedOccupancyUpdatedBy(filterOccupancyUpdatedBy);
        setAppliedNotes(filterNotes);
        const url = new URL(window.location.href);
        if (filterDeletedAt) url.searchParams.set("deleted_at", filterDeletedAt);
        else url.searchParams.delete("deleted_at");
        if (filterDeletedBy) url.searchParams.set("deleted_by", filterDeletedBy);
        else url.searchParams.delete("deleted_by");
        if (filterStatusUpdatedBy)
          url.searchParams.set("status_updated_by", filterStatusUpdatedBy);
        else url.searchParams.delete("status_updated_by");
        if (filterOccupancyUpdatedBy)
          url.searchParams.set(
            "occupancy_updated_by",
            filterOccupancyUpdatedBy
          );
        else url.searchParams.delete("occupancy_updated_by");
        if (filterNotes) url.searchParams.set("notes", filterNotes);
        else url.searchParams.delete("notes");
        window.history.replaceState({}, "", url.toString());
      }}
      filterActions={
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
      }
      onClearFilters={() => {
        setFilterSocietyId("");
        setFilterSocietyCode("");
        setFilterPropertyNumber("");
        setFilterPropertyType("");
        setFilterBhkType("");
        setFilterFloorName("");
        setFilterArea("");
        setFilterAreaUnit("");
        setFilterStructureId("");
        setFilterOccupancy("");
        setFilterStatus("");
        setFilterCreatedAt("");
        setFilterUpdatedAt("");
        setFilterStatusUpdatedAt("");
        setFilterOccupancyUpdatedAt("");
        setFilterDeletedAt("");
        setFilterDeletedBy("");
        setAppliedDeletedAt("");
        setAppliedDeletedBy("");
        setFilterStatusUpdatedBy("");
        setAppliedStatusUpdatedBy("");
        setFilterOccupancyUpdatedBy("");
        setAppliedOccupancyUpdatedBy("");
        setFilterNotes("");
        setAppliedNotes("");
        const url = new URL(window.location.href);
        url.searchParams.delete("show_deleted");
        url.searchParams.delete("deleted_at");
        url.searchParams.delete("deleted_by");
        url.searchParams.delete("status_updated_by");
        url.searchParams.delete("occupancy_updated_by");
        url.searchParams.delete("notes");
        window.history.replaceState({}, "", url.toString());
        setAppliedFilters({
          society_id: "",
          society_code: "",
          property_number: "",
          property_type: "",
          bhk_type: "",
          floor_name: "",
          area: "",
          area_unit: "",
          structure_id: "",
          occupancy_status: "",
          property_status: "",
          created_at: "",
          updated_at: "",
          status_updated_at: "",
          occupancy_updated_at: "",
        });
        setPage(1);
      }}
      applyLabel={t.apply}
      clearLabel={t.clear}
      filterContent={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {(isSuperAdmin || societyOptions.length > 0) && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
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
            <label className="block text-xs font-semibold text-slate-700">
              {t.societyCode}
            </label>
            <SearchableSelect
              searchable={true}
              value={filterSocietyCode}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                ...societyOptions.map((s) => ({
                  label: s.society_code,
                  value: s.society_code,
                })),
              ]}
              onChange={(val) => setFilterSocietyCode(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.propertyNumber}
            </label>
            <input
              type="text"
              value={filterPropertyNumber}
              onChange={(e) => setFilterPropertyNumber(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.propertyType}
            </label>
            <SearchableSelect
              searchable={false}
              value={filterPropertyType}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                ...(Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]).map(
                  (k) => ({
                    label: PROPERTY_TYPE_LABELS[k],
                    value: k,
                  })
                ),
              ]}
              onChange={(val) => setFilterPropertyType(val)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi"
                ? "BHK कॉन्फ़िगरेशन"
                : lang === "gu"
                  ? "BHK રૂપરેખાંકન"
                  : "BHK Configuration"}
            </label>
            <SearchableSelect
              searchable={false}
              value={filterBhkType}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                { label: "None", value: "none" },
                ...BHK_OPTIONS.map((opt) => ({
                  label: opt,
                  value: opt,
                })),
              ]}
              onChange={(val) => setFilterBhkType(val)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi"
                ? "फ़्लोर कॉन्फ़िगरेशन"
                : lang === "gu"
                  ? "ફ્લોર રૂપરેખાંકન"
                  : "Floor Configuration"}
            </label>
            <input
              type="text"
              value={filterFloorName}
              onChange={(e) => setFilterFloorName(e.target.value)}
              placeholder={
                lang === "hi"
                  ? "जैसे: Ground, First"
                  : lang === "gu"
                    ? "દા.ત.: Ground, First"
                    : "e.g. Ground, First"
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.area}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={filterArea}
              onChange={(e) => setFilterArea(e.target.value)}
              placeholder="e.g. 1200"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.area} Unit
            </label>
            <SearchableSelect
              searchable={false}
              value={filterAreaUnit}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                ...(Object.keys(AREA_UNIT_LABELS) as AreaUnit[]).map((k) => ({
                  label: AREA_UNIT_LABELS[k],
                  value: k,
                })),
              ]}
              onChange={(val) => setFilterAreaUnit(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.structure}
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
            <label className="block text-xs font-semibold text-slate-700">
              {t.occupancy}
            </label>
            <SearchableSelect
              searchable={false}
              value={filterOccupancy}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                { label: t.occupancies.occupied, value: "occupied" },
                { label: t.occupancies.vacant, value: "vacant" },
              ]}
              onChange={(val) => setFilterOccupancy(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.status}
            </label>
            <SearchableSelect
              searchable={false}
              value={filterStatus}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                { label: t.statuses.active, value: "active" },
                { label: t.statuses.on_hold, value: "on_hold" },
                { label: t.statuses.inactive, value: "inactive" },
              ]}
              onChange={(val) => setFilterStatus(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.createdAt}
            </label>
            <input
              type="date"
              value={filterCreatedAt}
              onChange={(e) => setFilterCreatedAt(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.updatedAt}
            </label>
            <input
              type="date"
              value={filterUpdatedAt}
              onChange={(e) => setFilterUpdatedAt(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi"
                ? "स्थिति अपडेट समय"
                : lang === "gu"
                  ? "સ્થિતિ અપડેટ સમય"
                  : "Status Updated At"}
            </label>
            <input
              type="date"
              value={filterStatusUpdatedAt}
              onChange={(e) => setFilterStatusUpdatedAt(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi"
                ? "स्थिति अपडेट कर्ता"
                : lang === "gu"
                  ? "સ્થિતિ અપડેટ કરનાર"
                  : "Status Updated By"}
            </label>
            <input
              type="text"
              value={filterStatusUpdatedBy}
              onChange={(e) => setFilterStatusUpdatedBy(e.target.value)}
              placeholder={
                lang === "hi"
                  ? "नाम से खोजें"
                  : lang === "gu"
                    ? "નામથી શોધો"
                    : "Search by name"
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi"
                ? "अधिभोग अपडेट समय"
                : lang === "gu"
                  ? "વપરાશ અપડેટ સમય"
                  : "Occupancy Updated At"}
            </label>
            <input
              type="date"
              value={filterOccupancyUpdatedAt}
              onChange={(e) => setFilterOccupancyUpdatedAt(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi"
                ? "अधिभोग अपडेट कर्ता"
                : lang === "gu"
                  ? "વપરાશ અપડેટ કરનાર"
                  : "Occupancy Updated By"}
            </label>
            <input
              type="text"
              value={filterOccupancyUpdatedBy}
              onChange={(e) => setFilterOccupancyUpdatedBy(e.target.value)}
              placeholder={
                lang === "hi"
                  ? "नाम से खोजें"
                  : lang === "gu"
                    ? "નામથી શોધો"
                    : "Search by name"
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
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
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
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
      }
      columns={columns}
      data={properties}
      rowKey={(item) => item.id}
      isLoading={isLoading}
      loadingText={t.loading}
      emptyText={t.empty}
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
            {canRestore && (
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
            {canPermanentDelete && (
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
          <>
            {canView && (
              <button
                type="button"
                onClick={() => setViewTargetId(item.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-sky-200 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
              >
                <svg
                  aria-hidden="true"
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
                <span className="hidden sm:inline">{t.view}</span>
              </button>
            )}
            {canUpdate && (
              <button
                type="button"
                onClick={() => openEditModal(item)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <svg
                  aria-hidden="true"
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
                <span className="hidden sm:inline">{t.edit}</span>
              </button>
            )}
            {canChangeStatus && (
              <button
                type="button"
                onClick={() => {
                  setStatusTarget(item);
                  setNextStatus(item.property_status);
                  setStatusHoldReason(item.hold_reason || "");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50"
              >
                <svg
                  aria-hidden="true"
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
                <span className="hidden sm:inline">{t.statusBtn}</span>
              </button>
            )}
            {canChangeOccupancy && (
              <button
                type="button"
                onClick={() => {
                  setOccupancyTarget(item);
                  setNextOccupancy(item.occupancy_status);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                <svg
                  aria-hidden="true"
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
                <span className="hidden sm:inline">{t.occupancyBtn}</span>
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => {
                  setPermanentDelete(false);
                  setDeleteTarget(item);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <svg
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                <span className="hidden sm:inline">{t.delete}</span>
              </button>
            )}
          </>
        )}
      page={page}
      limit={limit}
      totalPages={pagination.totalPages}
      onPageChange={(nextPage) => setPage(nextPage)}
      onLimitChange={(nextLimit) => {
        setLimit(nextLimit);
        setPage(1);
      }}
      formModalOpen={modalOpen}
      onCloseFormModal={() => setModalOpen(false)}
      formModalTitle={editingItem ? t.editTitle : t.addTitle}
      formModalMaxWidth="max-w-2xl"
      deleteModalOpen={!!deleteTarget}
      onCloseDeleteModal={() => {
        setDeleteTarget(null);
        setPermanentDelete(false);
      }}
      permanentDelete={permanentDelete}
      onPermanentDeleteChange={
        showDeleted || !canPermanentDelete ? undefined : setPermanentDelete
      }
      deleteModalTitle={
        permanentDelete
          ? lang === "hi"
            ? "संपत्ति स्थायी रूप से हटाएं"
            : lang === "gu"
              ? "મિલકત કાયમી કાઢી નાખો"
              : "Permanent Delete Property"
          : t.deleteTitle
      }
      deleteModalMessage={
        deleteTarget && (
          <p>
            {permanentDelete ? (
              <>
                {lang === "hi"
                  ? "क्या आप वाकई "
                  : lang === "gu"
                    ? "શું તમે ખરેખર "
                    : "Are you sure you want to permanently delete "}
                <span className="font-semibold text-slate-900">
                  {deleteTarget.property_number}
                </span>
                {lang === "hi"
                  ? " को स्थायी रूप से हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।"
                  : lang === "gu"
                    ? " ને કાયમી ધોરણે કાઢી નાખવા માંગો છો? આ ક્રિયા પૂર્વવત કરી શકાતી નથી."
                    : "? This action cannot be undone."}
              </>
            ) : (
              <>
                {t.deletePrefix}
                <span className="font-semibold text-slate-900">
                  {deleteTarget.property_number}
                </span>
                {t.deleteSuffix}
              </>
            )}
          </p>
        )
      }
      onConfirmDelete={handleDelete}
      restoreModalOpen={!!restoreTarget}
      onCloseRestoreModal={() => setRestoreTarget(null)}
      restoreModalTitle={lang === "hi" ? "पुनर्स्थापित करें" : lang === "gu" ? "પુનઃસ્થાપિત કરો" : "Confirm Restore"}
      restoreModalMessage={
        restoreTarget ? (
          <span>
            {lang === "hi"
              ? `क्या आप वाकई "${restoreTarget.property_number}" को पुनर्स्थापित करना चाहते हैं?`
              : lang === "gu"
                ? `શું તમે ખરેખર "${restoreTarget.property_number}" ને પુનઃસ્થાપિત કરવા માંગો છો?`
                : `Are you sure you want to restore "${restoreTarget.property_number}"?`}
          </span>
        ) : null
      }
      onConfirmRestore={async () => {
        if (!restoreTarget) return;
        try {
          await restoreProperty(restoreTarget.id).unwrap();
          toast.success(
            lang === "hi"
              ? "संपत्ति पुनर्स्थापित की गई"
              : lang === "gu"
                ? "મિલકત પુનઃસ્થાપિત થઈ"
                : "Property restored successfully"
          );
          setRestoreTarget(null);
        } catch {
          toast.error("Failed to restore property");
        }
      }}
      isDeleting={isUpdatingStatus || isDeletingProperty}
      cancelLabel={t.cancel}
      deleteLabel={t.delete}
      formModalContent={
        <form
          onSubmit={handleFormSubmit}
          className="grid gap-3 sm:grid-cols-2"
        >
          {(isSuperAdmin || societyOptions.length > 0) && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.societyName} *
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
                    structure_id: "",
                  }))
                }
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.propertyNumber} *
            </label>
            <input
              type="text"
              required
              value={formState.property_number}
              onChange={(e) =>
                setFormState((p) => ({ ...p, property_number: e.target.value }))
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.propertyType} *
            </label>
            <SearchableSelect
              searchable={false}
              value={formState.property_type}
              options={(Object.keys(t.types) as PropertyType[]).map(
                (k) => ({
                  label: t.types[k],
                  value: k,
                })
              )}
              onChange={(val) => {
                const nextType = val as PropertyType;
                setFormState((p) => ({
                  ...p,
                  property_type: nextType,
                  bhk_type: BHK_ELIGIBLE_TYPES.includes(nextType)
                    ? p.bhk_type
                    : "",
                }));
              }}
            />
          </div>

          {BHK_ELIGIBLE_TYPES.includes(formState.property_type) && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi"
                  ? "BHK कॉन्फ़िगरेशन"
                  : lang === "gu"
                    ? "BHK રૂપરેખાંકન"
                    : "BHK Configuration"}
              </label>
              <SearchableSelect
                searchable={false}
                value={formState.bhk_type}
                placeholder="Select BHK"
                options={[
                  { label: lang === "hi" ? "कोई नहीं" : lang === "gu" ? "કોઈ નહીં" : "None", value: "" },
                  ...BHK_OPTIONS.map((opt) => ({
                    label: opt,
                    value: opt,
                  })),
                ]}
                onChange={(val) =>
                  setFormState((p) => ({ ...p, bhk_type: val }))
                }
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.structure}
            </label>
            <SearchableSelect
              searchable={true}
              value={formState.structure_id}
              placeholder="None"
              options={[
                { label: lang === "hi" ? "कोई नहीं" : lang === "gu" ? "કોઈ નહીં" : "None", value: "" },
                ...formStructures.map((s) => ({
                  label: s.hierarchy_label || s.name,
                  value: String(s.id),
                })),
              ]}
              onChange={(val) =>
                setFormState((p) => ({ ...p, structure_id: val }))
              }
            />
          </div>

          {INDIVIDUAL_FLOOR_TYPES.includes(formState.property_type) && (
            <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.floorConfig}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const used = new Set(
                      floors.map((f) => f.floor_name.trim().toLowerCase())
                    );
                    const nextDefault =
                      DEFAULT_FLOOR_OPTIONS.find(
                        (opt) => !used.has(opt.toLowerCase())
                      ) || `Floor ${floors.length + 1}`;
                    setFloors((prev) => [
                      ...prev,
                      {
                        floor_name: nextDefault,
                        display_order: prev.length,
                      },
                    ]);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
                >
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  {t.addFloor.replace(/^\+\s*/, "")}
                </button>
              </div>

              {floors.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No floors added yet. Click &quot;+ Add Floor&quot; to configure
                  floors for this property.
                </p>
              ) : (
                <div className="space-y-2">
                  {floors.map((floor, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={floor.floor_name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFloors((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, floor_name: val } : item
                            )
                          );
                        }}
                        placeholder="Enter floor name"
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFloors((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        {t.removeFloor}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.area}
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={formState.area}
              onChange={(e) =>
                setFormState((p) => ({ ...p, area: e.target.value }))
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.area} Unit *
            </label>
            <SearchableSelect
              searchable={false}
              value={formState.area_unit}
              options={[
                { label: t.areaUnits.sq_ft, value: "sq_ft" },
                { label: t.areaUnits.sq_m, value: "sq_m" },
              ]}
              onChange={(val) =>
                setFormState((p) => ({ ...p, area_unit: val as AreaUnit }))
              }
            />
          </div>

          {!editingItem && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.occupancy}
              </label>
              <SearchableSelect
                searchable={false}
                value={formState.occupancy_status}
                options={[
                  { label: t.occupancies.vacant, value: "vacant" },
                  { label: t.occupancies.occupied, value: "occupied" },
                ]}
                onChange={(val) =>
                  setFormState((p) => ({
                    ...p,
                    occupancy_status: val as OccupancyStatus,
                  }))
                }
              />
            </div>
          )}

          {!editingItem && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.status}
              </label>
              <SearchableSelect
                searchable={false}
                value={formState.property_status}
                options={[
                  { label: t.statuses.active, value: "active" },
                  { label: t.statuses.on_hold, value: "on_hold" },
                  { label: t.statuses.inactive, value: "inactive" },
                ]}
                onChange={(val) =>
                  setFormState((p) => ({
                    ...p,
                    property_status: val as PropertyStatus,
                  }))
                }
              />
            </div>
          )}

          {!editingItem && formState.property_status === "on_hold" && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.holdReason} *
              </label>
              <textarea
                rows={2}
                required
                value={formState.hold_reason}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, hold_reason: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              {t.notes}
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

          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {editingItem ? (
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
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
              ) : (
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4v16m8-8H4"
                  />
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
      }
      viewModalOpen={!!viewTargetId}
      onCloseViewModal={() => setViewTargetId(null)}
      viewModalTitle={t.detailsTitle}
      viewModalMaxWidth="max-w-lg"
      viewModalContent={
        viewLoading ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Loading property details...
          </div>
        ) : (
          viewTarget && (
            <div className="space-y-4">
              <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.societyName}
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {viewTarget.society_name || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.propertyNumber}
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {viewTarget.property_number}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.propertyType}
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {PROPERTY_TYPE_LABELS[viewTarget.property_type]}
                    {viewTarget.bhk_type ? ` (${viewTarget.bhk_type})` : ""}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Area</p>
                  <p className="mt-0.5 text-slate-800">
                    {viewTarget.area
                      ? `${viewTarget.area} ${AREA_UNIT_LABELS[viewTarget.area_unit]}`
                      : "—"}
                  </p>
                </div>
                {INDIVIDUAL_FLOOR_TYPES.includes(viewTarget.property_type) ? (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-slate-500">
                      {t.floorConfig}
                    </p>
                    {viewTarget.floors && viewTarget.floors.length > 0 ? (
                      <ul className="mt-1 flex flex-wrap gap-1.5">
                        {viewTarget.floors.map((f) => (
                          <li
                            key={f.id}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {f.floor_name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-0.5 text-slate-800">—</p>
                    )}
                  </div>
                ) : (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-slate-500">
                      {t.structure}
                    </p>
                    <p className="mt-0.5 text-slate-800">
                      {viewTarget.structure_hierarchy &&
                        viewTarget.structure_hierarchy.length > 0
                        ? viewTarget.structure_hierarchy
                          .map((h) => h.name)
                          .join(" > ")
                        : viewTarget.structure_name || "—"}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.occupancy}
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {OCCUPANCY_LABELS[viewTarget.occupancy_status]}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.status}
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {PROPERTY_STATUS_LABELS[viewTarget.property_status]}
                  </p>
                </div>
                {viewTarget.property_status === "on_hold" && (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-slate-500">
                      Hold Reason
                    </p>
                    <p className="mt-0.5 text-slate-800">
                      {viewTarget.hold_reason || "—"}
                    </p>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <p className="text-xs font-semibold text-slate-500">Notes</p>
                  <p className="mt-0.5 text-slate-800">
                    {viewTarget.notes || "—"}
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
                      ? "अधिभोग अपडेट समय"
                      : lang === "gu"
                        ? "વપરાશ અપડેટ સમય"
                        : "Occupancy Updated At"}
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {formatDisplayDateTime(
                      (viewTarget as unknown as { occupancy_updated_at?: string | null })
                        .occupancy_updated_at
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {lang === "hi"
                      ? "अधिभोग अपडेट कर्ता"
                      : lang === "gu"
                        ? "વપરાશ અપડેટ કરનાર"
                        : "Occupancy Updated By"}
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {(viewTarget as unknown as { occupancy_updated_by_name?: string | null; occupancy_updated_by?: number | string | null })
                      .occupancy_updated_by_name ||
                      (viewTarget as unknown as { occupancy_updated_by?: number | string | null }).occupancy_updated_by ||
                      "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.createdAt}
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {formatDisplayDateTime(viewTarget.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.updatedAt}
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {formatDisplayDateTime(viewTarget.updated_at)}
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewTargetId(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  {t.close}
                </button>
              </div>
            </div>
          )
        )
      }
    />

    {/* Change Status Modal */}
    <AnimatedModal
      open={!!statusTarget}
      onClose={() => setStatusTarget(null)}
      maxWidthClass="max-w-sm"
      overflowVisible
    >
      {statusTarget && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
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
          <form onSubmit={handleStatusSubmit} className="space-y-3">
            <p className="text-sm text-slate-600">
              {lang === "hi"
                ? "स्थिति अपडेट करें:"
                : lang === "gu"
                  ? "સ્થિતિ અપડેટ કરો:"
                  : "Update status for"}{" "}
              <span className="font-semibold text-slate-900">
                {statusTarget.property_number}
              </span>
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.status}
              </label>
              <SearchableSelect
                searchable={false}
                value={nextStatus}
                options={[
                  { label: t.statuses.active, value: "active" },
                  { label: t.statuses.on_hold, value: "on_hold" },
                  { label: t.statuses.inactive, value: "inactive" },
                ]}
                onChange={(val) => setNextStatus(val as PropertyStatus)}
              />
            </div>
            {nextStatus === "on_hold" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.holdReason} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={statusHoldReason}
                  onChange={(e) => setStatusHoldReason(e.target.value)}
                  className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusTarget(null)}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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
        </div>
      )}
    </AnimatedModal>

    {/* Change Occupancy Modal */}
    <AnimatedModal
      open={!!occupancyTarget}
      onClose={() => setOccupancyTarget(null)}
      maxWidthClass="max-w-sm"
      overflowVisible
    >
      {occupancyTarget && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              {t.occupancyModalTitle}
            </h2>
            <button
              type="button"
              onClick={() => setOccupancyTarget(null)}
              className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleOccupancySubmit} className="space-y-3">
            <p className="text-sm text-slate-600">
              {lang === "hi"
                ? "अधिभोग अपडेट करें:"
                : lang === "gu"
                  ? "વપરાશ અપડેટ કરો:"
                  : "Update occupancy for"}{" "}
              <span className="font-semibold text-slate-900">
                {occupancyTarget.property_number}
              </span>
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.occupancy}
              </label>
              <SearchableSelect
                searchable={false}
                value={nextOccupancy}
                options={[
                  { label: t.occupancies.vacant, value: "vacant" },
                  { label: t.occupancies.occupied, value: "occupied" },
                ]}
                onChange={(val) => setNextOccupancy(val as OccupancyStatus)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOccupancyTarget(null)}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={isUpdatingOccupancy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {isUpdatingOccupancy ? t.saving : t.confirm}
              </button>
            </div>
          </form>
        </div>
      )}
    </AnimatedModal>
  </>
);
}
