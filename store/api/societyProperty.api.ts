import { api } from "./baseApi";

export type PropertyType =
  | "flat"
  | "row_house"
  | "bungalow"
  | "shop"
  | "office"
  | "land"
  | "other";
export type AreaUnit = "sq_ft" | "sq_m";
export type OccupancyStatus = "occupied" | "vacant";
export type PropertyStatus = "active" | "on_hold" | "inactive";

export interface StructureHierarchyItem {
  id: number;
  parent_id: number | null;
  name: string;
  structure_type: string;
  status: string;
}

export interface PropertyFloor {
  id: number;
  society_id: number;
  property_id: number;
  floor_name: string;
  floor_number?: number | null;
  display_order: number;
  status?: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
  status_updated_at?: string;
  status_updated_by?: string;
  created_by?: string;
  updated_by?: string;
  occupancy_updated_at?: string;
  occupancy_updated_by?: string;
  notes?: string;
  deleted_at?: string;
  deleted_by?: string;
  show_deleted?: string;
}

export interface PropertyFloorInput {
  id?: number;
  floor_name: string;
  floor_number?: number | null;
  display_order?: number;
  status?: "active" | "inactive";
}

export interface SocietyProperty {
  id: number;
  society_id: number;
  society_name?: string | null;
  society_code?: string | null;
  structure_id: number | null;
  structure_name?: string | null;
  structure_type?: string | null;
  structure_hierarchy?: StructureHierarchyItem[];
  floors?: PropertyFloor[];
  property_number: string;
  property_type: PropertyType;
  bhk_type?: string | null;
  area?: string | number | null;
  area_unit: AreaUnit;
  occupancy_status: OccupancyStatus;
  property_status: PropertyStatus;
  hold_reason?: string | null;
  hold_at?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SocietyPropertyFilters {
  society_id?: string | number;
  society_code?: string;
  property_number?: string;
  property_type?: string;
  bhk_type?: string;
  floor_name?: string;
  area?: string | number;
  area_unit?: string;
  structure_id?: string | number;
  occupancy_status?: string;
  property_status?: string;
  created_at?: string;
  updated_at?: string;
  status_updated_at?: string;
  status_updated_by?: string;
  created_by?: string;
  updated_by?: string;
  occupancy_updated_at?: string;
  occupancy_updated_by?: string;
  notes?: string;
  deleted_at?: string;
  deleted_by?: string;
  show_deleted?: string;
  sort_by?: string;
  sort_order?: "ASC" | "DESC";
  page?: number;
  limit?: number;
}

export interface SocietyPropertyPayload {
  society_id?: number;
  structure_id?: number | null;
  property_number: string;
  property_type: PropertyType;
  bhk_type?: string | null;
  area?: string | number | null;
  area_unit: AreaUnit;
  occupancy_status?: OccupancyStatus;
  property_status?: PropertyStatus;
  hold_reason?: string | null;
  notes?: string | null;
  floors?: PropertyFloorInput[];
}

export const societyPropertyApi = api.injectEndpoints({
  endpoints: (build) => ({
    getSocietyPropertyOptions: build.query<
      {
        success: boolean;
        data: Array<{
          id: number;
          society_id: number;
          structure_id?: number | null;
          structure_name?: string | null;
          property_number: string;
          property_type: PropertyType;
          bhk_type?: string | null;
          property_status: PropertyStatus;
        }>;
      },
      { society_id?: number | string; structure_id?: number | string; search?: string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.society_id) sp.set("society_id", String(params.society_id));
        if (params?.structure_id) sp.set("structure_id", String(params.structure_id));
        if (params?.search) sp.set("search", params.search);
        const qs = sp.toString();
        return `/society-properties/options${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["SocietyProperties" as never],
    }),
    getSocietyProperties: build.query<
      {
        success: boolean;
        data: SocietyProperty[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      },
      SocietyPropertyFilters | void
    >({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters?.society_id !== undefined && filters.society_id !== "") {
          params.set("society_id", String(filters.society_id));
        }
        if (filters?.society_code) params.set("society_code", filters.society_code);
        if (filters?.property_number) {
          params.set("property_number", filters.property_number);
        }
        if (filters?.property_type) {
          params.set("property_type", filters.property_type);
        }
        if (filters?.bhk_type) {
          params.set("bhk_type", filters.bhk_type);
        }
        if (filters?.floor_name) {
          params.set("floor_name", filters.floor_name);
        }
        if (filters?.area !== undefined && filters.area !== "") {
          params.set("area", String(filters.area));
        }
        if (filters?.area_unit) {
          params.set("area_unit", filters.area_unit);
        }
        if (filters?.structure_id !== undefined && filters.structure_id !== "") {
          params.set("structure_id", String(filters.structure_id));
        }
        if (filters?.occupancy_status) {
          params.set("occupancy_status", filters.occupancy_status);
        }
        if (filters?.property_status) {
          params.set("property_status", filters.property_status);
        }
        if (filters?.created_at) params.set("created_at", filters.created_at);
        if (filters?.updated_at) params.set("updated_at", filters.updated_at);
        if (filters?.status_updated_at) params.set("status_updated_at", filters.status_updated_at);
        if (filters?.status_updated_by) params.set("status_updated_by", filters.status_updated_by);
        if (filters?.created_by) params.set("created_by", filters.created_by);
        if (filters?.updated_by) params.set("updated_by", filters.updated_by);
        if (filters?.occupancy_updated_at) params.set("occupancy_updated_at", filters.occupancy_updated_at);
        if (filters?.occupancy_updated_by) params.set("occupancy_updated_by", filters.occupancy_updated_by);
        if (filters?.notes) params.set("notes", filters.notes);
        if (filters?.deleted_at) params.set("deleted_at", filters.deleted_at);
        if (filters?.deleted_by) params.set("deleted_by", filters.deleted_by);
        if (filters?.show_deleted) params.set("show_deleted", filters.show_deleted);
        if (filters?.sort_by) params.set("sort_by", filters.sort_by);
        if (filters?.sort_order) params.set("sort_order", filters.sort_order);
        if (filters?.page) params.set("page", String(filters.page));
        if (filters?.limit) params.set("limit", String(filters.limit));
        const qs = params.toString();
        return `/society-properties${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["SocietyProperties" as never],
    }),

    getSocietyPropertyById: build.query<
      { success: boolean; data: SocietyProperty },
      number
    >({
      query: (id) => `/society-properties/${id}`,
      providesTags: ["SocietyProperties" as never],
    }),

    getPropertyFloors: build.query<
      { success: boolean; data: PropertyFloor[] },
      { propertyId: number | string; active_only?: boolean }
    >({
      query: ({ propertyId, active_only }) =>
        `/society-properties/${propertyId}/floors${active_only ? "?active_only=true" : ""}`,
      providesTags: ["SocietyProperties" as never],
    }),

    createSocietyProperty: build.mutation<
      { success: boolean; message: string; data: SocietyProperty },
      SocietyPropertyPayload
    >({
      query: (body) => ({
        url: "/society-properties",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SocietyProperties" as never],
    }),

    updateSocietyProperty: build.mutation<
      { success: boolean; message: string; data: SocietyProperty },
      { id: number; body: Partial<SocietyPropertyPayload> }
    >({
      query: ({ id, body }) => ({
        url: `/society-properties/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["SocietyProperties" as never],
    }),

    updateSocietyPropertyStatus: build.mutation<
      { success: boolean; message: string; data: SocietyProperty },
      { id: number; property_status: PropertyStatus; hold_reason?: string | null }
    >({
      query: ({ id, property_status, hold_reason }) => ({
        url: `/society-properties/${id}/status`,
        method: "PATCH",
        body: { property_status, hold_reason },
      }),
      invalidatesTags: ["SocietyProperties" as never],
    }),

    updateSocietyPropertyOccupancy: build.mutation<
      { success: boolean; message: string; data: SocietyProperty },
      { id: number; occupancy_status: OccupancyStatus }
    >({
      query: ({ id, occupancy_status }) => ({
        url: `/society-properties/${id}/occupancy`,
        method: "PATCH",
        body: { occupancy_status },
      }),
      invalidatesTags: ["SocietyProperties" as never],
    }),

    restoreSocietyProperty: build.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/society-properties/${id}/restore`,
        method: "PATCH",
      }),
      invalidatesTags: ["SocietyProperties" as never],
    }),
    deleteSocietyProperty: build.mutation<
      { success: boolean; message: string },
      number | { id: number; permanent?: boolean }
    >({
      query: (arg) => {
        const id = typeof arg === "number" ? arg : arg.id;
        const permanent = typeof arg === "number" ? false : Boolean(arg.permanent);
        return {
          url: `/society-properties/${id}${permanent ? "?permanent=true" : ""}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["SocietyProperties" as never],
    }),
  }),
});

export const {
  useGetSocietyPropertiesQuery,
  useGetSocietyPropertyOptionsQuery,
  useGetSocietyPropertyByIdQuery,
  useGetPropertyFloorsQuery,
  useCreateSocietyPropertyMutation,
  useUpdateSocietyPropertyMutation,
  useUpdateSocietyPropertyStatusMutation,
  useUpdateSocietyPropertyOccupancyMutation,
  useRestoreSocietyPropertyMutation,
  useDeleteSocietyPropertyMutation,
} = societyPropertyApi;
