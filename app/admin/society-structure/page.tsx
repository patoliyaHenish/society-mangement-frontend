"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useLanguage, type Language } from "@/components/LanguageContext";
import { formatDisplayDateTime } from "@/lib/dateFormat";
import { useGetSocietyOptionsQuery as useSearchSocietyOptionsQuery } from "@/store/api/society.api";
import { useGetProfileQuery } from "@/store/api/auth.api";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import SearchableSelect from "@/components/SearchableSelect";
import {
  type SocietyStructure,
  type StructureStatus,
  type StructureType,
  useCreateSocietyStructureMutation,
  useDeleteSocietyStructureMutation,
  useRestoreSocietyStructureMutation,
  useGetSocietyOptionsQuery,
  useGetSocietyStructuresQuery,
  useReorderSocietyStructuresMutation,
  useUpdateSocietyStructureMutation,
  useUpdateSocietyStructureStatusMutation,
} from "@/store/api/societyStructure.api";

const structureTranslations: Record<
  Language,
  {
    title: string;
    addBtn: string;
    filters: string;
    all: string;
    apply: string;
    clear: string;
    no: string;
    name: string;
    type: string;
    parent: string;
    order: string;
    status: string;
    actions: string;
    view: string;
    reorder: string;
    reorderTitle: string;
    saveOrder: string;
    saving: string;
    detailsTitle: string;
    society: string;
    societyCode: string;
    createdAt: string;
    updatedAt: string;
    childStructures: string;
    close: string;
    deletePrefix: string;
    deleteSuffix: string;
    edit: string;
    delete: string;
    empty: string;
    none: string;
    rowsPerPage: string;
    pageOf: string;
    previous: string;
    next: string;
    types: Record<StructureType, string>;
    statuses: Record<StructureStatus, string>;
    form: {
      addTitle: string;
      editTitle: string;
      namePlaceholder: string;
      cancel: string;
      create: string;
      update: string;
    };
  }
> = {
  en: {
    title: "Society Structure",
    addBtn: "+ Add Structure",
    filters: "Filters",
    all: "All",
    apply: "Apply Filters",
    clear: "Clear",
    no: "No.",
    name: "Name",
    type: "Structure Type",
    parent: "Parent",
    order: "Display Order",
    status: "Status",
    actions: "Actions",
    view: "View",
    reorder: "Reorder",
    reorderTitle: "Reorder Structure",
    saveOrder: "Save Order",
    saving: "Saving...",
    detailsTitle: "Structure Details",
    society: "Society",
    societyCode: "Society Code",
    createdAt: "Created At",
    updatedAt: "Updated At",
    childStructures: "Child Structures",
    close: "Close",
    deletePrefix: "Are you sure you want to delete ",
    deleteSuffix: "?",
    edit: "Edit",
    delete: "Delete",
    empty: "No society structures found.",
    none: "—",
    rowsPerPage: "Rows per page:",
    pageOf: "Page",
    previous: "Previous",
    next: "Next",
    types: {
      colony: "Colony",
      street: "Street",
      block: "Block",
      wing: "Wing",
      floor: "Floor",
    },
    statuses: {
      active: "Active",
      inactive: "Inactive",
    },
    form: {
      addTitle: "Add Society Structure",
      editTitle: "Edit Society Structure",
      namePlaceholder: "e.g. Street 1, Wing A, Block B",
      cancel: "Cancel",
      create: "Create",
      update: "Update",
    },
  },
  hi: {
    title: "सोसायटी संरचना",
    addBtn: "+ संरचना जोड़ें",
    filters: "फ़िल्टर",
    all: "सभी",
    apply: "लागू करें",
    clear: "साफ़ करें",
    no: "क्र.",
    name: "नाम",
    type: "संरचना प्रकार",
    parent: "पैरेंट",
    order: "क्रम",
    status: "स्थिति",
    actions: "क्रियाएं",
    view: "देखें",
    reorder: "क्रम बदलें",
    reorderTitle: "संरचना का क्रम बदलें",
    saveOrder: "क्रम सहेजें",
    saving: "सहेजा जा रहा है...",
    detailsTitle: "संरचना विवरण",
    society: "सोसायटी",
    societyCode: "सोसायटी कोड",
    createdAt: "बनाया गया",
    updatedAt: "अपडेट किया गया",
    childStructures: "उप-संरचनाएं",
    close: "बंद करें",
    deletePrefix: "क्या आप वाकई ",
    deleteSuffix: " को हटाना चाहते हैं?",
    edit: "संपादित करें",
    delete: "हटाएं",
    empty: "कोई सोसायटी संरचना नहीं मिली।",
    none: "—",
    rowsPerPage: "प्रति पृष्ठ पंक्तियाँ:",
    pageOf: "पृष्ठ",
    previous: "पिछला",
    next: "अगला",
    types: {
      colony: "कॉलोनी",
      street: "गली",
      block: "ब्लॉक",
      wing: "विंग",
      floor: "मंजिल",
    },
    statuses: {
      active: "सक्रिय",
      inactive: "निष्क्रिय",
    },
    form: {
      addTitle: "सोसायटी संरचना जोड़ें",
      editTitle: "सोसायटी संरचना संपादित करें",
      namePlaceholder: "जैसे गली 1, विंग A, ब्लॉक B",
      cancel: "रद्द करें",
      create: "बनाएं",
      update: "अपडेट करें",
    },
  },
  gu: {
    title: "સોસાયટી માળખું",
    addBtn: "+ માળખું ઉમેરો",
    filters: "ફિલ્ટર",
    all: "બધા",
    apply: "લાગુ કરો",
    clear: "સાફ કરો",
    no: "ક્રમ",
    name: "નામ",
    type: "માળખાનો પ્રકાર",
    parent: "પેરેન્ટ",
    order: "ક્રમ નંબર",
    status: "સ્થિતિ",
    actions: "ક્રિયાઓ",
    view: "જુઓ",
    reorder: "ક્રમ બદલો",
    reorderTitle: "માળખાનો ક્રમ બદલો",
    saveOrder: "ક્રમ સાચવો",
    saving: "સાચવાઈ રહ્યું છે...",
    detailsTitle: "માળખાની વિગતો",
    society: "સોસાયટી",
    societyCode: "સોસાયટી કોડ",
    createdAt: "બનાવ્યું",
    updatedAt: "અપડેટ કર્યું",
    childStructures: "પેટા માળખાં",
    close: "બંધ કરો",
    deletePrefix: "શું તમે ખરેખર ",
    deleteSuffix: " ને કાઢી નાખવા માંગો છો?",
    edit: "ફેરફાર",
    delete: "કાઢી નાખો",
    empty: "કોઈ સોસાયટી માળખું મળ્યું નથી.",
    none: "—",
    rowsPerPage: "દરેક પેજ પર હાર:",
    pageOf: "પેજ",
    previous: "પાછળ",
    next: "આગળ",
    types: {
      colony: "કોલોની",
      street: "શેરી",
      block: "બ્લોક",
      wing: "વિંગ",
      floor: "માળ",
    },
    statuses: {
      active: "સક્રિય",
      inactive: "નિષ્ક્રિય",
    },
    form: {
      addTitle: "સોસાયટી માળખું ઉમેરો",
      editTitle: "સોસાયટી માળખું અપડેટ કરો",
      namePlaceholder: "દા.ત. શેરી 1, વિંગ A, બ્લોક B",
      cancel: "રદ કરો",
      create: "બનાવો",
      update: "અપડેટ કરો",
    },
  },
};

export default function AdminSocietyStructurePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const t = structureTranslations[lang] || structureTranslations.en;

  const initialPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const initialLimit = Math.max(1, Number(searchParams.get("limit")) || 5);
  const initialSocietyId = searchParams.get("society_id") || "";
  const initialSocietyCode = searchParams.get("society_code") || "";
  const initialSearch = searchParams.get("search") || "";
  const initialType = searchParams.get("structure_type") || "";
  const initialStatus = searchParams.get("status") || "";
  const initialParentId = searchParams.get("parent_id") || "";
  const initialDisplayOrder = searchParams.get("display_order") || "";
  const initialCreatedAt = searchParams.get("created_at") || "";
  const initialUpdatedAt = searchParams.get("updated_at") || "";
  const initialStatusUpdatedAt = searchParams.get("status_updated_at") || "";

  const [filterOpen, setFilterOpen] = useState(
    Boolean(
      initialSocietyId ||
        initialSocietyCode ||
        initialSearch ||
        initialType ||
        initialStatus ||
        initialParentId ||
        initialDisplayOrder ||
        initialCreatedAt ||
        initialUpdatedAt
    )
  );
  const [filterSocietyId, setFilterSocietyId] = useState(initialSocietyId);
  const [societySearch, setSocietySearch] = useState("");
  const [selectedFormSociety, setSelectedFormSociety] = useState<{
    id: number;
    name: string;
    society_code: string;
  } | null>(null);
  const { data: societySearchRes } = useSearchSocietyOptionsQuery(
    { search: societySearch.trim() },
    { skip: societySearch.trim().length === 0 }
  );
  const [filterSocietyCode, setFilterSocietyCode] = useState(initialSocietyCode);
  const [filterName, setFilterName] = useState(initialSearch);
  const [filterType, setFilterType] = useState(initialType);
  const [filterStatus, setFilterStatus] = useState(initialStatus);
  const [filterParentId, setFilterParentId] = useState(initialParentId);
  const [filterDisplayOrder, setFilterDisplayOrder] = useState(initialDisplayOrder);
  const [filterCreatedAt, setFilterCreatedAt] = useState(initialCreatedAt);
  const [filterUpdatedAt, setFilterUpdatedAt] = useState(initialUpdatedAt);
  const [filterStatusUpdatedAt, setFilterStatusUpdatedAt] = useState(
    initialStatusUpdatedAt
  );
  const [appliedFilters, setAppliedFilters] = useState({
    society_id: initialSocietyId,
    society_code: initialSocietyCode,
    name: initialSearch,
    type: initialType,
    status: initialStatus,
    parent_id: initialParentId,
    display_order: initialDisplayOrder,
    created_at: initialCreatedAt,
    updated_at: initialUpdatedAt,
    status_updated_at: initialStatusUpdatedAt,
  });

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState<SocietyStructure | null>(null);

  const syncUrlParams = (
    nextPage: number,
    nextLimit: number,
    nextFilters: {
      society_id: string;
      society_code: string;
      name: string;
      type: string;
      status: string;
      parent_id: string;
      display_order: string;
      created_at: string;
      updated_at: string;
      status_updated_at?: string;
    }
  ) => {
    const params = new URLSearchParams();
    params.set("page", String(nextPage));
    params.set("limit", String(nextLimit));
    if (nextFilters.society_id) params.set("society_id", nextFilters.society_id);
    if (nextFilters.society_code.trim())
      params.set("society_code", nextFilters.society_code.trim());
    if (nextFilters.name.trim()) params.set("search", nextFilters.name.trim());
    if (nextFilters.type) params.set("structure_type", nextFilters.type);
    if (nextFilters.status) params.set("status", nextFilters.status);
    if (nextFilters.parent_id) params.set("parent_id", nextFilters.parent_id);
    if (nextFilters.display_order)
      params.set("display_order", nextFilters.display_order);
    if (nextFilters.created_at) params.set("created_at", nextFilters.created_at);
    if (nextFilters.updated_at) params.set("updated_at", nextFilters.updated_at);
    if (nextFilters.status_updated_at)
      params.set("status_updated_at", nextFilters.status_updated_at);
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
      const cBy = current.get("created_by");
      if (cBy) params.set("created_by", cBy);
      const uBy = current.get("updated_by");
      if (uBy) params.set("updated_by", uBy);
    }
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    syncUrlParams(page, limit, appliedFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, appliedFilters]);

  const { data: profileData } = useGetProfileQuery();
  const userPermissions = profileData?.user?.permissions || [];
  const isSuperAdmin = profileData?.user?.roleName === "super_admin";
  const canView = isSuperAdmin || userPermissions.includes("society_structure.view");
  const canCreate = isSuperAdmin || userPermissions.includes("society_structure.create");
  const canUpdate = isSuperAdmin || userPermissions.includes("society_structure.update");
  const canReorder = isSuperAdmin || userPermissions.includes("society_structure.reorder");
  const canDelete = isSuperAdmin || userPermissions.includes("society_structure.delete");
  const canRestore = isSuperAdmin || userPermissions.includes("society_structure.restore");
  const canPermanentDelete = isSuperAdmin || userPermissions.includes("society_structure.permanent_delete");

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
  const [filterCreatedBy, setFilterCreatedBy] = useState(
    () =>
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("created_by")) ||
      ""
  );
  const [appliedCreatedBy, setAppliedCreatedBy] = useState(filterCreatedBy);
  const [filterUpdatedBy, setFilterUpdatedBy] = useState(
    () =>
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("updated_by")) ||
      ""
  );
  const [appliedUpdatedBy, setAppliedUpdatedBy] = useState(filterUpdatedBy);
  const { data: structuresRes, isLoading } = useGetSocietyStructuresQuery({
    flat: true,
    page,
    limit,
    status_updated_by: appliedStatusUpdatedBy || undefined,
    created_by: appliedCreatedBy || undefined,
    updated_by: appliedUpdatedBy || undefined,
    deleted_at: showDeleted ? appliedDeletedAt || undefined : undefined,
    deleted_by: showDeleted ? appliedDeletedBy || undefined : undefined,
    show_deleted: showDeleted ? "true" : undefined,
    society_id: appliedFilters.society_id || undefined,
    society_code: appliedFilters.society_code || undefined,
    search: appliedFilters.name || undefined,
    structure_type: appliedFilters.type || undefined,
    status: appliedFilters.status || undefined,
    parent_id: appliedFilters.parent_id || undefined,
    display_order: appliedFilters.display_order || undefined,
    created_at: appliedFilters.created_at || undefined,
    updated_at: appliedFilters.updated_at || undefined,
    status_updated_at: appliedFilters.status_updated_at || undefined,
  });

  const { data: societyOptionsRes } = useGetSocietyOptionsQuery(undefined, {
    skip: !filterSocietyId,
  });
  const societyOptions = societyOptionsRes?.data ?? [];

  const [createStructure] = useCreateSocietyStructureMutation();
  const [updateStructure] = useUpdateSocietyStructureMutation();
  const [updateStructureStatus] = useUpdateSocietyStructureStatusMutation();
  const [deleteStructure, { isLoading: isDeleting }] =
    useDeleteSocietyStructureMutation();
  const [restoreStructure] = useRestoreSocietyStructureMutation();
  const [deleteTarget, setDeleteTarget] = useState<SocietyStructure | null>(
    null
  );
  const [restoreTarget, setRestoreTarget] = useState<SocietyStructure | null>(
    null
  );
  const [permanentDelete, setPermanentDelete] = useState(false);
  const [reorderStructures, { isLoading: isReordering }] =
    useReorderSocietyStructuresMutation();

  const [reorderTarget, setReorderTarget] = useState<SocietyStructure | null>(
    null
  );
  const [reorderOrder, setReorderOrder] = useState<number>(0);

  const structures = structuresRes?.data ?? [];
  const allStructures = structures;
  const pagination = structuresRes?.pagination ?? {
    total: 0,
    page: 1,
    limit: 5,
    totalPages: 1,
  };
  const totalPages = pagination.totalPages;

  const [editingItem, setEditingItem] = useState<SocietyStructure | null>(null);
  const [formState, setFormState] = useState<{
    society_id: string;
    name: string;
    structure_type: StructureType;
    parent_id: string;
    display_order: number;
    status: StructureStatus;
  }>({
    society_id: "",
    name: "",
    structure_type: "street",
    parent_id: "",
    display_order: 0,
    status: "active",
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setSelectedFormSociety(null);
    setFormState({
      society_id: "",
      name: "",
      structure_type: "street",
      parent_id: "",
      display_order: pagination.total + 1,
      status: "active",
    });
    setModalOpen(true);
  };

  const openEditModal = (item: SocietyStructure) => {
    setEditingItem(item);
    const matchedSoc = societyOptions.find((s) => s.id === item.society_id);
    setSelectedFormSociety(
      matchedSoc
        ? { id: matchedSoc.id, name: matchedSoc.name, society_code: matchedSoc.society_code }
        : item.society_name
          ? { id: item.society_id, name: item.society_name, society_code: item.society_code || "" }
          : null
    );
    setFormState({
      society_id: String(item.society_id),
      name: item.name,
      structure_type: item.structure_type,
      parent_id: item.parent_id ? String(item.parent_id) : "",
      display_order: item.display_order,
      status: item.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    const parentId = formState.parent_id ? Number(formState.parent_id) : null;
    const payload = {
      society_id: formState.society_id ? Number(formState.society_id) : undefined,
      name: formState.name.trim(),
      structure_type: formState.structure_type,
      parent_id: parentId,
      display_order: Number(formState.display_order) || 0,
      status: formState.status,
    };

    try {
      if (editingItem) {
        await updateStructure({ id: editingItem.id, body: payload }).unwrap();
        toast.success(
          lang === "hi"
            ? "संरचना सफलतापूर्वक अपडेट की गई"
            : lang === "gu"
              ? "માળખું સફળતાપૂર્વક અપડેટ થયું"
              : "Structure updated successfully"
        );
      } else {
        await createStructure(payload).unwrap();
        toast.success(
          lang === "hi"
            ? "संरचना सफलतापूर्वक बनाई गई"
            : lang === "gu"
              ? "માળખું સફળતાપૂર્વક બનાવવામાં આવ્યું"
              : "Structure created successfully"
        );
      }
      setModalOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Operation failed";
      toast.error(msg);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteStructure({
        id: deleteTarget.id,
        permanent: permanentDelete,
      }).unwrap();
      toast.success(
        lang === "hi"
          ? "संरचना सफलतापूर्वक हटाई गई"
          : lang === "gu"
            ? "માળખું સફળતાપૂર્વક કાઢી નાખ્યું"
            : "Structure deleted successfully"
      );
      setDeleteTarget(null);
      setPermanentDelete(false);
    } catch (err: unknown) {
      const rawMsg = (err as { data?: { message?: string } })?.data?.message;
      const lower = rawMsg?.toLowerCase() || "";
      let msg = rawMsg || "Failed to delete structure";
      if (lower.includes("properties exist")) {
        msg =
          lang === "hi"
            ? "संरचना को हटाया नहीं जा सकता क्योंकि इसके लिए संपत्तियां मौजूद हैं"
            : lang === "gu"
              ? "માળખું કાઢી શકાતું નથી કારણ કે તેના માટે મિલકતો અસ્તિત્વમાં છે"
              : "Cannot delete structure because properties exist for it";
      } else if (lower.includes("child structures")) {
        msg =
          lang === "hi"
            ? "उप-संरचनाओं वाली संरचना को हटाया नहीं जा सकता"
            : lang === "gu"
              ? "પેટા માળખાં ધરાવતા માળખાને કાઢી શકાતું નથી"
              : "Cannot delete structure that has child structures";
      }
      toast.error(msg);
    }
  };

  const handleReorderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderTarget) return;
    try {
      await reorderStructures({
        structures: [
          {
            id: reorderTarget.id,
            display_order: Math.max(0, Number(reorderOrder) || 0),
          },
        ],
      }).unwrap();
      toast.success(
        lang === "hi"
          ? "क्रम सफलतापूर्वक अपडेट किया गया"
          : lang === "gu"
            ? "ક્રમ સફળતાપૂર્વક અપડેટ થયો"
            : "Display order updated"
      );
      setReorderTarget(null);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to update display order";
      toast.error(msg);
    }
  };

  const columns: AdminTableColumn<SocietyStructure>[] = [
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
      key: "society",
      header: t.society,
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
            {item.society_name ||
              societyOptions.find((s) => s.id === item.society_id)?.name ||
              t.none}
          </span>
        );
      },
    },
    {
      key: "society_code",
      header: t.societyCode,
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-slate-700">
          {item.society_code ||
            societyOptions.find((s) => s.id === item.society_id)?.society_code ||
            t.none}
        </span>
      ),
    },
    {
      key: "name",
      header: t.name,
      render: (item) => (
        <span className="font-semibold text-slate-900">{item.name}</span>
      ),
    },
    {
      key: "type",
      header: t.type,
      render: (item) => (
        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {t.types[item.structure_type]}
        </span>
      ),
    },
    {
      key: "parent",
      header: t.parent,
      render: (item) => {
        const parentName =
          item.parent_name ??
          allStructures.find((s) => s.id === item.parent_id)?.name;
        return (
          <span className="text-slate-600">{parentName || t.none}</span>
        );
      },
    },
    {
      key: "order",
      header: t.order,
      render: (item) => (
        <span className="text-slate-600">{item.display_order}</span>
      ),
    },
    {
      key: "status",
      header: t.status,
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.status === "active"
            ? "bg-emerald-100 text-emerald-700"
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
            render: (item: SocietyStructure) => {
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
            render: (item: SocietyStructure) => {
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
          appliedFilters.name,
          appliedFilters.type,
          appliedFilters.status,
          appliedFilters.parent_id,
          appliedFilters.display_order,
          appliedFilters.created_at,
          appliedFilters.updated_at,
          appliedFilters.status_updated_at,
        ].filter(Boolean).length
      }
      filterOpen={filterOpen}
      onToggleFilter={() => setFilterOpen((prev) => !prev)}
      onApplyFilters={() => {
        setPage(1);
        setAppliedFilters({
          society_id: filterSocietyId,
          society_code: filterSocietyCode,
          name: filterName,
          type: filterType,
          status: filterStatus,
          parent_id: filterParentId,
          display_order: filterDisplayOrder,
          created_at: filterCreatedAt,
          updated_at: filterUpdatedAt,
          status_updated_at: filterStatusUpdatedAt,
        });
        setAppliedDeletedAt(filterDeletedAt);
        setAppliedDeletedBy(filterDeletedBy);
        setAppliedStatusUpdatedBy(filterStatusUpdatedBy);
        setAppliedCreatedBy(filterCreatedBy);
        setAppliedUpdatedBy(filterUpdatedBy);
        const url = new URL(window.location.href);
        if (filterDeletedAt) url.searchParams.set("deleted_at", filterDeletedAt);
        else url.searchParams.delete("deleted_at");
        if (filterDeletedBy) url.searchParams.set("deleted_by", filterDeletedBy);
        else url.searchParams.delete("deleted_by");
        if (filterStatusUpdatedBy) url.searchParams.set("status_updated_by", filterStatusUpdatedBy);
        else url.searchParams.delete("status_updated_by");
        if (filterCreatedBy) url.searchParams.set("created_by", filterCreatedBy);
        else url.searchParams.delete("created_by");
        if (filterUpdatedBy) url.searchParams.set("updated_by", filterUpdatedBy);
        else url.searchParams.delete("updated_by");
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
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
            showDeleted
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
        setFilterName("");
        setFilterType("");
        setFilterStatus("");
        setFilterParentId("");
        setFilterDisplayOrder("");
        setFilterCreatedAt("");
        setFilterUpdatedAt("");
        setFilterStatusUpdatedAt("");
        setFilterStatusUpdatedBy("");
        setAppliedStatusUpdatedBy("");
        setFilterCreatedBy("");
        setAppliedCreatedBy("");
        setFilterUpdatedBy("");
        setAppliedUpdatedBy("");
        setShowDeleted(false);
        setFilterDeletedAt("");
        setFilterDeletedBy("");
        setAppliedDeletedAt("");
        setAppliedDeletedBy("");
        const url = new URL(window.location.href);
        url.searchParams.delete("show_deleted");
        url.searchParams.delete("deleted_at");
        url.searchParams.delete("deleted_by");
        url.searchParams.delete("status_updated_by");
        url.searchParams.delete("created_by");
        url.searchParams.delete("updated_by");
        window.history.replaceState({}, "", url.toString());
        setAppliedFilters({
          society_id: "",
          society_code: "",
          name: "",
          type: "",
          status: "",
          parent_id: "",
          display_order: "",
          created_at: "",
          updated_at: "",
          status_updated_at: "",
        });
        setPage(1);
      }}
      applyLabel={t.apply}
      clearLabel={t.clear}
      filterContent={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.society}
            </label>
            <SearchableSelect
              searchable={true}
              value={filterSocietyId}
              placeholder={t.all}
              onSearchChange={(val) => setSocietySearch(val)}
              options={[
                { label: t.all, value: "" },
                ...(societySearch.trim()
                  ? societySearchRes?.data || []
                  : filterSocietyId
                    ? societyOptions.filter(
                        (s) => String(s.id) === String(filterSocietyId)
                      )
                    : []
                ).map((s) => ({
                  label: `${s.name} (${s.society_code})`,
                  value: String(s.id),
                })),
              ]}
              onChange={(val) => setFilterSocietyId(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.name}
            </label>
            <input
              type="text"
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.type}
            </label>
            <SearchableSelect
              searchable={true}
              value={filterType}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                ...(Object.keys(t.types) as StructureType[]).map((k) => ({
                  label: t.types[k],
                  value: k,
                })),
              ]}
              onChange={(val) => setFilterType(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.parent}
            </label>
            <SearchableSelect
              searchable={true}
              value={filterParentId}
              placeholder={t.all}
              options={[
                { label: t.all, value: "" },
                { label: t.none, value: "null" },
                ...allStructures.map((s) => ({
                  label: `${s.name} (${t.types[s.structure_type]})`,
                  value: String(s.id),
                })),
              ]}
              onChange={(val) => setFilterParentId(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.order}
            </label>
            <input
              type="number"
              min={0}
              value={filterDisplayOrder}
              onChange={(e) => setFilterDisplayOrder(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.status}
            </label>
            <SearchableSelect
              searchable={true}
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
              {lang === "hi" ? "स्थिति अपडेट कर्ता" : lang === "gu" ? "સ્થિતિ અપડેટ કરનાર" : "Status Updated By"}
            </label>
            <input
              type="text"
              value={filterStatusUpdatedBy}
              onChange={(e) => setFilterStatusUpdatedBy(e.target.value)}
              placeholder={lang === "hi" ? "नाम से खोजें" : lang === "gu" ? "નામથી શોધો" : "Search by name"}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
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
      data={structures}
      rowKey={(item) => item.id}
      isLoading={isLoading}
      emptyText={t.empty}
      actionsHeader={t.actions}
      renderActions={(item) =>
        showDeleted ? (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setViewTarget(item)}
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
              onClick={() => setViewTarget(item)}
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
          {canReorder && (
            <button
              type="button"
              onClick={() => {
                setReorderTarget(item);
                setReorderOrder(item.display_order);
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
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                />
              </svg>
              <span className="hidden sm:inline">{t.reorder}</span>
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
          {canDelete && (
            <button
              type="button"
              onClick={() => setDeleteTarget(item)}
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
      totalPages={totalPages}
      onPageChange={(nextPage) => setPage(nextPage)}
      onLimitChange={(nextLimit) => {
        setLimit(nextLimit);
        setPage(1);
      }}
      rowsPerPageLabel={t.rowsPerPage}
      pageLabel={t.pageOf}
      previousLabel={t.previous}
      nextLabel={t.next}
      formModalOpen={modalOpen}
      onCloseFormModal={() => setModalOpen(false)}
      formModalTitle={editingItem ? t.form.editTitle : t.form.addTitle}
      formModalMaxWidth="max-w-md"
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
            ? "संरचना स्थायी रूप से हटाएं"
            : lang === "gu"
              ? "માળખું કાયમી કાઢી નાખો"
              : "Permanent Delete Structure"
          : t.delete
      }
      deleteModalMessage={
        deleteTarget && (
          <>
            {t.deletePrefix}
            <span className="font-semibold text-slate-900">
              {deleteTarget.name}
            </span>
            {t.deleteSuffix}
          </>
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
              ? `क्या आप वाकई "${restoreTarget.name}" को पुनर्स्थापित करना चाहते हैं?`
              : lang === "gu"
                ? `શું તમે ખરેખર "${restoreTarget.name}" ને પુનઃસ્થાપિત કરવા માંગો છો?`
                : `Are you sure you want to restore "${restoreTarget.name}"?`}
          </span>
        ) : null
      }
      onConfirmRestore={async () => {
        if (!restoreTarget) return;
        try {
          await restoreStructure(restoreTarget.id).unwrap();
          toast.success(
            lang === "hi"
              ? "संरचना पुनर्स्थापित की गई"
              : lang === "gu"
                ? "માળખું પુનઃસ્થાપિત થયું"
                : "Structure restored successfully"
          );
          setRestoreTarget(null);
        } catch (err: unknown) {
          const msg =
            (err as { data?: { message?: string } })?.data?.message ||
            "Failed to restore structure";
          toast.error(msg);
        }
      }}
      isDeleting={isDeleting}
      cancelLabel={t.form.cancel}
      deleteLabel={t.delete}
      viewModalOpen={!!viewTarget}
      onCloseViewModal={() => setViewTarget(null)}
      viewModalTitle={t.detailsTitle}
      viewModalMaxWidth="max-w-lg"
      viewModalContent={
        viewTarget && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.society}</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {viewTarget.society_name ||
                    societyOptions.find((s) => s.id === viewTarget.society_id)
                      ?.name ||
                    "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.name}</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {viewTarget.name}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.type}</p>
                <p className="mt-0.5 text-slate-800">
                  {t.types[viewTarget.structure_type]}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.parent}</p>
                <p className="mt-0.5 text-slate-800">
                  {allStructures.find((s) => s.id === viewTarget.parent_id)
                    ?.name || t.none}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.order}</p>
                <p className="mt-0.5 text-slate-800">
                  {viewTarget.display_order}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.status}</p>
                <span
                  className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${viewTarget.status === "active"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                    }`}
                >
                  {t.statuses[viewTarget.status]}
                </span>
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
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "स्थिति अपडेट कर्ता" : lang === "gu" ? "સ્થિતિ અપડેટ કરનાર" : "Status Updated By"}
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
                  {lang === "hi" ? "निर्माता" : lang === "gu" ? "બનાવનાર" : "Created By"}
                </p>
                <p className="mt-0.5 text-slate-800">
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
                <p className="mt-0.5 text-slate-800">
                  {(viewTarget as unknown as { updated_by_name?: string | null; updated_by?: number | string | null })
                    .updated_by_name ||
                    (viewTarget as unknown as { updated_by?: number | string | null }).updated_by ||
                    "—"}
                </p>
              </div>
              {(viewTarget as unknown as { deleted_at?: string | null }).deleted_at && (
                <>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {lang === "hi" ? "हटाने की तिथि" : lang === "gu" ? "કાઢી નાખ્યાની તારીખ" : "Deleted At"}
                    </p>
                    <p className="mt-0.5 text-slate-800">
                      {formatDisplayDateTime(
                        (viewTarget as unknown as { deleted_at?: string | null }).deleted_at
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {lang === "hi" ? "किसके द्वारा हटाया गया" : lang === "gu" ? "કોના દ્વારા કાઢી નાખ્યું" : "Deleted By"}
                    </p>
                    <p className="mt-0.5 text-slate-800">
                      {(viewTarget as unknown as { deleted_by_name?: string | null; deleted_by?: number | string | null })
                        .deleted_by_name ||
                        (viewTarget as unknown as { deleted_by?: number | string | null }).deleted_by ||
                        "—"}
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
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
      }
      formModalContent={

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.society}
            </label>
            <SearchableSelect
              value={formState.society_id}
              placeholder="Select Society"
              onSearchChange={(val) => setSocietySearch(val)}
              options={(() => {
                const rawList = societySearch.trim()
                  ? societySearchRes?.data || []
                  : selectedFormSociety
                    ? [selectedFormSociety]
                    : [];
                const list =
                  selectedFormSociety &&
                  !rawList.some((s) => String(s.id) === String(selectedFormSociety.id))
                    ? [selectedFormSociety, ...rawList]
                    : rawList;
                return list.map((s) => ({
                  label: `${s.name} (${s.society_code})`,
                  value: String(s.id),
                }));
              })()}
              onChange={(val) => {
                const found = (societySearchRes?.data || societyOptions).find(
                  (s) => String(s.id) === String(val)
                );
                if (found) setSelectedFormSociety(found);
                setFormState((p) => ({ ...p, society_id: val, parent_id: "" }));
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.name} *
            </label>
            <input
              type="text"
              required
              value={formState.name}
              onChange={(e) =>
                setFormState({ ...formState, name: e.target.value })
              }
              placeholder={t.form.namePlaceholder}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.type} *
            </label>
            <SearchableSelect
              searchable={true}
              value={formState.structure_type}
              options={(Object.keys(t.types) as StructureType[]).map(
                (typeKey) => ({
                  label: t.types[typeKey],
                  value: typeKey,
                })
              )}
              onChange={(val) =>
                setFormState({
                  ...formState,
                  structure_type: val as StructureType,
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.parent}
            </label>
            <SearchableSelect
              searchable={true}
              value={formState.parent_id}
              placeholder={t.none}
              options={[
                { label: t.none, value: "" },
                ...structures
                  .filter(
                    (s) =>
                      (!editingItem || s.id !== editingItem.id) &&
                      (!formState.society_id ||
                        s.society_id === Number(formState.society_id))
                  )
                  .map((s) => ({
                    label: `${s.name} (${t.types[s.structure_type]})`,
                    value: String(s.id),
                  })),
              ]}
              onChange={(val) => setFormState({ ...formState, parent_id: val })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.status}
            </label>
            <SearchableSelect
              searchable={false}
              value={formState.status}
              options={[
                { label: t.statuses.active, value: "active" },
                { label: t.statuses.inactive, value: "inactive" },
              ]}
              onChange={(val) =>
                setFormState({
                  ...formState,
                  status: val as StructureStatus,
                })
              }
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.form.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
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
              {editingItem ? t.form.update : t.form.create}
            </button>
          </div>
        </form>
      }
    />

    <AnimatedModal
      open={!!reorderTarget}
      onClose={() => setReorderTarget(null)}
      maxWidthClass="max-w-sm"
    >
      {reorderTarget && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              {t.reorderTitle}
            </h2>
            <button
              type="button"
              onClick={() => setReorderTarget(null)}
              className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleReorderSubmit} className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">{t.name}</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {reorderTarget.name}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.order}
              </label>
              <input
                type="number"
                min={0}
                required
                value={reorderOrder}
                onChange={(e) => setReorderOrder(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReorderTarget(null)}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.form.cancel}
              </button>
              <button
                type="submit"
                disabled={isReordering}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {isReordering ? t.saving : t.saveOrder}
              </button>
            </div>
          </form>
        </div>
      )}
    </AnimatedModal>
    </>
  );
}
