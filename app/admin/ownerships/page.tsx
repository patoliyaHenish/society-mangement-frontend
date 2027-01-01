"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AdminPageLayout, { type AdminTableColumn } from "@/components/AdminPageLayout";
import AnimatedModal from "@/components/AnimatedModal";
import SearchableSelect from "@/components/SearchableSelect";
import {
  useChangeOwnershipStatusMutation,
  useCreateOwnershipMutation,
  useDeleteOwnershipMutation,
  useEndOwnershipMutation,
  useGetOwnershipByIdQuery,
  useGetOwnershipsQuery,
  useTransferOwnershipMutation,
  useUpdateOwnershipMutation,
  type OwnershipRecord,
} from "@/store/api/ownership.api";
import { useSearchResidentsQuery } from "@/store/api/resident.api";
import { useGetSocietyOptionsQuery } from "@/store/api/society.api";
import { useGetStructureOptionsQuery } from "@/store/api/societyStructure.api";
import {
  useGetPropertyFloorsQuery,
  useGetSocietyPropertyOptionsQuery,
} from "@/store/api/societyProperty.api";
import { useGetProfileQuery } from "@/store/api/auth.api";
import { useLanguage, type Language } from "@/components/LanguageContext";

import { formatDisplayDate, formatDisplayDateTime } from "@/lib/dateFormat";

const formatDate = (v?: string | null) => formatDisplayDate(v);

const toDateInputValue = (v?: string | null) => {
  if (!v) return "";
  const str = String(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str.slice(0, 10);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatFileSize = (bytes?: number | null) => {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const TRANSLATIONS: Record<
  Language,
  {
    title: string;
    addBtn: string;
    ownerName: string;
    ownerNamePlaceholder: string;
    mobile: string;
    mobilePlaceholder: string;
    society: string;
    allSocieties: string;
    property: string;
    allProperties: string;
    structure: string;
    allStructures: string;
    ownershipType: string;
    allTypes: string;
    primaryOwner: string;
    coOwner: string;
    sharePct: string;
    status: string;
    allStatuses: string;
    active: string;
    inactive: string;
    ended: string;
    documentNumber: string;
    documentNumberPlaceholder: string;
    startDate: string;
    endDate: string;
    registrationDate: string;
    notes: string;
    notesPlaceholder: string;
    srNo: string;
    ownerCol: string;
    typeCol: string;
    loadingText: string;
    emptyText: string;
    viewBtn: string;
    editBtn: string;
    changeStatusBtn: string;
    transferBtn: string;
    deleteBtn: string;
    detailsTitle: string;
    ownershipDocument: string;
    noDocument: string;
    ownershipHistory: string;
    noOwnershipHistory: string;
    statusHistory: string;
    noStatusHistory: string;
    closeBtn: string;
    downloadBtn: string;
    addModalTitle: string;
    editModalTitle: string;
    cancelBtn: string;
    createBtn: string;
    updateBtn: string;
    savingText: string;
    changeStatusModalTitle: string;
    currentStatus: string;
    newStatus: string;
    reasonForChange: string;
    effectiveDate: string;
    confirmBtn: string;
    deleteModalTitle: string;
    transferModalTitle: string;
    newOwner: string;
    transferDate: string;
    confirmTransferBtn: string;
    transferringText: string;
    deletingText: string;
    reasonPropertySold: string;
    reasonTransferred: string;
    reasonCorrection: string;
    reasonLegalDispute: string;
    reasonOther: string;
    createdAt: string;
    updatedAt: string;
  }
> = {
  en: {
    title: "Ownership",
    addBtn: "+ Add Ownership",
    ownerName: "Owner Name",
    ownerNamePlaceholder: "Search by owner name...",
    mobile: "Mobile",
    mobilePlaceholder: "Search by mobile...",
    society: "Society",
    allSocieties: "All Societies",
    property: "Property",
    allProperties: "All Properties",
    structure: "Structure",
    allStructures: "All Structures",
    ownershipType: "Ownership Type",
    allTypes: "All Types",
    primaryOwner: "Primary Owner",
    coOwner: "Co-Owner",
    sharePct: "Share %",
    status: "Status",
    allStatuses: "All Statuses",
    active: "Active",
    inactive: "Inactive",
    ended: "Ended",
    documentNumber: "Document Number",
    documentNumberPlaceholder: "Search document number...",
    startDate: "Start Date",
    endDate: "End Date",
    registrationDate: "Registration Date",
    notes: "Notes",
    notesPlaceholder: "Search notes...",
    srNo: "Sr. No.",
    ownerCol: "Owner",
    typeCol: "Type",
    loadingText: "Loading ownership records...",
    emptyText: "No ownership records found.",
    viewBtn: "View",
    editBtn: "Edit",
    changeStatusBtn: "Change Status",
    transferBtn: "Transfer",
    deleteBtn: "Delete",
    detailsTitle: "Ownership Details",
    ownershipDocument: "Ownership Document",
    noDocument: "No document uploaded",
    ownershipHistory: "Property Ownership History",
    noOwnershipHistory: "No ownership history found.",
    statusHistory: "Status Change History",
    noStatusHistory: "No status changes recorded.",
    closeBtn: "Close",
    downloadBtn: "Download",
    addModalTitle: "Add Ownership",
    editModalTitle: "Edit Ownership",
    cancelBtn: "Cancel",
    createBtn: "Create",
    updateBtn: "Update",
    savingText: "Saving...",
    changeStatusModalTitle: "Change Ownership Status",
    currentStatus: "Current Status",
    newStatus: "New Status",
    reasonForChange: "Reason for Change",
    effectiveDate: "Effective Date",
    confirmBtn: "Confirm",
    deleteModalTitle: "Delete Ownership",
    transferModalTitle: "Transfer Ownership",
    newOwner: "New Owner",
    transferDate: "Transfer Date",
    confirmTransferBtn: "Confirm Transfer",
    transferringText: "Transferring...",
    deletingText: "Deleting...",
    reasonPropertySold: "Property Sold",
    reasonTransferred: "Ownership Transferred",
    reasonCorrection: "Ownership Correction",
    reasonLegalDispute: "Legal Dispute",
    reasonOther: "Other",
    createdAt: "Created At",
    updatedAt: "Updated At",
  },
  hi: {
    title: "स्वामित्व प्रबंधन",
    addBtn: "+ स्वामित्व जोड़ें",
    ownerName: "मालिक का नाम",
    ownerNamePlaceholder: "मालिक के नाम से खोजें...",
    mobile: "मोबाइल",
    mobilePlaceholder: "मोबाइल से खोजें...",
    society: "सोसायटी",
    allSocieties: "सभी सोसायटी",
    property: "संपत्ति",
    allProperties: "सभी संपत्तियां",
    structure: "संरचना",
    allStructures: "सभी संरचनाएं",
    ownershipType: "स्वामित्व प्रकार",
    allTypes: "सभी प्रकार",
    primaryOwner: "प्राथमिक मालिक",
    coOwner: "सह-मालिक",
    sharePct: "हिस्सा %",
    status: "स्थिति",
    allStatuses: "सभी स्थितियां",
    active: "सक्रिय",
    inactive: "निष्क्रिय",
    ended: "समाप्त",
    documentNumber: "दस्तावेज़ संख्या",
    documentNumberPlaceholder: "दस्तावेज़ संख्या से खोजें...",
    startDate: "प्रारंभ तिथि",
    endDate: "समाप्ति तिथि",
    registrationDate: "पंजीकरण तिथि",
    notes: "नोट्स",
    notesPlaceholder: "नोट्स से खोजें...",
    srNo: "क्र.सं.",
    ownerCol: "मालिक",
    typeCol: "प्रकार",
    loadingText: "स्वामित्व रिकॉर्ड लोड हो रहे हैं...",
    emptyText: "कोई स्वामित्व रिकॉर्ड नहीं मिला।",
    viewBtn: "देखें",
    editBtn: "संपादित करें",
    changeStatusBtn: "स्थिति बदलें",
    transferBtn: "हस्तांतरण",
    deleteBtn: "हटाएं",
    detailsTitle: "स्वामित्व विवरण",
    ownershipDocument: "स्वामित्व दस्तावेज़",
    noDocument: "कोई दस्तावेज़ अपलोड नहीं किया गया",
    ownershipHistory: "संपत्ति स्वामित्व इतिहास",
    noOwnershipHistory: "कोई स्वामित्व इतिहास नहीं मिला।",
    statusHistory: "स्थिति परिवर्तन इतिहास",
    noStatusHistory: "कोई स्थिति परिवर्तन दर्ज नहीं है।",
    closeBtn: "बंद करें",
    downloadBtn: "डाउनलोड",
    addModalTitle: "स्वामित्व जोड़ें",
    editModalTitle: "स्वामित्व संपादित करें",
    cancelBtn: "रद्द करें",
    createBtn: "बनाएं",
    updateBtn: "अपडेट करें",
    savingText: "सहेजा जा रहा है...",
    changeStatusModalTitle: "स्वामित्व स्थिति बदलें",
    currentStatus: "वर्तमान स्थिति",
    newStatus: "नई स्थिति",
    reasonForChange: "बदलाव का कारण",
    effectiveDate: "प्रभावी तिथि",
    confirmBtn: "पुष्टि करें",
    deleteModalTitle: "स्वामित्व हटाएं",
    transferModalTitle: "स्वामित्व हस्तांतरण",
    newOwner: "नया मालिक",
    transferDate: "हस्तांतरण तिथि",
    confirmTransferBtn: "हस्तांतरण की पुष्टि करें",
    transferringText: "हस्तांतरण हो रहा है...",
    deletingText: "हटाया जा रहा है...",
    reasonPropertySold: "संपत्ति बेची गई",
    reasonTransferred: "स्वामित्व हस्तांतरित",
    reasonCorrection: "स्वामित्व सुधार",
    reasonLegalDispute: "कानूनी विवाद",
    reasonOther: "अन्य",
    createdAt: "बनाया गया",
    updatedAt: "अपडेट किया गया",
  },
  gu: {
    title: "માલિકી વ્યવસ્થાપન",
    addBtn: "+ માલિકી ઉમેરો",
    ownerName: "માલિકનું નામ",
    ownerNamePlaceholder: "માલિકના નામથી શોધો...",
    mobile: "મોબાઇલ",
    mobilePlaceholder: "મોબાઇલથી શોધો...",
    society: "સોસાયટી",
    allSocieties: "બધી સોસાયટી",
    property: "મિલકત",
    allProperties: "બધી મિલકતો",
    structure: "બંધારણ",
    allStructures: "બધા બંધારણો",
    ownershipType: "માલિકી પ્રકાર",
    allTypes: "બધા પ્રકાર",
    primaryOwner: "પ્રાથમિક માલિક",
    coOwner: "સહ-માલિક",
    sharePct: "હિસ્સો %",
    status: "સ્થિતિ",
    allStatuses: "બધી સ્થિતિઓ",
    active: "સક્રિય",
    inactive: "નિષ્ક્રિય",
    ended: "સમાપ્ત",
    documentNumber: "દસ્તાવેજ નંબર",
    documentNumberPlaceholder: "દસ્તાવેજ નંબરથી શોધો...",
    startDate: "શરૂઆતની તારીખ",
    endDate: "અંતિમ તારીખ",
    registrationDate: "નોંધણી તારીખ",
    notes: "નોંધ",
    notesPlaceholder: "નોંધથી શોધો...",
    srNo: "ક્ર.નં.",
    ownerCol: "માલિક",
    typeCol: "પ્રકાર",
    loadingText: "માલિકી રેકોર્ડ લોડ થઈ રહ્યા છે...",
    emptyText: "કોઈ માલિકી રેકોર્ડ મળ્યા નથી.",
    viewBtn: "જુઓ",
    editBtn: "સંપાદિત કરો",
    changeStatusBtn: "સ્થિતિ બદલો",
    transferBtn: "ટ્રાન્સફર",
    deleteBtn: "કાઢી નાખો",
    detailsTitle: "માલિકી વિગતો",
    ownershipDocument: "માલિકી દસ્તાવેજ",
    noDocument: "કોઈ દસ્તાવેજ અપલોડ કર્યો નથી",
    ownershipHistory: "મિલકત માલિકી ઇતિહાસ",
    noOwnershipHistory: "કોઈ માલિકી ઇતિહાસ મળ્યો નથી.",
    statusHistory: "સ્થિતિ ફેરફાર ઇતિહાસ",
    noStatusHistory: "કોઈ સ્થિતિ ફેરફાર નોંધાયો નથી.",
    closeBtn: "બંધ કરો",
    downloadBtn: "ડાઉનલોડ",
    addModalTitle: "માલિકી ઉમેરો",
    editModalTitle: "માલિકી સંપાદિત કરો",
    cancelBtn: "રદ કરો",
    createBtn: "બનાવો",
    updateBtn: "અપડેટ કરો",
    savingText: "સાચવી રહ્યું છે...",
    changeStatusModalTitle: "માલિકી સ્થિતિ બદલો",
    currentStatus: "વર્તમાન સ્થિતિ",
    newStatus: "નવી સ્થિતિ",
    reasonForChange: "ફેરફારનું કારણ",
    effectiveDate: "અસરકારક તારીખ",
    confirmBtn: "પુષ્ટિ કરો",
    deleteModalTitle: "માલિકી કાઢી નાખો",
    transferModalTitle: "માલિકી ટ્રાન્સફર",
    newOwner: "નવા માલિક",
    transferDate: "ટ્રાન્સફર તારીખ",
    confirmTransferBtn: "ટ્રાન્સફરની પુષ્ટિ કરો",
    transferringText: "ટ્રાન્સફર થઈ રહ્યું છે...",
    deletingText: "કાઢી નાખી રહ્યું છે...",
    reasonPropertySold: "મિલકત વેચાઈ",
    reasonTransferred: "માલિકી ટ્રાન્સફર થઈ",
    reasonCorrection: "માલિકી સુધારો",
    reasonLegalDispute: "કાનૂની વિવાદ",
    reasonOther: "અન્ય",
    createdAt: "બનાવેલ તારીખ",
    updatedAt: "અપડેટ તારીખ",
  },
};

export default function OwnershipsPage() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang];
  const { data: profileData } = useGetProfileQuery();
  const userPermissions = profileData?.user?.permissions || [];
  const canViewHistory = userPermissions.includes("ownership.view_history");
  const canCreate = userPermissions.includes("ownership.create");
  const canEdit = userPermissions.includes("ownership.update");
  const canChangeStatus = userPermissions.includes("ownership.change_status");
  const canTransfer = userPermissions.includes("ownership.transfer");
  const canEnd = userPermissions.includes("ownership.end");
  const canDelete = userPermissions.includes("ownership.delete");

  const router = useRouter();
  const searchParams = useSearchParams();

  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [limit, setLimit] = useState(Number(searchParams.get("limit")) || 10);
  const [filterOpen, setFilterOpen] = useState(false);

  const [ownerName, setOwnerName] = useState(searchParams.get("owner_name") || "");
  const [mobile, setMobile] = useState(searchParams.get("mobile") || "");
  const [filterSocietyId, setFilterSocietyId] = useState(searchParams.get("society_id") || "");
  const [filterPropertyId, setFilterPropertyId] = useState(searchParams.get("property_id") || "");
  const [structureId, setStructureId] = useState(searchParams.get("structure_id") || "");
  const [ownershipType, setOwnershipType] = useState(searchParams.get("ownership_type") || "");
  const [filterSharePct, setFilterSharePct] = useState(searchParams.get("ownership_percentage") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [startDate, setStartDate] = useState(searchParams.get("start_date") || "");
  const [endDate, setEndDate] = useState(searchParams.get("end_date") || "");
  const [filterResidentCode, setFilterResidentCode] = useState(searchParams.get("resident_code") || "");
  const [filterCurrentlyResiding, setFilterCurrentlyResiding] = useState(
    searchParams.get("is_currently_residing") || ""
  );
  const [filterResidingUpdatedAt, setFilterResidingUpdatedAt] = useState(
    searchParams.get("residing_updated_at") || ""
  );
  const [filterDocNumber, setFilterDocNumber] = useState(searchParams.get("document_number") || "");
  const [filterRegDate, setFilterRegDate] = useState(searchParams.get("registration_date") || "");
  const [filterNotes, setFilterNotes] = useState(searchParams.get("notes") || "");
  const [filterCreatedAt, setFilterCreatedAt] = useState(searchParams.get("created_at") || "");
  const [filterUpdatedAt, setFilterUpdatedAt] = useState(searchParams.get("updated_at") || "");
  const [filterCreatedBy, setFilterCreatedBy] = useState(searchParams.get("created_by") || "");
  const [filterUpdatedBy, setFilterUpdatedBy] = useState(searchParams.get("updated_by") || "");

  const [applied, setApplied] = useState({
    ownerName: searchParams.get("owner_name") || "",
    residentCode: searchParams.get("resident_code") || "",
    mobile: searchParams.get("mobile") || "",
    societyId: searchParams.get("society_id") || "",
    propertyId: searchParams.get("property_id") || "",
    structureId: searchParams.get("structure_id") || "",
    ownershipType: searchParams.get("ownership_type") || "",
    isCurrentlyResiding: searchParams.get("is_currently_residing") || "",
    residingUpdatedAt: searchParams.get("residing_updated_at") || "",
    sharePct: searchParams.get("ownership_percentage") || "",
    status: searchParams.get("status") || "",
    startDate: searchParams.get("start_date") || "",
    endDate: searchParams.get("end_date") || "",
    docNumber: searchParams.get("document_number") || "",
    regDate: searchParams.get("registration_date") || "",
    notes: searchParams.get("notes") || "",
    createdAt: searchParams.get("created_at") || "",
    updatedAt: searchParams.get("updated_at") || "",
    createdBy: searchParams.get("created_by") || "",
    updatedBy: searchParams.get("updated_by") || "",
  });

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    if (applied.ownerName) params.set("owner_name", applied.ownerName);
    if (applied.residentCode) params.set("resident_code", applied.residentCode);
    if (applied.mobile) params.set("mobile", applied.mobile);
    if (applied.societyId) params.set("society_id", applied.societyId);
    if (applied.propertyId) params.set("property_id", applied.propertyId);
    if (applied.structureId) params.set("structure_id", applied.structureId);
    if (applied.ownershipType) params.set("ownership_type", applied.ownershipType);
    if (applied.isCurrentlyResiding) params.set("is_currently_residing", applied.isCurrentlyResiding);
    if (applied.residingUpdatedAt) params.set("residing_updated_at", applied.residingUpdatedAt);
    if (applied.sharePct) params.set("ownership_percentage", applied.sharePct);
    if (applied.status) params.set("status", applied.status);
    if (applied.startDate) params.set("start_date", applied.startDate);
    if (applied.endDate) params.set("end_date", applied.endDate);
    if (applied.docNumber) params.set("document_number", applied.docNumber);
    if (applied.regDate) params.set("registration_date", applied.regDate);
    if (applied.notes) params.set("notes", applied.notes);
    if (applied.createdAt) params.set("created_at", applied.createdAt);
    if (applied.updatedAt) params.set("updated_at", applied.updatedAt);
    if (applied.createdBy) params.set("created_by", applied.createdBy);
    if (applied.updatedBy) params.set("updated_by", applied.updatedBy);
    router.replace(`?${params.toString()}`, { scroll: false });
  }, [applied, page, limit, router]);

  const { data, isLoading } = useGetOwnershipsQuery({
    page,
    limit,
    owner_name: applied.ownerName || undefined,
    resident_code: applied.residentCode || undefined,
    mobile: applied.mobile || undefined,
    society_id: applied.societyId || undefined,
    property_id: applied.propertyId || undefined,
    structure_id: applied.structureId || undefined,
    ownership_type: applied.ownershipType || undefined,
    is_currently_residing: applied.isCurrentlyResiding || undefined,
    residing_updated_at: applied.residingUpdatedAt || undefined,
    ownership_percentage: applied.sharePct || undefined,
    status: applied.status || undefined,
    start_date: applied.startDate || undefined,
    end_date: applied.endDate || undefined,
    document_number: applied.docNumber || undefined,
    registration_date: applied.regDate || undefined,
    notes: applied.notes || undefined,
    created_at: applied.createdAt || undefined,
    updated_at: applied.updatedAt || undefined,
    created_by: applied.createdBy || undefined,
    updated_by: applied.updatedBy || undefined,
  });

  const [ownerSearch, setOwnerSearch] = useState("");
  const [societySearch, setSocietySearch] = useState("");
  const [structureSearch, setStructureSearch] = useState("");
  const [propertySearch, setPropertySearch] = useState("");
  const { data: societiesData } = useGetSocietyOptionsQuery(
    { search: societySearch.trim() || undefined },
    { skip: !societySearch.trim() && !filterSocietyId }
  );
  const { data: structuresData } = useGetStructureOptionsQuery(
    { search: structureSearch.trim() || undefined },
    { skip: !structureSearch.trim() && !structureId }
  );
  const { data: propertiesData } = useGetSocietyPropertyOptionsQuery(
    { search: propertySearch.trim() || undefined },
    { skip: !propertySearch.trim() && !filterPropertyId }
  );

  const [createOwnership, { isLoading: isCreating }] = useCreateOwnershipMutation();
  const [updateOwnership, { isLoading: isUpdating }] = useUpdateOwnershipMutation();
  const [changeOwnershipStatus, { isLoading: isChangingStatus }] = useChangeOwnershipStatusMutation();
  const [deleteOwnership, { isLoading: isDeleting }] = useDeleteOwnershipMutation();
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
    society_id: "",
    property_id: "",
    ownership_scope: "whole_property" as "whole_property" | "floor",
    floor_id: "",
    resident_mode: "existing" as "existing" | "new",
    resident_id: "",
    name: "",
    mobile: "",
    email: "",
    ownership_type: "primary" as "primary" | "co_owner",
    ownership_percentage: "100",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: "",
    is_currently_residing: false,
    status: "active" as "active" | "ended" | "inactive",
    notes: "",
    document_number: "",
    registration_date: "",
  });
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [removeDocument, setRemoveDocument] = useState(false);
  const [statusTarget, setStatusTarget] = useState<OwnershipRecord | null>(null);
  const [nextStatus, setNextStatus] = useState<"active" | "ended">("ended");
  const [statusEffectiveDate, setStatusEffectiveDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [statusReason, setStatusReason] = useState("Property Sold");
  const [statusNotes, setStatusNotes] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<OwnershipRecord | null>(null);

  const [transferForm, setTransferForm] = useState({
    new_resident_id: "",
    transfer_date: new Date().toISOString().slice(0, 10),
    ownership_percentage: "100",
    notes: "",
  });

  const rows = data?.data || [];
  const pagination = data?.pagination;
  const societies = societiesData?.data || [];
  const structures = structuresData?.data || [];
  const properties = propertiesData?.data || [];

  const activeFilterCount = Object.values(applied).filter(Boolean).length;

  const { data: residentsData } = useSearchResidentsQuery(
    {
      q: ownerSearch.trim(),
      society_id: form.society_id ? Number(form.society_id) : undefined,
    },
    { skip: ownerSearch.trim().length === 0 }
  );
  const residents = residentsData?.data || [];
  const { data: propertyFloorsData } = useGetPropertyFloorsQuery(
    { propertyId: form.property_id, active_only: true },
    { skip: !form.property_id }
  );
  const propertyFloors = propertyFloorsData?.data || [];

  const openAdd = () => {
    setEditingRecord(null);
    setForm({
      society_id: "",
      property_id: "",
      ownership_scope: "whole_property",
      floor_id: "",
      resident_mode: "existing",
      resident_id: "",
      name: "",
      mobile: "",
      email: "",
      ownership_type: "primary",
      ownership_percentage: "100",
      start_date: new Date().toISOString().slice(0, 10),
      end_date: "",
      is_currently_residing: false,
      status: "active",
      notes: "",
      document_number: "",
      registration_date: "",
    });
    setDocumentFile(null);
    setRemoveDocument(false);
    setFormOpen(true);
  };

  const openEdit = (rec: OwnershipRecord) => {
    setEditingRecord(rec);
    setForm({
      society_id: rec.society_id ? String(rec.society_id) : "",
      property_id: String(rec.property_id),
      ownership_scope: rec.floor_id ? "floor" : "whole_property",
      floor_id: rec.floor_id ? String(rec.floor_id) : "",
      resident_mode: "existing",
      resident_id: String(rec.resident_id),
      name: rec.resident_name || "",
      mobile: rec.resident_mobile || "",
      email: rec.resident_email || "",
      ownership_type: rec.ownership_type,
      ownership_percentage: String(rec.ownership_percentage ?? "100"),
      start_date: toDateInputValue(rec.start_date),
      end_date: toDateInputValue(rec.end_date),
      is_currently_residing: Boolean(rec.is_currently_residing),
      status:
        rec.status === "ended" || rec.status === "inactive"
          ? rec.status
          : "active",
      notes: rec.notes || "",
      document_number: rec.document_number || "",
      registration_date: toDateInputValue(rec.registration_date),
    });
    setDocumentFile(null);
    setRemoveDocument(false);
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
        const formData = new FormData();
        if (form.property_id) {
          formData.append("property_id", String(form.property_id));
        }
        formData.append("ownership_scope", form.ownership_scope);
        if (form.ownership_scope === "floor") {
          if (!form.floor_id) {
            toast.error("Please select a floor");
            return;
          }
          formData.append("floor_id", String(form.floor_id));
        } else {
          formData.append("floor_id", "");
        }
        formData.append("ownership_type", form.ownership_type);
        formData.append("ownership_percentage", String(pct));
        formData.append("is_currently_residing", form.is_currently_residing ? "true" : "false");
        if (form.start_date) formData.append("start_date", form.start_date);
        if (form.end_date) formData.append("end_date", form.end_date);
        formData.append("notes", form.notes || "");
        formData.append("document_number", form.document_number || "");
        if (form.registration_date) formData.append("registration_date", form.registration_date);
        if (documentFile) formData.append("document", documentFile);
        else if (removeDocument) formData.append("remove_document", "true");

        const res = await updateOwnership({
          id: editingRecord.id,
          body: formData,
        }).unwrap();
        toast.success("Ownership updated");
        if (res.warning) toast(res.warning, { icon: "⚠️" });
      } else {
        if (!form.property_id) {
          toast.error("Please select a property");
          return;
        }
        const selectedProp = properties.find((p) => p.id === Number(form.property_id));
        const formData = new FormData();
        if (selectedProp?.society_id) formData.append("society_id", String(selectedProp.society_id));
        formData.append("property_id", String(form.property_id));
        formData.append("ownership_scope", form.ownership_scope);
        if (form.ownership_scope === "floor") {
          if (!form.floor_id) {
            toast.error("Please select a floor");
            return;
          }
          formData.append("floor_id", String(form.floor_id));
        }
        formData.append("ownership_type", form.ownership_type);
        formData.append("ownership_percentage", String(pct));
        formData.append("is_currently_residing", form.is_currently_residing ? "true" : "false");
        formData.append("status", form.status);
        formData.append("start_date", form.start_date || new Date().toISOString().slice(0, 10));
        if (form.end_date) formData.append("end_date", form.end_date);
        if (form.notes) formData.append("notes", form.notes);
        if (form.document_number) formData.append("document_number", form.document_number);
        if (form.registration_date) formData.append("registration_date", form.registration_date);
        if (documentFile) formData.append("document", documentFile);
        else if (removeDocument) formData.append("remove_document", "true");

        if (form.resident_mode === "existing") {
          const matchedResident =
            form.resident_id
              ? { id: form.resident_id }
              : residents.find(
                  (r) =>
                    r.resident_code &&
                    r.resident_code.toLowerCase() === ownerSearch.trim().toLowerCase()
                );
          if (!matchedResident?.id) {
            toast.error("Please enter a valid User ID");
            return;
          }
          formData.append("resident_id", String(matchedResident.id));
        } else {
          if (!form.name.trim() || !form.mobile.trim()) {
            toast.error("Name and mobile are required for new resident");
            return;
          }
          formData.append("name", form.name.trim());
          formData.append("mobile", form.mobile.trim());
          if (form.email.trim()) formData.append("email", form.email.trim());
        }
        const res = await createOwnership(formData).unwrap();
        toast.success("Ownership assigned");
        if (res.warning) toast(res.warning, { icon: "⚠️" });
      }
      setFormOpen(false);
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message || "Failed to save ownership";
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
        society_id: transferRecord.society_id,
        property_id: transferRecord.property_id,
        new_primary_owner_id: Number(transferForm.new_resident_id),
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
      header: t.srNo,
      render: (_item, index) => (page - 1) * limit + index + 1,
    },
    {
      key: "resident_name",
      header: t.ownerCol,
      render: (rec) => (
        <div>
          <div className="font-medium text-slate-900">{rec.resident_name}</div>
          <div className="text-xs text-slate-500">{rec.resident_mobile}</div>
          {rec.resident_code && (
            <div className="font-mono text-[11px] font-semibold text-slate-600">
              {rec.resident_code}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "society_name",
      header: "Society",
      render: (rec) => (
        <span
          className="font-semibold text-slate-900"
          style={{
            color:
              (rec as unknown as { society_color?: string | null }).society_color ||
              undefined,
          }}
        >
          {rec.society_name || "—"}
        </span>
      ),
    },
    {
      key: "structure_name",
      header: t.structure,
      render: (rec) => rec.structure_name || "—",
    },
    {
      key: "property_number",
      header: t.property,
      render: (rec) => <span className="font-medium text-slate-900">{rec.property_number || "—"}</span>,
    },
    {
      key: "ownership_scope",
      header: "Ownership Scope",
      render: (rec) => (
        <span
          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${
            rec.floor_id
              ? "bg-indigo-50 text-indigo-700"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          {rec.floor_id
            ? `Specific Floor${rec.floor_name ? ` – ${rec.floor_name}` : ""}${
                rec.floor_number !== null && rec.floor_number !== undefined
                  ? ` (#${rec.floor_number})`
                  : ""
              }`
            : "Entire Property"}
        </span>
      ),
    },
    {
      key: "ownership_type",
      header: t.typeCol,
      render: (rec) => (
        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {rec.ownership_type === "primary" ? t.primaryOwner : t.coOwner}
        </span>
      ),
    },
    {
      key: "ownership_percentage",
      header: t.sharePct,
      render: (rec) => `${rec.ownership_percentage ?? "—"}%`,
    },
    {
      key: "is_currently_residing",
      header: "Currently Residing",
      render: (rec) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            rec.is_currently_residing
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {rec.is_currently_residing ? "Yes" : "No"}
        </span>
      ),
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
          {rec.status === "active"
            ? t.active
            : rec.status === "ended"
              ? t.ended
              : rec.status === "inactive"
                ? t.inactive
                : rec.status}
        </span>
      ),
    },
  ];

  return (
    <>
      <AdminPageLayout
        title={t.title}
        totalCount={pagination?.total ?? rows.length}
        addButtonLabel={t.addBtn}
        onAddClick={openAdd}
        canCreate={canCreate}
        filterOpen={filterOpen}
        onToggleFilter={() => setFilterOpen((o) => !o)}
        activeFilterCount={activeFilterCount}
        onApplyFilters={(e) => {
          e.preventDefault();
          setApplied({
            ownerName,
            mobile,
            societyId: filterSocietyId,
            propertyId: filterPropertyId,
            structureId,
            ownershipType,
            sharePct: filterSharePct,
            status,
            startDate,
            endDate,
            residentCode: filterResidentCode.trim(),
            isCurrentlyResiding: filterCurrentlyResiding,
            residingUpdatedAt: filterResidingUpdatedAt,
            docNumber: filterDocNumber,
            regDate: filterRegDate,
            notes: filterNotes,
            createdAt: filterCreatedAt,
            updatedAt: filterUpdatedAt,
            createdBy: filterCreatedBy,
            updatedBy: filterUpdatedBy,
          });
          setPage(1);
        }}
        onClearFilters={() => {
          setOwnerName("");
          setMobile("");
          setFilterSocietyId("");
          setFilterPropertyId("");
          setStructureId("");
          setOwnershipType("");
          setFilterSharePct("");
          setStatus("");
          setStartDate("");
          setEndDate("");
          setFilterResidentCode("");
          setFilterCurrentlyResiding("");
          setFilterResidingUpdatedAt("");
          setFilterDocNumber("");
          setFilterRegDate("");
          setFilterNotes("");
          setFilterCreatedAt("");
          setFilterUpdatedAt("");
          setFilterCreatedBy("");
          setFilterUpdatedBy("");
          setApplied({
            ownerName: "",
            residentCode: "",
            isCurrentlyResiding: "",
            residingUpdatedAt: "",
            mobile: "",
            societyId: "",
            propertyId: "",
            structureId: "",
            ownershipType: "",
            sharePct: "",
            status: "",
            startDate: "",
            endDate: "",
            docNumber: "",
            regDate: "",
            notes: "",
            createdAt: "",
            updatedAt: "",
            createdBy: "",
            updatedBy: "",
          });
          setPage(1);
        }}
        filterContent={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.ownerName}
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder={t.ownerNamePlaceholder}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.mobile}
              </label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder={t.mobilePlaceholder}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.society}
              </label>
              <SearchableSelect
                value={filterSocietyId}
                selectedLabel={(() => {
                  const s = societies.find(
                    (opt) => String(opt.id) === String(filterSocietyId)
                  );
                  if (s) return `${s.name} (${s.society_code})`;
                  const r = rows.find(
                    (rec) => String(rec.society_id) === String(filterSocietyId)
                  );
                  if (r?.society_name) {
                    return r.society_name;
                  }
                  return undefined;
                })()}
                placeholder={t.allSocieties}
                onSearchChange={(val) => setSocietySearch(val)}
                options={[
                  { label: t.allSocieties, value: "" },
                  ...societies.map((s) => ({
                    label: `${s.name} (${s.society_code})`,
                    value: String(s.id),
                  })),
                ]}
                onChange={(val) => {
                  setFilterSocietyId(val);
                  setFilterPropertyId("");
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.property}
              </label>
              <SearchableSelect
                value={filterPropertyId}
                selectedLabel={(() => {
                  const p = properties.find(
                    (opt) => String(opt.id) === String(filterPropertyId)
                  );
                  if (p) {
                    return `${p.property_number}${p.structure_name ? ` (${p.structure_name})` : ""}`;
                  }
                  const r = rows.find(
                    (rec) => String(rec.property_id) === String(filterPropertyId)
                  );
                  if (r?.property_number) {
                    return `${r.property_number}${r.structure_name ? ` (${r.structure_name})` : ""}`;
                  }
                  return undefined;
                })()}
                placeholder={t.allProperties}
                onSearchChange={(val) => setPropertySearch(val)}
                options={[
                  { label: t.allProperties, value: "" },
                  ...properties
                    .filter(
                      (p) =>
                        !filterSocietyId ||
                        Number(p.society_id) === Number(filterSocietyId)
                    )
                    .map((p) => ({
                      label: `${p.property_number}${p.structure_name ? ` (${p.structure_name})` : ""}`,
                      value: String(p.id),
                    })),
                ]}
                onChange={(val) => setFilterPropertyId(val)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.structure}
              </label>
              <SearchableSelect
                value={structureId}
                selectedLabel={(() => {
                  const s = structures.find(
                    (opt) => String(opt.id) === String(structureId)
                  );
                  if (s) return s.name;
                  const r = rows.find(
                    (rec) => String(rec.structure_id) === String(structureId)
                  );
                  return r?.structure_name || undefined;
                })()}
                placeholder={t.allStructures}
                onSearchChange={(val) => setStructureSearch(val)}
                options={[
                  { label: t.allStructures, value: "" },
                  ...structures.map((s) => ({
                    label: s.name,
                    value: String(s.id),
                  })),
                ]}
                onChange={(val) => setStructureId(val)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.ownershipType}
              </label>
              <SearchableSelect
                searchable={false}
                value={ownershipType}
                placeholder={t.allTypes}
                options={[
                  { label: t.allTypes, value: "" },
                  { label: t.primaryOwner, value: "primary" },
                  { label: t.coOwner, value: "co_owner" },
                ]}
                onChange={(val) => setOwnershipType(val)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.sharePct}
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                value={filterSharePct}
                onChange={(e) => setFilterSharePct(e.target.value)}
                placeholder="e.g. 100"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.status}
              </label>
              <SearchableSelect
                searchable={false}
                value={status}
                placeholder={t.allStatuses}
                options={[
                  { label: t.allStatuses, value: "" },
                  { label: t.active, value: "active" },
                  { label: t.inactive, value: "inactive" },
                  { label: t.ended, value: "ended" },
                ]}
                onChange={(val) => setStatus(val)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.documentNumber}
              </label>
              <input
                type="text"
                value={filterDocNumber}
                onChange={(e) => setFilterDocNumber(e.target.value)}
                placeholder={t.documentNumberPlaceholder}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "निवासी कोड" : lang === "gu" ? "રહેવાસી કોડ" : "Resident Code"}
              </label>
              <input
                type="text"
                value={filterResidentCode}
                onChange={(e) => setFilterResidentCode(e.target.value)}
                placeholder="SRID-..."
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Currently Residing
              </label>
              <SearchableSelect
                searchable={false}
                value={filterCurrentlyResiding}
                placeholder="All"
                options={[
                  { label: "All", value: "" },
                  { label: "Yes", value: "true" },
                  { label: "No", value: "false" },
                ]}
                onChange={(val) => setFilterCurrentlyResiding(val)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Residing Updated At
              </label>
              <input
                type="date"
                value={filterResidingUpdatedAt}
                onChange={(e) => setFilterResidingUpdatedAt(e.target.value)}
                className="mt-1 h-[38px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.startDate}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.endDate}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.registrationDate}
              </label>
              <input
                type="date"
                value={filterRegDate}
                onChange={(e) => setFilterRegDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.notes}
              </label>
              <input
                type="text"
                value={filterNotes}
                onChange={(e) => setFilterNotes(e.target.value)}
                placeholder={t.notesPlaceholder}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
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
          </div>
        }
        columns={columns}
        data={rows}
        rowKey={(rec) => rec.id}
        isLoading={isLoading}
        loadingText={t.loadingText}
        emptyText={t.emptyText}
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
              {t.viewBtn}
            </button>
            {canEdit && rec.status !== "ended" && (
              <button
                type="button"
                onClick={() => openEdit(rec)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                {t.editBtn}
              </button>
            )}
            {canChangeStatus && (
              <button
                type="button"
                onClick={() => {
                  setStatusTarget(rec);
                  setNextStatus(rec.status === "ended" ? "active" : "ended");
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t.changeStatusBtn}
              </button>
            )}
            {rec.status === "active" && (
              <>
                {canTransfer && (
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
                    {t.transferBtn}
                  </button>
                )}
              </>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => setDeleteTarget(rec)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                {t.deleteBtn}
              </button>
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
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            {editingRecord ? t.editModalTitle : t.addModalTitle}
          </h2>
          <button
            type="button"
            onClick={() => setFormOpen(false)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.society} *
              </label>
              <SearchableSelect
                value={form.society_id}
                selectedLabel={(() => {
                  const s = societies.find(
                    (opt) => String(opt.id) === String(form.society_id)
                  );
                  if (s) return `${s.name} (${s.society_code})`;
                  if (editingRecord && String(editingRecord.society_id) === String(form.society_id)) {
                    return editingRecord.society_name || undefined;
                  }
                  return undefined;
                })()}
                placeholder="Type to search society..."
                onSearchChange={(val) => setSocietySearch(val)}
                options={societies.map((s) => ({
                  label: `${s.name} (${s.society_code})`,
                  value: String(s.id),
                }))}
                onChange={(val) =>
                  setForm({ ...form, society_id: val, property_id: "" })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.property} *
              </label>
              <SearchableSelect
                value={form.property_id}
                selectedLabel={(() => {
                  const p = properties.find(
                    (opt) => String(opt.id) === String(form.property_id)
                  );
                  if (p) return `${p.property_number} (${p.structure_name || "Structure"})`;
                  if (editingRecord && String(editingRecord.property_id) === String(form.property_id)) {
                    return editingRecord.property_number
                      ? `${editingRecord.property_number} (${editingRecord.structure_name || "Structure"})`
                      : undefined;
                  }
                  return undefined;
                })()}
                placeholder="Type to search property..."
                onSearchChange={(val) => setPropertySearch(val)}
                options={properties
                  .filter(
                    (p) =>
                      (!form.society_id ||
                        String(p.society_id) === String(form.society_id)) &&
                      (!propertySearch.trim() ||
                        String(p.property_number || "")
                          .toLowerCase()
                          .includes(propertySearch.trim().toLowerCase()))
                  )
                  .map((p) => ({
                    label: `${p.property_number} (${p.structure_name || "Structure"})`,
                    value: String(p.id),
                  }))}
                onChange={(val) => setForm({ ...form, property_id: val, floor_id: "" })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Ownership Scope *
              </label>
              <div className="mt-1.5 flex gap-4 text-xs font-medium text-slate-700">
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name="ownership_scope"
                    checked={form.ownership_scope === "whole_property"}
                    onChange={() =>
                      setForm({ ...form, ownership_scope: "whole_property", floor_id: "" })
                    }
                  />
                  Entire Property
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name="ownership_scope"
                    checked={form.ownership_scope === "floor"}
                    onChange={() => setForm({ ...form, ownership_scope: "floor" })}
                  />
                  Specific Floor
                </label>
              </div>
            </div>
            {form.ownership_scope === "floor" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Select Floor *
                </label>
                {propertyFloors.length === 0 ? (
                  <p className="mt-1 text-xs text-amber-600">
                    No active floors available for this property.
                  </p>
                ) : (
                  <SearchableSelect
                    value={form.floor_id}
                    placeholder="Select Floor"
                    options={propertyFloors.map((f) => ({
                      label: `${f.floor_name}${
                        f.floor_number !== null && f.floor_number !== undefined
                          ? ` (Floor ${f.floor_number})`
                          : ""
                      }`,
                      value: String(f.id),
                    }))}
                    onChange={(val) => setForm({ ...form, floor_id: val })}
                  />
                )}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi" ? "यूज़र आईडी" : lang === "gu" ? "યુઝર આઈડી" : "User ID"} *
              </label>
              <input
                type="text"
                value={ownerSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setOwnerSearch(val);
                  const matched = residents.find(
                    (r) =>
                      r.resident_code &&
                      r.resident_code.toLowerCase() === val.trim().toLowerCase()
                  );
                  setForm({
                    ...form,
                    resident_id: matched ? String(matched.id) : "",
                  });
                }}
                placeholder="SRID-XXXX-XXXX"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.ownershipType}
              </label>
              <SearchableSelect
                searchable={false}
                value={form.ownership_type}
                options={[
                  { label: t.primaryOwner, value: "primary" },
                  { label: t.coOwner, value: "co_owner" },
                ]}
                onChange={(val) =>
                  setForm({
                    ...form,
                    ownership_type: val as "primary" | "co_owner",
                  })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.sharePct}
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
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.status}
              </label>
              <SearchableSelect
                searchable={false}
                value={form.status}
                options={[
                  { label: t.active, value: "active" },
                  { label: t.inactive, value: "inactive" },
                  { label: t.ended, value: "ended" },
                ]}
                onChange={(val) =>
                  setForm({
                    ...form,
                    status: val as "active" | "ended" | "inactive",
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_currently_residing}
                  onChange={(e) =>
                    setForm({ ...form, is_currently_residing: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                Is the owner currently residing in this property?
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.startDate}
              </label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) =>
                  setForm({ ...form, start_date: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.endDate}
              </label>
              <input
                type="date"
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.documentNumber}
              </label>
              <input
                type="text"
                value={form.document_number}
                onChange={(e) => setForm({ ...form, document_number: e.target.value })}
                placeholder="e.g. DEED-2026-001"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.registrationDate}
              </label>
              <input
                type="date"
                value={form.registration_date}
                onChange={(e) => setForm({ ...form, registration_date: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.ownershipDocument}
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                onChange={(e) => {
                  setDocumentFile(e.target.files?.[0] || null);
                  if (e.target.files?.[0]) setRemoveDocument(false);
                }}
                className="mt-1 w-full cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm outline-none file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-emerald-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100 focus:border-emerald-500"
              />
              {documentFile && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="shrink-0 rounded bg-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-900">
                        New
                      </span>
                      <p className="truncate font-medium text-emerald-900">
                        {documentFile.name}
                      </p>
                    </div>
                    <p className="truncate text-[11px] text-emerald-700">
                      {formatFileSize(documentFile.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDocumentFile(null)}
                    className="shrink-0 cursor-pointer font-semibold text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
              {editingRecord?.document_url && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {documentFile && (
                        <span className="shrink-0 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                          Old
                        </span>
                      )}
                      <p
                        className={`truncate font-medium ${
                          removeDocument ? "text-rose-600 line-through" : "text-slate-700"
                        }`}
                      >
                        {removeDocument
                          ? "Marked for removal on save"
                          : editingRecord.document_name || "Uploaded Ownership Document"}
                      </p>
                    </div>
                    {!removeDocument && (editingRecord.document_size || editingRecord.document_uploaded_by_name) && (
                      <p className="truncate text-[11px] text-slate-500">
                        {[
                          formatFileSize(editingRecord.document_size),
                          editingRecord.document_uploaded_by_name
                            ? `Added by ${editingRecord.document_uploaded_by_name}`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {!removeDocument && (
                      <>
                        <a
                          href={
                            editingRecord.document_url.startsWith("http")
                              ? editingRecord.document_url
                              : `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") || "http://localhost:5000"}${editingRecord.document_url}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-sky-700 hover:underline"
                        >
                          View
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            const apiBase =
                              process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
                              "http://localhost:5000/api";
                            const token =
                              typeof window !== "undefined"
                                ? localStorage.getItem("token")
                                : null;
                            const fileName =
                              editingRecord.document_url!.split("/").pop()?.split("?")[0] ||
                              "ownership-document";
                            try {
                              const response = await fetch(
                                `${apiBase}/ownerships/${editingRecord.id}/document/download`,
                                {
                                  headers: token
                                    ? { Authorization: `Bearer ${token}` }
                                    : {},
                                  credentials: "include",
                                }
                              );
                              if (!response.ok) throw new Error("Download failed");
                              const blob = await response.blob();
                              const objectUrl = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = objectUrl;
                              link.download = fileName;
                              document.body.appendChild(link);
                              link.click();
                              link.remove();
                              URL.revokeObjectURL(objectUrl);
                            } catch {
                              toast.error("Failed to download document");
                            }
                          }}
                          className="cursor-pointer font-semibold text-emerald-700 hover:underline"
                        >
                          Download
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setRemoveDocument((prev) => !prev)}
                      className="cursor-pointer font-semibold text-rose-600 hover:underline"
                    >
                      {removeDocument ? "Undo" : "Delete"}
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.notes}
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={isCreating || isUpdating}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {editingRecord ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              )}
              {isCreating || isUpdating
                ? t.savingText
                : editingRecord
                  ? t.updateBtn
                  : t.createBtn}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* Transfer Modal */}
      <AnimatedModal open={transferOpen} onClose={() => setTransferOpen(false)}>
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t.transferModalTitle}
          </h2>
          <button
            type="button"
            onClick={() => setTransferOpen(false)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleTransfer} className="space-y-4">
          <p className="text-xs text-slate-600">
            {lang === "hi" ? (
              <>
                <span className="font-semibold text-slate-900">{transferRecord?.resident_name}</span> से संपत्ति{" "}
                <span className="font-semibold text-slate-900">{transferRecord?.property_number}</span> का स्वामित्व हस्तांतरित किया जा रहा है।
              </>
            ) : lang === "gu" ? (
              <>
                <span className="font-semibold text-slate-900">{transferRecord?.resident_name}</span> પાસેથી મિલકત{" "}
                <span className="font-semibold text-slate-900">{transferRecord?.property_number}</span> ની માલિકી ટ્રાન્સફર થઈ રહી છે.
              </>
            ) : (
              <>
                Transferring ownership of{" "}
                <span className="font-semibold text-slate-900">{transferRecord?.property_number}</span> from{" "}
                <span className="font-semibold text-slate-900">{transferRecord?.resident_name}</span>.
              </>
            )}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.newOwner} *
              </label>
              <SearchableSelect
                value={transferForm.new_resident_id}
                placeholder="Type resident code (SRID-...)"
                onSearchChange={(val) => setOwnerSearch(val)}
                options={residents.map((r) => ({
                  label: r.resident_code || String(r.id),
                  value: String(r.id),
                }))}
                onChange={(val) =>
                  setTransferForm({ ...transferForm, new_resident_id: val })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.transferDate}
              </label>
              <input
                type="date"
                value={transferForm.transfer_date}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, transfer_date: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.sharePct}
              </label>
              <input
                type="number"
                step="0.01"
                min={0.01}
                max={100}
                value={transferForm.ownership_percentage}
                onChange={(e) =>
                  setTransferForm({
                    ...transferForm,
                    ownership_percentage: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {t.notes}
              </label>
              <textarea
                rows={3}
                placeholder="Transfer notes..."
                value={transferForm.notes}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, notes: e.target.value })
                }
                className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTransferOpen(false)}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={isTransferring}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              {isTransferring ? t.transferringText : t.confirmTransferBtn}
            </button>
          </div>
        </form>
      </AnimatedModal>

      {/* View / History Modal */}
      <AnimatedModal open={Boolean(detailId)} onClose={() => setDetailId(null)}>
        <div className="mb-4 flex items-center justify-between border-b border-slate-300 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t.detailsTitle}
          </h2>
          <button
            type="button"
            onClick={() => setDetailId(null)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        {detailData?.data ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.society}</p>
                <p className="mt-0.5 font-semibold text-slate-900">{detailData.data.society_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.property}</p>
                <p className="mt-0.5 font-semibold text-slate-900">{detailData.data.property_number || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.structure}</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.structure_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "निर्माता" : lang === "gu" ? "બનાવનાર" : "Created By"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {(detailData.data as unknown as { created_by_name?: string | null; created_by?: number | string | null })
                    .created_by_name ||
                    (detailData.data as unknown as { created_by?: number | string | null }).created_by ||
                    "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "अपडेट कर्ता" : lang === "gu" ? "અપડેટ કરનાર" : "Updated By"}
                </p>
                <p className="mt-0.5 text-slate-800">
                  {(detailData.data as unknown as { updated_by_name?: string | null; updated_by?: number | string | null })
                    .updated_by_name ||
                    (detailData.data as unknown as { updated_by?: number | string | null }).updated_by ||
                    "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.ownerName}</p>
                <p className="mt-0.5 font-semibold text-slate-900">{detailData.data.resident_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {lang === "hi" ? "निवासी कोड" : lang === "gu" ? "રહેવાસી કોડ" : "Resident Code"}
                </p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-slate-800">
                  {detailData.data.resident_code || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.mobile}</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.resident_mobile || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.ownershipType}</p>
                <p className="mt-0.5 text-slate-800">
                  {detailData.data.ownership_type === "primary" ? t.primaryOwner : t.coOwner}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.sharePct}</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.ownership_percentage ?? "—"}%</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Currently Residing</p>
                <p className="mt-0.5">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      detailData.data.is_currently_residing
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {detailData.data.is_currently_residing ? "Yes" : "No"}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Residing Updated At</p>
                <p className="mt-0.5 text-slate-800">
                  {detailData.data.residing_updated_at
                    ? formatDisplayDateTime(detailData.data.residing_updated_at)
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.startDate}</p>
                <p className="mt-0.5 text-slate-800">{formatDate(detailData.data.start_date)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.endDate}</p>
                <p className="mt-0.5 text-slate-800">{formatDate(detailData.data.end_date)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.status}</p>
                <p className="mt-0.5 font-medium text-slate-800">
                  {detailData.data.status === "active"
                    ? t.active
                    : detailData.data.status === "ended"
                      ? t.ended
                      : detailData.data.status === "inactive"
                        ? t.inactive
                        : detailData.data.status}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.notes}</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.notes || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.documentNumber}</p>
                <p className="mt-0.5 text-slate-800">{detailData.data.document_number || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.registrationDate}</p>
                <p className="mt-0.5 text-slate-800">{formatDate(detailData.data.registration_date)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.createdAt}</p>
                <p className="mt-0.5 text-slate-800">{formatDisplayDateTime(detailData.data.created_at)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.updatedAt}</p>
                <p className="mt-0.5 text-slate-800">{formatDisplayDateTime(detailData.data.updated_at)}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">{t.ownershipDocument}</p>
                {detailData.data.document_url ? (
                  <div className="mt-1 space-y-1">
                    <p className="text-sm font-medium text-slate-900">
                      {detailData.data.document_name || "Uploaded Ownership Document"}
                      {detailData.data.document_size ? (
                        <span className="ml-2 text-xs font-normal text-slate-500">
                          ({formatFileSize(detailData.data.document_size)})
                        </span>
                      ) : null}
                    </p>
                    {detailData.data.document_uploaded_by_name && (
                      <p className="text-xs text-slate-500">
                        Added by {detailData.data.document_uploaded_by_name}
                      </p>
                    )}
                    <div className="flex items-center gap-3 pt-1">
                      <a
                        href={
                          detailData.data.document_url.startsWith("http")
                            ? detailData.data.document_url
                            : `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") || "http://localhost:5000"}${detailData.data.document_url}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                      >
                        View
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          const apiBase =
                            process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
                            "http://localhost:5000/api";
                          const token =
                            typeof window !== "undefined"
                              ? localStorage.getItem("token")
                              : null;
                          const fileName =
                            detailData.data.document_name ||
                            detailData.data.document_url?.split("/").pop()?.split("?")[0] ||
                            "ownership-document";
                          try {
                            const response = await fetch(
                              `${apiBase}/ownerships/${detailData.data.id}/document/download`,
                              {
                                headers: token
                                  ? { Authorization: `Bearer ${token}` }
                                  : {},
                                credentials: "include",
                              }
                            );
                            if (!response.ok) throw new Error("Download failed");
                            const blob = await response.blob();
                            const objectUrl = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = objectUrl;
                            link.download = fileName;
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                            URL.revokeObjectURL(objectUrl);
                          } catch {
                            toast.error("Failed to download document");
                          }
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-0.5 text-slate-500">{t.noDocument}</p>
                )}
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                {t.ownershipHistory}
              </h3>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {(detailData.history || []).length === 0 ? (
                  <p className="text-xs text-slate-500">{t.noOwnershipHistory}</p>
                ) : (
                  (detailData.history || []).map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {h.resident_name} ({h.ownership_percentage ?? "—"}%)
                        </p>
                        <p className="text-slate-500">
                          {formatDate(h.start_date)} → {formatDate(h.end_date)}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                        {h.status === "active"
                          ? t.active
                          : h.status === "ended"
                            ? t.ended
                            : h.status === "inactive"
                              ? t.inactive
                              : h.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                {t.statusHistory}
              </h3>
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {(detailData.statusHistory || []).length === 0 ? (
                  <p className="text-xs text-slate-500">{t.noStatusHistory}</p>
                ) : (
                  (detailData.statusHistory || []).map((sh) => (
                    <div
                      key={sh.id}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold capitalize text-slate-900">
                          {sh.previous_status ? `${sh.previous_status} → ` : ""}
                          {sh.new_status}
                        </span>
                        <span className="text-slate-500">{formatDate(sh.effective_date)}</span>
                      </div>
                      <p className="mt-0.5 text-slate-700">Reason: {sh.reason}</p>
                      {sh.notes && <p className="text-slate-500">Notes: {sh.notes}</p>}
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        By {sh.changed_by_name || "System"} • {formatDate(sh.created_at)}
                      </p>
                    </div>
                  ))
                )}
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
                {t.closeBtn}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Loading...</p>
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
            {t.changeStatusModalTitle}
          </h2>
          <button
            type="button"
            onClick={() => setStatusTarget(null)}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!statusTarget) return;
            if (!statusEffectiveDate) {
              toast.error("Effective date is required");
              return;
            }
            const startStr = toDateInputValue(statusTarget.start_date);
            if (startStr && statusEffectiveDate < startStr) {
              toast.error("Effective date cannot be earlier than the start date");
              return;
            }
            if (!statusReason.trim()) {
              toast.error("Reason is required");
              return;
            }
            try {
              await changeOwnershipStatus({
                id: statusTarget.id,
                status: nextStatus,
                effective_date: statusEffectiveDate,
                reason: statusReason,
                notes: statusNotes.trim() || undefined,
              }).unwrap();
              toast.success("Ownership status updated");
              setStatusTarget(null);
              setStatusNotes("");
            } catch (err: unknown) {
              const msg =
                (err as { data?: { message?: string } })?.data?.message ||
                "Failed to update status";
              toast.error(msg);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.currentStatus}
            </label>
            <div className="mt-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
              {statusTarget?.status === "active"
                ? t.active
                : statusTarget?.status === "ended"
                  ? t.ended
                  : statusTarget?.status === "inactive"
                    ? t.inactive
                    : statusTarget?.status || "—"}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.newStatus}
            </label>
            <SearchableSelect
              searchable={false}
              value={nextStatus}
              options={[
                { label: t.active, value: "active" },
                { label: t.ended, value: "ended" },
              ]}
              onChange={(val) => setNextStatus(val as "active" | "ended")}
            />
          </div>
          {nextStatus === "ended" && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Ending this ownership will set its end date to the effective date. All ownership and status history will be preserved.
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.reasonForChange} <span className="text-rose-500">*</span>
            </label>
            <SearchableSelect
              searchable={false}
              value={statusReason}
              options={[
                { label: t.reasonPropertySold, value: "Property Sold" },
                { label: t.reasonTransferred, value: "Ownership Transferred" },
                { label: t.reasonCorrection, value: "Ownership Correction" },
                { label: t.reasonLegalDispute, value: "Legal Dispute" },
                { label: t.reasonOther, value: "Other" },
              ]}
              onChange={(val) => setStatusReason(val)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.effectiveDate} <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              required
              min={
                statusTarget?.start_date
                  ? toDateInputValue(statusTarget.start_date)
                  : undefined
              }
              value={statusEffectiveDate}
              onChange={(e) => setStatusEffectiveDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.notes}
            </label>
            <textarea
              rows={3}
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
              className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              placeholder={t.notesPlaceholder}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStatusTarget(null)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={isChangingStatus}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {isChangingStatus ? t.savingText : t.confirmBtn}
            </button>
          </div>
        </form>
      </AnimatedModal>
      {/* Delete Confirmation Modal */}
      <AnimatedModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-300 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              {t.deleteModalTitle}
            </h2>
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete the ownership record for{" "}
            <span className="font-semibold text-slate-900">
              {deleteTarget?.resident_name || "this resident"}
            </span>
            {deleteTarget?.property_number ? (
              <>
                {" "}
                on property{" "}
                <span className="font-semibold text-slate-900">
                  {deleteTarget.property_number}
                </span>
              </>
            ) : null}
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={async () => {
                if (!deleteTarget) return;
                try {
                  await deleteOwnership(deleteTarget.id).unwrap();
                  toast.success("Ownership deleted");
                  setDeleteTarget(null);
                } catch (err: unknown) {
                  const msg =
                    (err as { data?: { message?: string } })?.data?.message ||
                    "Failed to delete ownership";
                  toast.error(msg);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              {isDeleting ? t.deletingText : t.deleteBtn}
            </button>
          </div>
        </div>
      </AnimatedModal>
    </>
  );
}
