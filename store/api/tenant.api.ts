import { api } from "./baseApi";

export interface TenantRecord {
  id: number;
  property_id: number;
  floor_id?: number | null;
  floor_name?: string | null;
  floor_number?: number | null;
  floor_status?: "active" | "inactive" | null;
  occupancy_scope?: "whole_property" | "floor";
  resident_id: number;
  tenant_type: "primary" | "additional";
  monthly_rent?: number | string | null;
  security_deposit?: number | string | null;
  agreement_start_date?: string | null;
  agreement_end_date?: string | null;
  move_in_date?: string | null;
  move_out_date?: string | null;
  agreement_file?: string | null;
  tenancy_status: "active" | "expired" | "terminated" | "completed" | "inactive";
  notes?: string | null;
  created_at: string;
  updated_at: string;
  property_number?: string | null;
  property_type?: string | null;
  society_id?: number;
  structure_id?: number | null;
  structure_name?: string | null;
  society_name?: string | null;
  tenant_name?: string;
  tenant_mobile?: string;
  tenant_email?: string | null;
  resident_code?: string | null;
}

export interface TenantFilters {
  society_id?: string | number;
  structure_id?: string | number;
  property_id?: string | number;
  floor_id?: string | number;
  occupancy_scope?: string;
  tenancy_status?: string;
  tenant_type?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const tenantApi = api.injectEndpoints({
  endpoints: (build) => ({
    getTenants: build.query<
      {
        data: TenantRecord[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      },
      TenantFilters | void
    >({
      query: (params) => ({
        url: "/tenants",
        params: params || {},
      }),
      providesTags: ["Tenants"],
    }),
    getTenantById: build.query<
      { data: TenantRecord; history: TenantRecord[] },
      number | string
    >({
      query: (id) => `/tenants/${id}`,
      providesTags: ["Tenants"],
    }),
    createTenant: build.mutation<
      { message: string; data?: TenantRecord },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/tenants",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Tenants", "Residents", "ActivityHistory"],
    }),
    updateTenant: build.mutation<
      { message: string },
      { id: number; body: Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/tenants/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Tenants", "Residents", "ActivityHistory"],
    }),
    tenantAction: build.mutation<
      { message: string },
      { id: number; action: "renew" | "terminate" | "complete"; [key: string]: unknown }
    >({
      query: ({ id, ...body }) => ({
        url: `/tenants/${id}/action`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Tenants", "Residents", "ActivityHistory"],
    }),
    changeTenantStatus: build.mutation<
      { message: string },
      { id: number; tenancy_status: string }
    >({
      query: ({ id, tenancy_status }) => ({
        url: `/tenants/${id}/status`,
        method: "PATCH",
        body: { tenancy_status },
      }),
      invalidatesTags: ["Tenants", "Residents", "ActivityHistory"],
    }),
  }),
});

export const {
  useGetTenantsQuery,
  useGetTenantByIdQuery,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useTenantActionMutation,
  useChangeTenantStatusMutation,
} = tenantApi;
