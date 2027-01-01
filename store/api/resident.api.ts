import { api } from "./baseApi";

export type ResidentStatus = "active" | "inactive";
export type ResidentType =
  | "primary_owner"
  | "co_owner"
  | "tenant"
  | "family_member";

export interface Resident {
  row_key?: string;
  id: number;
  resident_code?: string | null;
  society_id: number;
  society_name?: string | null;
  society_code?: string | null;
  first_name?: string;
  last_name?: string | null;
  name: string;
  mobile: string;
  wp_number?: string | null;
  email?: string | null;
  profile_image?: string | null;
  residential_address?: string | null;
  move_in_date?: string | null;
  notes?: string | null;
  user_id?: number | null;
  status: ResidentStatus;
  property_id?: number | null;
  property_number?: string | null;
  property_type?: string | null;
  structure_id?: number | null;
  occupancy_status?: string | null;
  resident_type?: ResidentType | null;
  ownership_type?: "primary" | "co_owner" | null;
  ownership_percentage?: number | string | null;
  relationship?: string | null;
  tenancy_status?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ResidentFilters {
  society_id?: string | number;
  society_name?: string;
  society_code?: string;
  resident_type?: string;
  property_type?: string;
  property_number?: string;
  structure_id?: string | number;
  status?: string;
  occupancy_status?: string;
  ownership_type?: string;
  tenancy_status?: string;
  archived?: boolean | string;
  search?: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  email?: string;
  mobile?: string;
  wp_number?: string;
  created_at?: string;
  updated_at?: string;
  status_updated_at?: string;
  created_by?: string;
  updated_by?: string;
  status_reason?: string;
  notes?: string;
  deleted_at?: string;
  deleted_by?: string;
  show_deleted?: string;
  move_in_date?: string;
  page?: number;
  limit?: number;
}

export interface ResidentPayload {
  society_id?: number;
  existing_resident_id?: number | null;
  first_name?: string;
  last_name?: string | null;
  name: string;
  mobile: string;
  wp_number?: string | null;
  email?: string | null;
  profile_image?: string | null;
  residential_address?: string | null;
  move_in_date?: string | null;
  notes?: string | null;
  status?: ResidentStatus;
  property_id?: number | null;
  resident_type?: ResidentType | null;
  ownership_percentage?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  monthly_rent?: number | null;
  agreement_file?: string | null;
  relationship?: string | null;
  related_to_resident_id?: number | null;
}

export const residentApi = api.injectEndpoints({
  endpoints: (build) => ({
    getResidentOptions: build.query<
      {
        success: boolean;
        data: Array<{
          id: number;
          society_id: number;
          resident_code?: string | null;
          first_name: string;
          last_name?: string | null;
          name: string;
          mobile: string;
          status: ResidentStatus;
        }>;
      },
      { society_id?: number | string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.society_id) sp.set("society_id", String(params.society_id));
        const qs = sp.toString();
        return `/residents/options${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Residents"],
    }),
    getResidents: build.query<
      {
        success: boolean;
        data: Resident[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      },
      ResidentFilters | void
    >({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          Object.entries(filters).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== "") {
              params.append(k, String(v));
            }
          });
        }
        const qs = params.toString();
        return `/residents${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Residents"],
    }),
    getResidentById: build.query<{ success: boolean; data: Resident }, number>({
      query: (id) => `/residents/${id}`,
      providesTags: (_res, _err, id) => ["Residents", { type: "Residents", id }],
    }),
    getResidentRelationships: build.query<
      {
        success: boolean;
        data: {
          owners: Record<string, unknown>[];
          tenants: Record<string, unknown>[];
          familyMembers: Record<string, unknown>[];
        };
      },
      number
    >({
      query: (id) => `/residents/${id}/relationships`,
      providesTags: (_res, _err, id) => ["Residents", { type: "Residents", id }],
    }),
    getResidentActivity: build.query<
      { success: boolean; data: Record<string, unknown>[] },
      number
    >({
      query: (id) => `/residents/${id}/activity`,
      providesTags: (_res, _err, id) => ["Residents", { type: "Residents", id }],
    }),
    getPropertyResidentsOptions: build.query<
      { success: boolean; data: { id: number; name: string; mobile: string }[] },
      number
    >({
      query: (propertyId) => `/residents/property/${propertyId}/options`,
    }),
    createResident: build.mutation<
      { success: boolean; message: string; data: Resident },
      ResidentPayload
    >({
      query: (body) => ({
        url: "/residents",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    updateResident: build.mutation<
      { success: boolean; message: string; data: Resident },
      { id: number; body: Partial<ResidentPayload> }
    >({
      query: ({ id, body }) => ({
        url: `/residents/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    updateResidentStatus: build.mutation<
      { success: boolean; message: string; data: Resident },
      {
        id: number;
        status: ResidentStatus;
        status_reason?: string | null;
        effective_date?: string | null;
        status_notes?: string | null;
      }
    >({
      query: ({ id, status, status_reason, effective_date, status_notes }) => ({
        url: `/residents/${id}/status`,
        method: "PATCH",
        body: { status, status_reason, effective_date, status_notes },
      }),
      invalidatesTags: ["Residents"],
    }),
    transferPropertyOwnership: build.mutation<
      { success: boolean; message: string },
      {
        society_id?: number;
        property_id: number;
        new_primary_owner_id: number;
        co_owners?: { resident_id: number; ownership_percentage: number }[];
        transfer_date: string;
      }
    >({
      query: (body) => ({
        url: "/residents/owners/transfer",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    tenantAction: build.mutation<
      { success: boolean; message: string },
      {
        id: number;
        action: "renew" | "terminate" | "complete";
        new_start_date?: string | null;
        new_end_date?: string | null;
        monthly_rent?: number | null;
        security_deposit?: number | null;
        agreement_file?: string | null;
        move_out_date?: string | null;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/residents/tenants/${id}/action`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    deleteResident: build.mutation<
      { success: boolean; message: string },
      number | { id: number; permanent?: boolean }
    >({
      query: (arg) => {
        const id = typeof arg === "number" ? arg : arg.id;
        const permanent = typeof arg === "number" ? false : Boolean(arg.permanent);
        return {
          url: `/residents/${id}${permanent ? "?permanent=true" : ""}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["Residents"],
    }),
    archiveResident: build.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/residents/${id}/archive`,
        method: "PATCH",
      }),
      invalidatesTags: ["Residents"],
    }),
    restoreResident: build.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/residents/${id}/restore`,
        method: "PATCH",
      }),
      invalidatesTags: ["Residents"],
    }),
    importResidents: build.mutation<
      {
        success: boolean;
        message: string;
        data: { importedCount: number; errors: { row: number; message: string }[] };
      },
      { society_id?: number; rows: Record<string, unknown>[] }
    >({
      query: (body) => ({
        url: "/residents/import",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    searchResidents: build.query<
      { success: boolean; data: Resident[] },
      { q: string; society_id?: number }
    >({
      query: ({ q, society_id }) => {
        const params = new URLSearchParams({ q });
        if (society_id) params.append("society_id", String(society_id));
        return `/residents/search?${params.toString()}`;
      },
    }),
    checkDuplicateResident: build.query<
      {
        success: boolean;
        data: {
          id: number;
          resident_code?: string | null;
          name: string;
          mobile: string;
  wp_number?: string | null;
          email?: string | null;
          status: ResidentStatus;
        }[];
      },
      { mobile?: string; email?: string; exclude_id?: number }
    >({
      query: ({ mobile, email, exclude_id }) => {
        const params = new URLSearchParams();
        if (mobile) params.append("mobile", mobile);
        if (email) params.append("email", email);
        if (exclude_id) params.append("exclude_id", String(exclude_id));
        return `/residents/check-duplicate?${params.toString()}`;
      },
    }),
    assignPropertyOwner: build.mutation<
      { success: boolean; message: string },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/residents/owners",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    updatePropertyOwnership: build.mutation<
      { success: boolean; message: string },
      { id: number; body: Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/residents/ownerships/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    endPropertyOwnership: build.mutation<
      { success: boolean; message: string },
      { id: number; end_date?: string; notes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/residents/ownerships/${id}/end`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    assignPropertyTenant: build.mutation<
      { success: boolean; message: string },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/residents/tenants",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    updatePropertyTenant: build.mutation<
      { success: boolean; message: string },
      { id: number; body: Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/residents/tenancies/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    changeTenancyStatus: build.mutation<
      { success: boolean; message: string },
      { id: number; status: string; end_date?: string; notes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/residents/tenancies/${id}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    addPropertyFamilyMember: build.mutation<
      { success: boolean; message: string },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/residents/family-members",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    updatePropertyFamilyMember: build.mutation<
      { success: boolean; message: string },
      { id: number; body: Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/residents/family-members/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
    changeFamilyMemberStatus: build.mutation<
      { success: boolean; message: string },
      { id: number; status: string; end_date?: string; notes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/residents/family-members/${id}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Residents"],
    }),
  }),
});

export const {
  useGetResidentsQuery,
  useGetResidentOptionsQuery,
  useGetResidentByIdQuery,
  useGetResidentRelationshipsQuery,
  useGetResidentActivityQuery,
  useGetPropertyResidentsOptionsQuery,
  useCreateResidentMutation,
  useUpdateResidentMutation,
  useUpdateResidentStatusMutation,
  useTransferPropertyOwnershipMutation,
  useTenantActionMutation,
  useRestoreResidentMutation,
  useDeleteResidentMutation,
  useArchiveResidentMutation,
  useImportResidentsMutation,
  useSearchResidentsQuery,
  useLazySearchResidentsQuery,
  useLazyCheckDuplicateResidentQuery,
  useAssignPropertyOwnerMutation,
  useUpdatePropertyOwnershipMutation,
  useEndPropertyOwnershipMutation,
  useAssignPropertyTenantMutation,
  useUpdatePropertyTenantMutation,
  useChangeTenancyStatusMutation,
  useAddPropertyFamilyMemberMutation,
  useUpdatePropertyFamilyMemberMutation,
  useChangeFamilyMemberStatusMutation,
} = residentApi;
