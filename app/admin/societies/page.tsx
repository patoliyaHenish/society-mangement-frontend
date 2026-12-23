"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { City, Country, State } from "country-state-city";
import { useFormik } from "formik";
import * as Yup from "yup";
import SearchableSelect from "@/components/SearchableSelect";
import AnimatedModal from "@/components/AnimatedModal";
import { useLanguage, type Language } from "@/components/LanguageContext";
import { useGetProfileQuery } from "@/store/api/auth.api";
import {
  type Society,
  type SocietyFilters,
  type SocietyPayload,
  useCreateSocietyMutation,
  useCreateSocietyAdminMutation,
  useUpdateSocietyAdminMutation,
  useDeleteSocietyMutation,
  useGetSocietiesQuery,
  useUpdateSocietyMutation,
} from "@/store/api/society.api";

const societyPageTranslations: Record<
  Language,
  {
    title: string;
    addSociety: string;
    no: string;
    code: string;
    name: string;
    type: string;
    cityState: string;
    status: string;
    actions: string;
    view: string;
    addAdmin: string;
    updateAdmin: string;
    edit: string;
    delete: string;
    types: Record<string, string>;
    statuses: Record<string, string>;
    form: {
      addTitle: string;
      editTitle: string;
      societyCode: string;
      name: string;
      slug: string;
      societyType: string;
      contactPerson: string;
      contactMobile: string;
      contactEmail: string;
      address: string;
      country: string;
      state: string;
      city: string;
      selectCountry: string;
      selectState: string;
      selectCity: string;
      pincode: string;
      status: string;
      note: string;
      cancel: string;
      create: string;
      update: string;
      saving: string;
    };
    validation: {
      societyCodeRequired: string;
      nameRequired: string;
      slugPattern: string;
      slugRequired: string;
      societyTypeRequired: string;
      contactPersonRequired: string;
      contactMobilePattern: string;
      contactMobileRequired: string;
      addressRequired: string;
      stateRequired: string;
      cityRequired: string;
    };
    deleteDialog: {
      title: string;
      prefix: string;
      suffix: string;
      deleting: string;
    };
    toasts: {
      created: string;
      updated: string;
      deleted: string;
      deleteFailed: string;
      adminCreated: string;
      adminUpdated: string;
      operationFailed: string;
    };
    viewDialog: {
      title: string;
      societyCode: string;
      slug: string;
      type: string;
      status: string;
      contactPerson: string;
      contactMobile: string;
      address: string;
      cityState: string;
      pincode: string;
      statusUpdatedAt: string;
      createdAt: string;
      updatedAt: string;
      adminDetails: string;
      adminName: string;
      adminEmail: string;
      adminMobile: string;
      noAdmin: string;
      close: string;
    };
    adminForm: {
      name: string;
      email: string;
      mobileNo: string;
      passwordRequired: string;
      passwordOptional: string;
      status: string;
      createAdmin: string;
      updateAdmin: string;
    };
    pagination: {
      rowsPerPage: string;
      page: string;
      of: string;
      previous: string;
      next: string;
    };
    filters: {
      title: string;
      all: string;
      state: string;
      city: string;
      adminPrefix: string;
      clear: string;
      apply: string;
    };
  }
> = {
  en: {
    title: "Societies Management",
    addSociety: "+ Add Society",
    no: "No.",
    code: "Code",
    name: "Name",
    type: "Type",
    cityState: "City / State",
    status: "Status",
    actions: "Actions",
    view: "View",
    addAdmin: "Add Admin",
    updateAdmin: "Update Resident Owner",
    edit: "Edit",
    delete: "Delete",
    types: {
      residential: "Residential",
      commercial: "Commercial",
      mixed: "Mixed",
      apartment: "Apartment",
      row_house_society: "Row House Society",
      cooperative_housing_society: "Co-operative Housing Society",
      residential_township: "Residential Township",
      other: "Other",
    },
    statuses: {
      active: "Active",
      inactive: "Inactive",
      suspended: "Suspended",
    },
    form: {
      addTitle: "Add Society",
      editTitle: "Edit Society",
      societyCode: "Society Code *",
      name: "Name *",
      slug: "Slug *",
      societyType: "Society Type",
      contactPerson: "Contact Person Name *",
      contactMobile: "Contact Mobile *",
      contactEmail: "Contact Email",
      address: "Address (this will shown on the website) *",
      state: "State *",
      city: "City *",
      country: "Country *",
      selectCountry: "Select Country",
      selectState: "Select State",
      selectCity: "Select City",
      pincode: "Pincode",
      status: "Status",
      note: "Note",
      cancel: "Cancel",
      create: "Create",
      update: "Update",
      saving: "Saving...",
    },
    validation: {
      societyCodeRequired: "Society code is required",
      nameRequired: "Name is required",
      slugPattern: "Slug can only contain lowercase letters, numbers, and hyphens",
      slugRequired: "Slug is required",
      societyTypeRequired: "Society type is required",
      contactPersonRequired: "Contact person name is required",
      contactMobilePattern: "Contact mobile must be 10 to 15 digits",
      contactMobileRequired: "Contact mobile is required",
      addressRequired: "Address is required",
      stateRequired: "State is required",
      cityRequired: "City is required",
    },
    deleteDialog: {
      title: "Delete Society",
      prefix: "Are you sure you want to delete ",
      suffix: "? This action cannot be undone.",
      deleting: "Deleting...",
    },
    toasts: {
      created: "Society created successfully",
      updated: "Society updated successfully",
      deleted: "Society deleted successfully",
      deleteFailed: "Failed to delete society",
      adminCreated: "Society admin created successfully",
      adminUpdated: "Society admin updated successfully",
      operationFailed: "Operation failed",
    },
    viewDialog: {
      title: "Society Details",
      societyCode: "Society Code",
      slug: "Slug",
      type: "Type",
      status: "Status",
      contactPerson: "Contact Person Name",
      contactMobile: "Contact Mobile",
      address: "Address (this will shown on the website)",
      cityState: "City / State",
      pincode: "Pincode",
      statusUpdatedAt: "Status Updated At",
      createdAt: "Created At",
      updatedAt: "Updated At",
      adminDetails: "Society Admin Details",
      adminName: "Name",
      adminEmail: "Email",
      adminMobile: "Mobile No",
      noAdmin: "No admin assigned to this society yet.",
      close: "Close",
    },
    adminForm: {
      name: "Name *",
      email: "Email",
      mobileNo: "Mobile No",
      passwordRequired: "Password *",
      passwordOptional: "Password (optional)",
      status: "Status",
      createAdmin: "Create Admin",
      updateAdmin: "Update Resident Owner",
    },
    pagination: {
      rowsPerPage: "Rows per page:",
      page: "Page",
      of: "of",
      previous: "Previous",
      next: "Next",
    },
    filters: {
      title: "Filters",
      all: "All",
      state: "State",
      city: "City",
      adminPrefix: "Admin",
      clear: "Clear",
      apply: "Apply Filters",
    },
  },
  hi: {
    title: "सोसायटी प्रबंधन",
    addSociety: "+ सोसायटी जोड़ें",
    no: "क्र.",
    code: "कोड",
    name: "नाम",
    type: "प्रकार",
    cityState: "शहर / राज्य",
    status: "स्थिति",
    actions: "कार्रवाई",
    view: "देखें",
    addAdmin: "निवासी मालिक जोड़ें",
    updateAdmin: "निवासी मालिक अपडेट करें",
    edit: "संपादित करें",
    delete: "हटाएं",
    types: {
      residential: "आवासीय",
      commercial: "वाणिज्यिक",
      mixed: "मिश्रित",
      apartment: "अपार्टमेंट",
      row_house_society: "रो हाउस सोसायटी",
      cooperative_housing_society: "को-ऑपरेटिव हाउसिंग सोसायटी",
      residential_township: "रेजिडेंशियल टाउनशिप",
      other: "अन्य",
    },
    statuses: {
      active: "सक्रिय",
      inactive: "निष्क्रिय",
      suspended: "निलंबित",
    },
    form: {
      addTitle: "सोसायटी जोड़ें",
      editTitle: "सोसायटी संपादित करें",
      societyCode: "सोसायटी कोड *",
      name: "नाम *",
      slug: "स्लग *",
      societyType: "सोसायटी प्रकार",
      contactPerson: "संपर्क व्यक्ति का नाम *",
      contactMobile: "संपर्क मोबाइल *",
      contactEmail: "संपर्क ईमेल",
      address: "पता (यह वेबसाइट पर दिखेगा) *",
      state: "राज्य *",
      city: "शहर *",
      country: "देश *",
      selectCountry: "देश चुनें",
      selectState: "राज्य चुनें",
      selectCity: "शहर चुनें",
      pincode: "पिनकोड",
      status: "स्थिति",
      note: "नोट",
      cancel: "रद्द करें",
      create: "बनाएं",
      update: "अपडेट करें",
      saving: "सहेजा जा रहा है...",
    },
    validation: {
      societyCodeRequired: "सोसायटी कोड आवश्यक है",
      nameRequired: "नाम आवश्यक है",
      slugPattern: "स्लग में केवल छोटे अक्षर, संख्याएं और हाइफ़न हो सकते हैं",
      slugRequired: "स्लग आवश्यक है",
      societyTypeRequired: "सोसायटी प्रकार आवश्यक है",
      contactPersonRequired: "संपर्क व्यक्ति का नाम आवश्यक है",
      contactMobilePattern: "संपर्क मोबाइल 10 से 15 अंकों का होना चाहिए",
      contactMobileRequired: "संपर्क मोबाइल आवश्यक है",
      addressRequired: "पता आवश्यक है",
      stateRequired: "राज्य आवश्यक है",
      cityRequired: "शहर आवश्यक है",
    },
    deleteDialog: {
      title: "सोसायटी हटाएं",
      prefix: "क्या आप वाकई ",
      suffix: " को हटाना चाहते हैं? यह कार्रवाई पूर्ववत नहीं की जा सकती।",
      deleting: "हटाया जा रहा है...",
    },
    toasts: {
      created: "सोसायटी सफलतापूर्वक बनाई गई",
      updated: "सोसायटी सफलतापूर्वक अपडेट की गई",
      deleted: "सोसायटी सफलतापूर्वक हटाई गई",
      deleteFailed: "सोसायटी हटाने में विफल",
      adminCreated: "सोसायटी एडमिन सफलतापूर्वक बनाया गया",
      adminUpdated: "सोसायटी एडमिन सफलतापूर्वक अपडेट किया गया",
      operationFailed: "ऑपरेशन विफल रहा",
    },
    viewDialog: {
      title: "सोसायटी विवरण",
      societyCode: "सोसायटी कोड",
      slug: "स्लग",
      type: "प्रकार",
      status: "स्थिति",
      contactPerson: "संपर्क व्यक्ति का नाम",
      contactMobile: "संपर्क मोबाइल",
      address: "पता (यह वेबसाइट पर दिखेगा)",
      cityState: "शहर / राज्य",
      pincode: "पिनकोड",
      statusUpdatedAt: "स्थिति अपडेट की गई",
      createdAt: "बनाया गया",
      updatedAt: "अपडेट किया गया",
      adminDetails: "सोसायटी एडमिन विवरण",
      adminName: "नाम",
      adminEmail: "ईमेल",
      adminMobile: "मोबाइल नंबर",
      noAdmin: "इस सोसायटी के लिए अभी तक कोई एडमिन नहीं है।",
      close: "बंद करें",
    },
    adminForm: {
      name: "नाम *",
      email: "ईमेल",
      mobileNo: "मोबाइल नंबर",
      passwordRequired: "पासवर्ड *",
      passwordOptional: "पासवर्ड (वैकल्पिक)",
      status: "स्थिति",
      createAdmin: "एडमिन बनाएं",
      updateAdmin: "एडमिन अपडेट करें",
    },
    pagination: {
      rowsPerPage: "प्रति पृष्ठ पंक्तियाँ:",
      page: "पृष्ठ",
      of: "का",
      previous: "पिछला",
      next: "अगला",
    },
    filters: {
      title: "फ़िल्टर",
      all: "सभी",
      state: "राज्य",
      city: "शहर",
      adminPrefix: "एडमिन",
      clear: "साफ़ करें",
      apply: "फ़िल्टर लागू करें",
    },
  },
  gu: {
    title: "સોસાયટી મેનેજમેન્ટ",
    addSociety: "+ સોસાયટી ઉમેરો",
    no: "ક્રમ",
    code: "કોડ",
    name: "નામ",
    type: "પ્રકાર",
    cityState: "શહેર / રાજ્ય",
    status: "સ્થિતિ",
    actions: "ક્રિયાઓ",
    view: "જુઓ",
    addAdmin: "રહેવાસી માલિક ઉમેરો",
    updateAdmin: "રહેવાસી માલિક અપડેટ કરો",
    edit: "ફેરફાર",
    delete: "કાઢી નાખો",
    types: {
      residential: "રહેણાંક",
      commercial: "વ્યાપારી",
      mixed: "મિશ્ર",
      apartment: "એપાર્ટમેન્ટ",
      row_house_society: "રો હાઉસ સોસાયટી",
      cooperative_housing_society: "કો-ઓપરેટિવ હાઉસિંગ સોસાયટી",
      residential_township: "રેસિડેન્શિયલ ટાઉનશિપ",
      other: "અન્ય",
    },
    statuses: {
      active: "સક્રિય",
      inactive: "નિષ્ક્રિય",
      suspended: "સસ્પેન્ડ",
    },
    form: {
      addTitle: "સોસાયટી ઉમેરો",
      editTitle: "સોસાયટી ફેરફાર",
      societyCode: "સોસાયટી કોડ *",
      name: "નામ *",
      slug: "સ્લગ *",
      societyType: "સોસાયટી પ્રકાર",
      contactPerson: "સંપર્ક વ્યક્તિનું નામ *",
      contactMobile: "સંપર્ક મોબાઇલ *",
      contactEmail: "સંપર્ક ઇમેઇલ",
      address: "સરનામું (આ વેબસાઇટ પર દેખાશે) *",
      state: "રાજ્ય *",
      city: "શહેર *",
      country: "દેશ *",
      selectCountry: "દેશ પસંદ કરો",
      selectState: "રાજ્ય પસંદ કરો",
      selectCity: "શહેર પસંદ કરો",
      pincode: "પિનકોડ",
      status: "સ્થિતિ",
      note: "નોંધ",
      cancel: "રદ કરો",
      create: "બનાવો",
      update: "અપડેટ કરો",
      saving: "સાચવી રહ્યું છે...",
    },
    validation: {
      societyCodeRequired: "સોસાયટી કોડ આવશ્યક છે",
      nameRequired: "નામ આવશ્યક છે",
      slugPattern: "સ્લગમાં ફક્ત નાના અક્ષરો, નંબરો અને હાઇફન હોઈ શકે છે",
      slugRequired: "સ્લગ આવશ્યક છે",
      societyTypeRequired: "સોસાયટી પ્રકાર આવશ્યક છે",
      contactPersonRequired: "સંપર્ક વ્યક્તિનું નામ આવશ્યક છે",
      contactMobilePattern: "સંપર્ક મોબાઇલ 10 થી 15 અંકોનો હોવો જોઈએ",
      contactMobileRequired: "સંપર્ક મોબાઇલ આવશ્યક છે",
      addressRequired: "સરનામું આવશ્યક છે",
      stateRequired: "રાજ્ય આવશ્યક છે",
      cityRequired: "શહેર આવશ્યક છે",
    },
    deleteDialog: {
      title: "સોસાયટી કાઢી નાખો",
      prefix: "શું તમે ખરેખર ",
      suffix: " ને કાઢી નાખવા માંગો છો? આ ક્રિયા પૂર્વવત કરી શકાશે નહીં.",
      deleting: "કાઢી નાખે છે...",
    },
    toasts: {
      created: "સોસાયટી સફળતાપૂર્વક બનાવવામાં આવી",
      updated: "સોસાયટી સફળતાપૂર્વક અપડેટ કરવામાં આવી",
      deleted: "સોસાયટી સફળતાપૂર્વક કાઢી નાખવામાં આવી",
      deleteFailed: "સોસાયટી કાઢી નાખવામાં નિષ્ફળ",
      adminCreated: "સોસાયટી એડમિન સફળતાપૂર્વક બનાવવામાં આવ્યો",
      adminUpdated: "સોસાયટી એડમિન સફળતાપૂર્વક અપડેટ કરવામાં આવ્યો",
      operationFailed: "ક્રિયા નિષ્ફળ ગઈ",
    },
    viewDialog: {
      title: "સોસાયટી વિગતો",
      societyCode: "સોસાયટી કોડ",
      slug: "સ્લગ",
      type: "પ્રકાર",
      status: "સ્થિતિ",
      contactPerson: "સંપર્ક વ્યક્તિનું નામ",
      contactMobile: "સંપર્ક મોબાઇલ",
      address: "સરનામું (આ વેબસાઇટ પર દેખાશે)",
      cityState: "શહેર / રાજ્ય",
      pincode: "પિનકોડ",
      statusUpdatedAt: "સ્થિતિ અપડેટ તારીખ",
      createdAt: "બનાવ્યા તારીખ",
      updatedAt: "અપડેટ તારીખ",
      adminDetails: "સોસાયટી એડમિન વિગતો",
      adminName: "નામ",
      adminEmail: "ઈમેલ",
      adminMobile: "મોબાઇલ નં.",
      noAdmin: "આ સોસાયટી માટે હજુ સુધી કોઈ એડમિન નથી.",
      close: "બંધ કરો",
    },
    adminForm: {
      name: "નામ *",
      email: "ઈમેલ",
      mobileNo: "મોબાઇલ નં.",
      passwordRequired: "પાસવર્ડ *",
      passwordOptional: "પાસવર્ડ (વૈકલ્પિક)",
      status: "સ્થિતિ",
      createAdmin: "એડમિન બનાવો",
      updateAdmin: "એડમિન અપડેટ કરો",
    },
    pagination: {
      rowsPerPage: "દરેક પેજ પર હરોળ:",
      page: "પેજ",
      of: "/",
      previous: "પાછલું",
      next: "આગળ",
    },
    filters: {
      title: "ફિલ્ટર",
      all: "બધા",
      state: "રાજ્ય",
      city: "શહેર",
      adminPrefix: "એડમિન",
      clear: "સાફ કરો",
      apply: "ફિલ્ટર લાગુ કરો",
    },
  },
};

const formatDate = (val?: string | null) =>
  val ? new Date(val).toLocaleString("en-GB") : "—";

const allCountries = Country.getAllCountries();
const indianStates = State.getStatesOfCountry("IN");

const getSocietyValidationSchema = (
  v: (typeof societyPageTranslations)["en"]["validation"]
) =>
  Yup.object({
    society_code: Yup.string().trim().required(v.societyCodeRequired),
    name: Yup.string().trim().required(v.nameRequired),
    slug: Yup.string()
      .trim()
      .matches(/^[a-z0-9-]+$/, v.slugPattern)
      .required(v.slugRequired),
    society_type: Yup.string()
      .oneOf([
        "residential",
        "commercial",
        "mixed",
        "apartment",
        "row_house_society",
        "cooperative_housing_society",
        "residential_township",
        "other",
      ])
      .required(v.societyTypeRequired),
    contact_person: Yup.string().trim().required(v.contactPersonRequired),
    contact_mobile: Yup.string()
      .trim()
      .matches(/^\d{10,15}$/, v.contactMobilePattern)
      .required(v.contactMobileRequired),
    address: Yup.string().trim().required(v.addressRequired),
    state: Yup.string().trim().required(v.stateRequired),
    city: Yup.string().trim().required(v.cityRequired),
  pincode: Yup.string().trim().nullable(),
  status: Yup.string()
    .oneOf(["active", "inactive", "suspended"])
    .required("Status is required"),
});

const emptyFilters: SocietyFilters = {
  society_code: "",
  name: "",
  slug: "",
  society_type: "",
  status: "",
  contact_person: "",
  contact_mobile: "",
  city: "",
  state: "",
  pincode: "",
  status_updated_at: "",
  created_at: "",
  updated_at: "",
  admin_name: "",
  admin_email: "",
  admin_mobile: "",
  admin_status: "",
  admin_status_updated_at: "",
  admin_created_at: "",
  admin_updated_at: "",
};

const emptyForm: SocietyPayload = {
  society_code: "",
  name: "",
  slug: "",
  society_type: "residential",
  contact_person: "",
  contact_email: "",
  contact_mobile: "",
  address: "",
  city: "",
  state: "",
  country: "India",
  pincode: "",
  status: "active",
  note: "",
};

export default function AdminSocietiesPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const t = societyPageTranslations[lang] || societyPageTranslations.en;

  useEffect(() => {
    document.title = `${t.title} | Society360`;
  }, [t.title]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adminModalSociety, setAdminModalSociety] = useState<Society | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<Society | null>(null);
  const [viewTarget, setViewTarget] = useState<Society | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [filterOpen, setFilterOpen] = useState(false);
  const [filterDraft, setFilterDraft] = useState<SocietyFilters>(emptyFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<SocietyFilters>(emptyFilters);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = Number(params.get("page"));
    const l = Number(params.get("limit"));
    if (p > 0) setPage(p);
    if ([5, 10, 20, 50].includes(l)) setLimit(l);

    const urlFilters: SocietyFilters = { ...emptyFilters };
    for (const key of Object.keys(emptyFilters) as (keyof SocietyFilters)[]) {
      const val = params.get(key);
      if (val) urlFilters[key] = val;
    }
    setFilterDraft(urlFilters);
    setAppliedFilters(urlFilters);
  }, []);

  const syncUrl = (
    nextPage: number,
    nextLimit: number,
    nextFilters: SocietyFilters
  ) => {
    const params = new URLSearchParams();
    params.set("page", String(nextPage));
    params.set("limit", String(nextLimit));
    for (const [key, val] of Object.entries(nextFilters)) {
      if (val && String(val).trim()) {
        params.set(key, String(val).trim());
      }
    }
    router.replace(`/admin/societies?${params.toString()}`, {
      scroll: false,
    });
  };

  const updatePageParams = (nextPage: number, nextLimit: number) => {
    setPage(nextPage);
    setLimit(nextLimit);
    syncUrl(nextPage, nextLimit, appliedFilters);
  };

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters(filterDraft);
    syncUrl(1, limit, filterDraft);
  };

  const handleClearFilters = () => {
    setPage(1);
    setFilterDraft(emptyFilters);
    setAppliedFilters(emptyFilters);
    syncUrl(1, limit, emptyFilters);
  };

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    status: "active" as "active" | "inactive" | "suspended",
  });

  const { data: profileData } = useGetProfileQuery();
  const perms = profileData?.user?.permissions || [];
  const canView = perms.includes("societies.view");
  const canCreate = perms.includes("societies.create");
  const canUpdate = perms.includes("societies.update");
  const canDelete = perms.includes("societies.delete");
  const canCreateAdmin = perms.includes("societies.create_admin");
  const canUpdateAdmin = perms.includes("societies.update_admin");

  const {
    data: societiesData,
    isLoading: societiesLoading,
    refetch,
  } = useGetSocietiesQuery({ page, limit, ...appliedFilters }, { skip: !canView });

  const [createSociety, { isLoading: isCreating }] = useCreateSocietyMutation();
  const [updateSociety, { isLoading: isUpdating }] = useUpdateSocietyMutation();
  const [deleteSociety, { isLoading: isDeleting }] = useDeleteSocietyMutation();
  const [createSocietyAdmin, { isLoading: isCreatingAdmin }] =
    useCreateSocietyAdminMutation();
  const [updateSocietyAdmin, { isLoading: isUpdatingAdmin }] =
    useUpdateSocietyAdminMutation();

  const formik = useFormik<SocietyPayload>({
    initialValues: emptyForm,
    validationSchema: getSocietyValidationSchema(t.validation),
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (editingId) {
          await updateSociety({ id: editingId, data: values }).unwrap();
          toast.success(t.toasts.updated);
        } else {
          await createSociety(values).unwrap();
          toast.success(t.toasts.created);
        }
        setModalOpen(false);
        refetch();
      } catch (err) {
        const msg =
          err && typeof err === "object" && "data" in err
            ? (err as { data?: { message?: string } }).data?.message ||
              t.toasts.operationFailed
            : t.toasts.operationFailed;
        toast.error(msg);
      }
    },
  });


  const openCreateModal = () => {
    setEditingId(null);
    formik.resetForm({ values: emptyForm });
    setModalOpen(true);
  };

  const openEditModal = (society: Society) => {
    setEditingId(society.id);
    formik.resetForm({
      values: {
        society_code: society.society_code,
        name: society.name,
        slug: society.slug,
        society_type: society.society_type,
        contact_person: society.contact_person || "",
        contact_email: society.contact_email || "",
        contact_mobile: society.contact_mobile || "",
        address: society.address,
        city: society.city,
        state: society.state,
        country: society.country,
        pincode: society.pincode || "",
        status: society.status,
        note: society.note || "",
      },
    });
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteSociety(deleteTarget.id).unwrap();
      toast.success(t.toasts.deleted);
      setDeleteTarget(null);
      refetch();
    } catch {
      toast.error(t.toasts.deleteFailed);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminModalSociety) return;
    try {
      if (adminModalSociety.admin_id) {
        await updateSocietyAdmin({
          id: adminModalSociety.admin_id,
          name: adminForm.name,
          email: adminForm.email || undefined,
          mobile: adminForm.mobile || undefined,
          password: adminForm.password || undefined,
          status: adminForm.status,
        }).unwrap();
        toast.success(t.toasts.adminUpdated);
      } else {
        await createSocietyAdmin({
          society_id: adminModalSociety.id,
          name: adminForm.name,
          email: adminForm.email || undefined,
          mobile: adminForm.mobile || undefined,
          password: adminForm.password,
          status: adminForm.status,
        }).unwrap();
        toast.success(t.toasts.adminCreated);
      }
      setAdminModalSociety(null);
      refetch();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message ||
            t.toasts.operationFailed
          : t.toasts.operationFailed;
      toast.error(msg);
    }
  };

  const societies = societiesData?.societies || [];
  const pagination = societiesData?.pagination || {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  return (
    <>
        <main className="flex-1 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-emerald-100 px-2 text-xs font-bold text-emerald-800">
                {pagination.total}
              </span>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                {t.title}
              </h1>
            </div>
            {canCreate && (
              <button
                type="button"
                onClick={openCreateModal}
                className="cursor-pointer rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
              >
                {t.addSociety}
              </button>
            )}
          </div>

          {/* Collapsible Filter Drawer */}
          <div className="mt-3 rounded-md border border-slate-200 bg-white shadow-xs">
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                {t.filters.title}
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <svg
                aria-hidden="true"
                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                  filterOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {filterOpen && (
              <form
                onSubmit={handleApplyFilters}
                className="max-h-[60vh] overflow-y-auto border-t border-slate-200 p-4 md:max-h-none md:overflow-visible"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.code}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.society_code || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          society_code: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.name}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.name || ""}
                      onChange={(e) =>
                        setFilterDraft({ ...filterDraft, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.viewDialog.slug}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.slug || ""}
                      onChange={(e) =>
                        setFilterDraft({ ...filterDraft, slug: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.type}
                    </label>
                    <SearchableSelect
                      searchable={false}
                      value={filterDraft.society_type || ""}
                      placeholder={t.filters.all}
                      options={[
                        { label: t.filters.all, value: "" },
                        { label: t.types.residential, value: "residential" },
                        { label: t.types.commercial, value: "commercial" },
                        { label: t.types.mixed, value: "mixed" },
                        { label: t.types.apartment, value: "apartment" },
                        {
                          label: t.types.row_house_society,
                          value: "row_house_society",
                        },
                        {
                          label: t.types.cooperative_housing_society,
                          value: "cooperative_housing_society",
                        },
                        {
                          label: t.types.residential_township,
                          value: "residential_township",
                        },
                        { label: t.types.other, value: "other" },
                      ]}
                      onChange={(val) =>
                        setFilterDraft({ ...filterDraft, society_type: val })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.form.country.replace(" *", "")}
                    </label>
                    <SearchableSelect
                      value={filterDraft.country || ""}
                      placeholder={t.filters.all}
                      options={[
                        { label: t.filters.all, value: "" },
                        ...allCountries.map((c) => ({
                          label: c.name,
                          value: c.name,
                        })),
                      ]}
                      onChange={(val) =>
                        setFilterDraft({
                          ...filterDraft,
                          country: val,
                          state: "",
                          city: "",
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.status}
                    </label>
                    <SearchableSelect
                      searchable={false}
                      value={filterDraft.status || ""}
                      placeholder={t.filters.all}
                      options={[
                        { label: t.filters.all, value: "" },
                        { label: t.statuses.active, value: "active" },
                        { label: t.statuses.inactive, value: "inactive" },
                        { label: t.statuses.suspended, value: "suspended" },
                      ]}
                      onChange={(val) =>
                        setFilterDraft({ ...filterDraft, status: val })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.viewDialog.contactPerson}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.contact_person || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          contact_person: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.viewDialog.contactMobile}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.contact_mobile || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          contact_mobile: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.state}
                    </label>
                    <SearchableSelect
                      value={filterDraft.state || ""}
                      placeholder={t.form.selectState}
                      options={(() => {
                        const matchedCountry = allCountries.find(
                          (c) => c.name === (filterDraft.country || "India")
                        );
                        const states = matchedCountry
                          ? State.getStatesOfCountry(matchedCountry.isoCode)
                          : [];
                        return [
                          { label: t.filters.all, value: "" },
                          ...states.map((st) => ({
                            label: st.name,
                            value: st.name,
                          })),
                        ];
                      })()}
                      onChange={(val) =>
                        setFilterDraft({ ...filterDraft, state: val, city: "" })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.city}
                    </label>
                    <SearchableSelect
                      disabled={!filterDraft.state}
                      value={filterDraft.city || ""}
                      placeholder={t.form.selectCity}
                      options={(() => {
                        const matchedCountry = allCountries.find(
                          (c) => c.name === (filterDraft.country || "India")
                        );
                        const states = matchedCountry
                          ? State.getStatesOfCountry(matchedCountry.isoCode)
                          : [];
                        const matchedState = states.find(
                          (s) => s.name === filterDraft.state
                        );
                        const cities =
                          matchedCountry && matchedState
                            ? City.getCitiesOfState(
                                matchedCountry.isoCode,
                                matchedState.isoCode
                              )
                            : [];
                        return [
                          { label: t.filters.all, value: "" },
                          ...cities.map((c) => ({
                            label: c.name,
                            value: c.name,
                          })),
                        ];
                      })()}
                      onChange={(val) =>
                        setFilterDraft({ ...filterDraft, city: val })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.viewDialog.pincode}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.pincode || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          pincode: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.viewDialog.statusUpdatedAt}
                    </label>
                    <input
                      type="date"
                      value={filterDraft.status_updated_at || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          status_updated_at: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.viewDialog.createdAt}
                    </label>
                    <input
                      type="date"
                      value={filterDraft.created_at || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          created_at: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.viewDialog.updatedAt}
                    </label>
                    <input
                      type="date"
                      value={filterDraft.updated_at || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          updated_at: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.adminPrefix} {t.viewDialog.adminName}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.admin_name || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          admin_name: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.adminPrefix} {t.viewDialog.adminEmail}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.admin_email || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          admin_email: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.adminPrefix} {t.viewDialog.adminMobile}
                    </label>
                    <input
                      type="text"
                      value={filterDraft.admin_mobile || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          admin_mobile: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.adminPrefix} {t.status}
                    </label>
                    <SearchableSelect
                      searchable={false}
                      value={filterDraft.admin_status || ""}
                      placeholder={t.filters.all}
                      options={[
                        { label: t.filters.all, value: "" },
                        { label: t.statuses.active, value: "active" },
                        { label: t.statuses.inactive, value: "inactive" },
                        { label: t.statuses.suspended, value: "suspended" },
                      ]}
                      onChange={(val) =>
                        setFilterDraft({ ...filterDraft, admin_status: val })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.adminPrefix} {t.viewDialog.statusUpdatedAt}
                    </label>
                    <input
                      type="date"
                      value={filterDraft.admin_status_updated_at || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          admin_status_updated_at: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.adminPrefix} {t.viewDialog.createdAt}
                    </label>
                    <input
                      type="date"
                      value={filterDraft.admin_created_at || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          admin_created_at: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.filters.adminPrefix} {t.viewDialog.updatedAt}
                    </label>
                    <input
                      type="date"
                      value={filterDraft.admin_updated_at || ""}
                      onChange={(e) =>
                        setFilterDraft({
                          ...filterDraft,
                          admin_updated_at: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.filters.clear}
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    {t.filters.apply}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="mt-3 overflow-hidden rounded-md border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">{t.no}</th>
                    <th className="px-4 py-3">{t.code}</th>
                    <th className="px-4 py-3">{t.name}</th>
                    <th className="px-4 py-3">{t.type}</th>
                    <th className="px-4 py-3">{t.cityState}</th>
                    <th className="px-4 py-3">{t.status}</th>
                    <th className="px-4 py-3 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {societiesLoading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        Loading societies...
                      </td>
                    </tr>
                  ) : societies.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No societies found. Click &quot;+ Add Society&quot; to
                        create one.
                      </td>
                    </tr>
                  ) : (
                    societies.map((s, index) => (
                      <tr key={s.id} className="transition-colors hover:bg-slate-100">
                        <td className="px-4 py-3 text-xs font-semibold text-slate-500">
                          {(pagination.page - 1) * pagination.limit + index + 1}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                          {s.society_code}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {s.name}
                          </p>
                          <p className="text-xs text-slate-500">/{s.slug}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {t.types[s.society_type] || s.society_type}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {s.city}, {s.state}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${s.status === "active"
                              ? "bg-emerald-50 text-emerald-700"
                              : s.status === "inactive"
                                ? "bg-slate-100 text-slate-600"
                                : "bg-rose-50 text-rose-700"
                              }`}
                          >
                            {t.statuses[s.status] || s.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            {canView && (
                              <button
                                type="button"
                                onClick={() => setViewTarget(s)}
                                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-sky-200 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                              >
                                <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                {t.view}
                              </button>
                            )}
                            {((!s.admin_id && canCreateAdmin) ||
                              (s.admin_id && canUpdateAdmin)) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setAdminModalSociety(s);
                                  setAdminForm({
                                    name: s.admin_name || "",
                                    email: s.admin_email || "",
                                    mobile: s.admin_mobile || "",
                                    password: "",
                                    status: s.admin_status || "active",
                                  });
                                }}
                                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                              >
                                <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {s.admin_id ? t.updateAdmin : t.addAdmin}
                              </button>
                            )}
                            {canUpdate && (
                              <button
                                type="button"
                                onClick={() => openEditModal(s)}
                                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                {t.edit}
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(s)}
                                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                              >
                                <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                {t.delete}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span>{t.pagination.rowsPerPage}</span>
                <div className="w-20">
                  <SearchableSelect
                    openUpwards
                    searchable={false}
                    value={String(limit)}
                    options={[5, 10, 20, 50].map((size) => ({
                      label: String(size),
                      value: String(size),
                    }))}
                    onChange={(val) => updatePageParams(1, Number(val))}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span>
                  {t.pagination.page} {pagination.page} {t.pagination.of}{" "}
                  {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    updatePageParams(Math.max(1, pagination.page - 1), limit)
                  }
                  className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t.pagination.previous}
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    updatePageParams(
                      Math.min(pagination.totalPages, pagination.page + 1),
                      limit
                    )
                  }
                  className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t.pagination.next}
                </button>
              </div>
            </div>
          </div>
        </main>

      <AnimatedModal open={modalOpen} maxWidthClass="max-w-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? t.form.editTitle : t.form.addTitle}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer text-sm font-bold text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={formik.handleSubmit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.societyCode}
                </label>
                <input
                  type="text"
                  name="society_code"
                  value={formik.values.society_code || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="SOC-001"
                  className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none ${
                    formik.touched.society_code && formik.errors.society_code
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-slate-300 focus:border-emerald-500"
                  }`}
                />
                {formik.touched.society_code && formik.errors.society_code && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.society_code}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.name}
                </label>
                <input
                  type="text"
                  name="name"
                  value={formik.values.name || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Kumkum Residency"
                  className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none ${
                    formik.touched.name && formik.errors.name
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-slate-300 focus:border-emerald-500"
                  }`}
                />
                {formik.touched.name && formik.errors.name && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.slug}
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formik.values.slug || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="kumkum"
                  className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none ${
                    formik.touched.slug && formik.errors.slug
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-slate-300 focus:border-emerald-500"
                  }`}
                />
                {formik.touched.slug && formik.errors.slug && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.slug}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.societyType}
                </label>
                <SearchableSelect
                  searchable={false}
                  value={formik.values.society_type || "residential"}
                  options={[
                    { label: t.types.residential, value: "residential" },
                    { label: t.types.commercial, value: "commercial" },
                    { label: t.types.mixed, value: "mixed" },
                    { label: t.types.apartment, value: "apartment" },
                    { label: t.types.row_house_society, value: "row_house_society" },
                    {
                      label: t.types.cooperative_housing_society,
                      value: "cooperative_housing_society",
                    },
                    {
                      label: t.types.residential_township,
                      value: "residential_township",
                    },
                    { label: t.types.other, value: "other" },
                  ]}
                  onChange={(val) =>
                    formik.setFieldValue("society_type", val)
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.contactPerson}
                </label>
                <input
                  type="text"
                  name="contact_person"
                  value={formik.values.contact_person || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none ${
                    formik.touched.contact_person && formik.errors.contact_person
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-slate-300 focus:border-emerald-500"
                  }`}
                />
                {formik.touched.contact_person && formik.errors.contact_person && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.contact_person}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.contactMobile}
                </label>
                <input
                  type="text"
                  name="contact_mobile"
                  value={formik.values.contact_mobile || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none ${
                    formik.touched.contact_mobile && formik.errors.contact_mobile
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-slate-300 focus:border-emerald-500"
                  }`}
                />
                {formik.touched.contact_mobile && formik.errors.contact_mobile && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.contact_mobile}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.contactEmail}
                </label>
                <input
                  type="email"
                  name="contact_email"
                  value={formik.values.contact_email || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none ${
                    formik.touched.contact_email && formik.errors.contact_email
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-slate-300 focus:border-emerald-500"
                  }`}
                />
                {formik.touched.contact_email && formik.errors.contact_email && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.contact_email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.address}
                </label>
                <input
                  type="text"
                  name="address"
                  value={formik.values.address || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none ${
                    formik.touched.address && formik.errors.address
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-slate-300 focus:border-emerald-500"
                  }`}
                />
                {formik.touched.address && formik.errors.address && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.address}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.country}
                </label>
                <SearchableSelect
                  value={formik.values.country || "India"}
                  placeholder={t.form.selectCountry}
                  options={allCountries.map((c) => ({
                    label: c.name,
                    value: c.name,
                  }))}
                  onChange={(nextCountryName) => {
                    formik.setFieldValue("country", nextCountryName);
                    formik.setFieldValue("state", "");
                    formik.setFieldValue("city", "");
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.state}
                </label>
                <SearchableSelect
                  disabled={!formik.values.country}
                  value={formik.values.state || ""}
                  placeholder={t.form.selectState}
                  options={(() => {
                    const matchedCountry = allCountries.find(
                      (c) => c.name === (formik.values.country || "India")
                    );
                    const states = matchedCountry
                      ? State.getStatesOfCountry(matchedCountry.isoCode)
                      : [];
                    return states.map((st) => ({
                      label: st.name,
                      value: st.name,
                    }));
                  })()}
                  onChange={(nextStateName) => {
                    const matchedCountry = allCountries.find(
                      (c) => c.name === (formik.values.country || "India")
                    );
                    const states = matchedCountry
                      ? State.getStatesOfCountry(matchedCountry.isoCode)
                      : [];
                    const matchedState = states.find(
                      (s) => s.name === nextStateName
                    );
                    const cities =
                      matchedCountry && matchedState
                        ? City.getCitiesOfState(
                            matchedCountry.isoCode,
                            matchedState.isoCode
                          )
                        : [];
                    formik.setFieldValue("state", nextStateName);
                    formik.setFieldValue("city", cities[0]?.name || "");
                  }}
                />
                {formik.touched.state && formik.errors.state && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.state}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.city}
                </label>
                <SearchableSelect
                  disabled={!formik.values.state}
                  value={formik.values.city || ""}
                  placeholder={t.form.selectCity}
                  options={(() => {
                    const matchedCountry = allCountries.find(
                      (c) => c.name === (formik.values.country || "India")
                    );
                    const states = matchedCountry
                      ? State.getStatesOfCountry(matchedCountry.isoCode)
                      : [];
                    const matchedState = states.find(
                      (s) => s.name === formik.values.state
                    );
                    const cities =
                      matchedCountry && matchedState
                        ? City.getCitiesOfState(
                            matchedCountry.isoCode,
                            matchedState.isoCode
                          )
                        : [];
                    return cities.map((c) => ({
                      label: c.name,
                      value: c.name,
                    }));
                  })()}
                  onChange={(val) => formik.setFieldValue("city", val)}
                />
                {formik.touched.city && formik.errors.city && (
                  <p className="mt-1 text-xs text-rose-600">{formik.errors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.pincode}
                </label>
                <input
                  type="text"
                  name="pincode"
                  value={formik.values.pincode || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.status}
                </label>
                <SearchableSelect
                  searchable={false}
                  value={formik.values.status || "active"}
                  options={[
                    { label: t.statuses.active, value: "active" },
                    { label: t.statuses.inactive, value: "inactive" },
                    { label: t.statuses.suspended, value: "suspended" },
                  ]}
                  onChange={(val) => formik.setFieldValue("status", val)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.note}
                </label>
                <textarea
                  name="note"
                  rows={4}
                  value={formik.values.note || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.form.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {editingId ? (
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  ) : (
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                  )}
                  {isCreating || isUpdating
                    ? t.form.saving
                    : editingId
                      ? t.form.update
                      : t.form.create}
                </button>
              </div>
            </form>
      </AnimatedModal>

      <AnimatedModal open={!!adminModalSociety} maxWidthClass="max-w-md">
        {adminModalSociety && (
          <>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {adminModalSociety.admin_id ? t.updateAdmin : t.addAdmin} &mdash;{" "}
                {adminModalSociety.name}
              </h2>
              <button
                type="button"
                onClick={() => setAdminModalSociety(null)}
                className="cursor-pointer text-sm font-bold text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdminSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.form.name}
                </label>
                <input
                  type="text"
                  required
                  value={adminForm.name}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, name: e.target.value })
                  }
                  placeholder="Enter admin name"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.adminForm.email}
                </label>
                <input
                  type="email"
                  value={adminForm.email}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, email: e.target.value })
                  }
                  placeholder="admin@example.com"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.adminForm.mobileNo}
                </label>
                <input
                  type="text"
                  value={adminForm.mobile}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, mobile: e.target.value })
                  }
                  placeholder="9876543210"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {adminModalSociety.admin_id
                    ? t.adminForm.passwordOptional
                    : t.adminForm.passwordRequired}
                </label>
                <div className="relative mt-1">
                  <input
                    type={showAdminPassword ? "text" : "password"}
                    required={!adminModalSociety.admin_id}
                    value={adminForm.password}
                    onChange={(e) =>
                      setAdminForm({ ...adminForm, password: e.target.value })
                    }
                    placeholder={
                      adminModalSociety.admin_id
                        ? "Leave blank to keep current password"
                        : "Enter password"
                    }
                    className="w-full rounded-md border border-slate-300 py-2 pr-10 pl-3 text-sm outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword((prev) => !prev)}
                    aria-label={
                      showAdminPassword ? "Hide password" : "Show password"
                    }
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-slate-400 hover:text-slate-600"
                  >
                    {showAdminPassword ? (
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
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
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
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.adminForm.status}
                </label>
                <SearchableSelect
                  searchable={false}
                  value={adminForm.status}
                  options={[
                    { label: t.statuses.active, value: "active" },
                    { label: t.statuses.inactive, value: "inactive" },
                    { label: t.statuses.suspended, value: "suspended" },
                  ]}
                  onChange={(val) =>
                    setAdminForm({
                      ...adminForm,
                      status: val as "active" | "inactive" | "suspended",
                    })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdminModalSociety(null)}
                  className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.form.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isCreatingAdmin || isUpdatingAdmin}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {adminModalSociety.admin_id ? (
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  ) : (
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                  )}
                  {isCreatingAdmin || isUpdatingAdmin
                    ? t.form.saving
                    : adminModalSociety.admin_id
                      ? t.adminForm.updateAdmin
                      : t.adminForm.createAdmin}
                </button>
              </div>
            </form>
          </>
        )}
      </AnimatedModal>

      <AnimatedModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-sm"
      >
        {deleteTarget && (
          <>
            <h2 className="text-lg font-bold text-slate-900">
              {t.deleteDialog.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t.deleteDialog.prefix}
              <span className="font-semibold text-slate-900">
                {deleteTarget.name}
              </span>
              {t.deleteDialog.suffix}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.form.cancel}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="cursor-pointer rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {isDeleting ? t.deleteDialog.deleting : t.delete}
              </button>
            </div>
          </>
        )}
      </AnimatedModal>

      <AnimatedModal
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        maxWidthClass="max-w-2xl max-h-[85vh] overflow-y-auto"
      >
        {viewTarget && (
          <>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {t.viewDialog.title}
              </h2>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="cursor-pointer text-sm font-bold text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.societyCode}
                </p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900">
                  {viewTarget.society_code}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.slug}
                </p>
                <p className="mt-0.5 text-slate-900">/{viewTarget.slug}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.type}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {t.types[viewTarget.society_type] || viewTarget.society_type}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.status}
                </p>
                <span
                  className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    viewTarget.status === "active"
                      ? "bg-emerald-100 text-emerald-700"
                      : viewTarget.status === "inactive"
                        ? "bg-slate-200 text-slate-700"
                        : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {t.statuses[viewTarget.status] || viewTarget.status}
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.contactPerson}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {viewTarget.contact_person || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.contactMobile}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {viewTarget.contact_mobile || "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.address}
                </p>
                <p className="mt-0.5 text-slate-900">{viewTarget.address}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.form.country.replace(" *", "")}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {viewTarget.country || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.form.state.replace(" *", "")}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {viewTarget.state || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.form.city.replace(" *", "")}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {viewTarget.city || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.pincode}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {viewTarget.pincode || "—"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">
                  {t.form.note}
                </p>
                <p className="mt-0.5 whitespace-pre-line text-slate-900">
                  {viewTarget.note || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.statusUpdatedAt}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {formatDate(viewTarget.status_updated_at)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.createdAt}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {formatDate(viewTarget.created_at)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t.viewDialog.updatedAt}
                </p>
                <p className="mt-0.5 text-slate-900">
                  {formatDate(viewTarget.updated_at)}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <h3 className="text-sm font-bold text-slate-900">
                {t.viewDialog.adminDetails}
              </h3>
              {viewTarget.admin_id ? (
                <div className="mt-3 grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.viewDialog.adminName}
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-900">
                      {viewTarget.admin_name || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.viewDialog.adminEmail}
                    </p>
                    <p className="mt-0.5 text-slate-900">
                      {viewTarget.admin_email || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.viewDialog.adminMobile}
                    </p>
                    <p className="mt-0.5 text-slate-900">
                      {viewTarget.admin_mobile || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.viewDialog.status}
                    </p>
                    <p className="mt-0.5 text-slate-900">
                      {viewTarget.admin_status
                        ? t.statuses[viewTarget.admin_status] ||
                          viewTarget.admin_status
                        : "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.viewDialog.statusUpdatedAt}
                    </p>
                    <p className="mt-0.5 text-slate-900">
                      {formatDate(viewTarget.admin_status_updated_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.viewDialog.createdAt}
                    </p>
                    <p className="mt-0.5 text-slate-900">
                      {formatDate(viewTarget.admin_created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.viewDialog.updatedAt}
                    </p>
                    <p className="mt-0.5 text-slate-900">
                      {formatDate(viewTarget.admin_updated_at)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  {t.viewDialog.noAdmin}
                </p>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.viewDialog.close}
              </button>
            </div>
          </>
        )}
      </AnimatedModal>
    </>
  );
}
