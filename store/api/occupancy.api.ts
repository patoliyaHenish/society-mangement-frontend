import { api } from "./baseApi";

export type OccupantType =
  | "owner"
  | "tenant"
  | "owner_family"
  | "tenant_family"
  | "other";

export interface OccupancyRecord {
  id: number;
  society_id: number;
  property_id: number;
  floor_id?: number | null;
  occupancy_scope?: "whole_property" | "floor";
  resident_id: number;
  primary_resident_id?: number | null;
  occupant_type: OccupantType;
  start_date: string;
  end_date?: string | null;
  relationship_to_primary_occupant?: string | null;
  remarks?: string | null;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
  property_number?: string | null;
  property_type?: string | null;
  structure_name?: string | null;
  society_name?: string | null;
  society_code?: string | null;
  floor_name?: string | null;
  floor_number?: number | null;
  resident_name?: string;
  resident_mobile?: string;
  resident_email?: string | null;
  resident_code?: string | null;
  primary_resident_name?: string | null;
}

export interface OccupancySummary {
  total: number;
  active: number;
  inactive: number;
  owners: number;
  tenants: number;
}

export interface OccupancyHistoryItem {
  id: number;
  occupancy_id: number;
  action: string;
  previous_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  reason?: string | null;
  remarks?: string | null;
  performed_by?: number | null;
  performed_by_name?: string | null;
  created_at: string;
}

export interface EligibleResidentOption {
  id: number;
  resident_code?: string | null;
  name: string;
  mobile: string;
  floor_id?: number | null;
}

export interface OccupancyFilters {
  search?: string;
  mobile?: string;
  property_id?: string | number;
  floor_id?: string | number;
  occupancy_scope?: string;
  occupant_type?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
}

export const occupancyApi = api.injectEndpoints({
  endpoints: (build) => ({
    getOccupancies: build.query<
      {
        success: boolean;
        data: OccupancyRecord[];
        summary: OccupancySummary;
        pagination: { total: number; page: number; limit: number; totalPages: number };
      },
      OccupancyFilters | void
    >({
      query: (params) => ({
        url: "/occupancies",
        params: params || {},
      }),
      providesTags: ["Occupancies"],
    }),
    getOccupancyById: build.query<
      { success: boolean; data: OccupancyRecord; history: OccupancyHistoryItem[] },
      number | string
    >({
      query: (id) => `/occupancies/${id}`,
      providesTags: ["Occupancies"],
    }),
    getEligibleOwners: build.query<
      { success: boolean; data: EligibleResidentOption[] },
      { property_id: number | string; floor_id?: number | string | null }
    >({
      query: ({ property_id, floor_id }) => {
        const sp = new URLSearchParams({ property_id: String(property_id) });
        if (floor_id) sp.set("floor_id", String(floor_id));
        return `/occupancies/eligible/owners?${sp.toString()}`;
      },
      providesTags: ["Occupancies", "Ownerships"],
    }),
    getEligibleTenants: build.query<
      { success: boolean; data: EligibleResidentOption[] },
      { property_id: number | string; floor_id?: number | string | null }
    >({
      query: ({ property_id, floor_id }) => {
        const sp = new URLSearchParams({ property_id: String(property_id) });
        if (floor_id) sp.set("floor_id", String(floor_id));
        return `/occupancies/eligible/tenants?${sp.toString()}`;
      },
      providesTags: ["Occupancies", "Tenants"],
    }),
    createOccupancy: build.mutation<
      { success: boolean; message: string; data?: OccupancyRecord },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/occupancies",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Occupancies"],
    }),
    updateOccupancy: build.mutation<
      { success: boolean; message: string },
      { id: number; body: Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/occupancies/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Occupancies"],
    }),
    moveOutOccupant: build.mutation<
      { success: boolean; message: string },
      { id: number; end_date: string; reason?: string; remarks?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/occupancies/${id}/move-out`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Occupancies"],
    }),
    changeOccupancyStatus: build.mutation<
      { success: boolean; message: string },
      { id: number; status: "active" | "inactive"; remarks?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/occupancies/${id}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Occupancies"],
    }),
  }),
});

export const {
  useGetOccupanciesQuery,
  useGetOccupancyByIdQuery,
  useGetEligibleOwnersQuery,
  useGetEligibleTenantsQuery,
  useCreateOccupancyMutation,
  useUpdateOccupancyMutation,
  useMoveOutOccupantMutation,
  useChangeOccupancyStatusMutation,
} = occupancyApi;
