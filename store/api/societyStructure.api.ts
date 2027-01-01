import { api } from "./baseApi";

export type StructureType = "colony" | "street" | "block" | "wing" | "floor";
export type StructureStatus = "active" | "inactive";

export interface SocietyStructure {
  id: number;
  society_id: number;
  society_name?: string | null;
  society_code?: string | null;
  parent_id: number | null;
  parent_name?: string | null;
  name: string;
  structure_type: StructureType;
  display_order: number;
  status: StructureStatus;
  created_at: string;
  updated_at: string;
  children?: SocietyStructure[];
  parent?: Pick<
    SocietyStructure,
    "id" | "society_id" | "parent_id" | "name" | "structure_type" | "display_order" | "status"
  > | null;
}

export interface SocietyStructureFilters {
  society_id?: string | number;
  society_code?: string;
  search?: string;
  structure_type?: string;
  status?: string;
  parent_id?: string | number;
  display_order?: string | number;
  created_at?: string;
  updated_at?: string;
  status_updated_at?: string;
  status_updated_by?: string;
  created_by?: string;
  updated_by?: string;
  deleted_at?: string;
  deleted_by?: string;
  show_deleted?: string;
  flat?: boolean;
  page?: number;
  limit?: number;
}

export interface SocietyOption {
  id: number;
  name: string;
  society_code: string;
}

export interface StructureOption {
  id: number;
  society_id: number;
  parent_id?: number | null;
  name: string;
  hierarchy_label?: string;
  structure_type: StructureType;
  status: StructureStatus;
}

export interface SocietyStructurePayload {
  society_id?: number;
  name: string;
  structure_type: StructureType;
  parent_id?: number | null;
  display_order?: number;
  status?: StructureStatus;
}

export const societyStructureApi = api.injectEndpoints({
  endpoints: (build) => ({
    getSocietyOptions: build.query<
      { success: boolean; data: SocietyOption[] },
      void
    >({
      query: () => "/society-structures/societies",
      providesTags: ["SocietyStructures" as never],
    }),

    getStructureOptions: build.query<
      { success: boolean; data: StructureOption[] },
      { society_id?: string | number; status?: string; search?: string } | void
    >({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters?.society_id !== undefined && filters.society_id !== "") {
          params.set("society_id", String(filters.society_id));
        }
        if (filters?.status) params.set("status", filters.status);
        if (filters?.search) params.set("search", filters.search);
        const qs = params.toString();
        return `/society-structures/options${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["SocietyStructures" as never],
    }),

    getSocietyStructures: build.query<
      {
        success: boolean;
        data: SocietyStructure[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      },
      SocietyStructureFilters | void
    >({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters?.society_id !== undefined && filters.society_id !== "") {
          params.set("society_id", String(filters.society_id));
        }
        if (filters?.society_code) {
          params.set("society_code", filters.society_code);
        }
        if (filters?.search) params.set("search", filters.search);
        if (filters?.structure_type) params.set("structure_type", filters.structure_type);
        if (filters?.status) params.set("status", filters.status);
        if (filters?.parent_id !== undefined && filters.parent_id !== "") {
          params.set("parent_id", String(filters.parent_id));
        }
        if (filters?.display_order !== undefined && filters.display_order !== "") {
          params.set("display_order", String(filters.display_order));
        }
        if (filters?.created_at) params.set("created_at", filters.created_at);
        if (filters?.updated_at) params.set("updated_at", filters.updated_at);
        if (filters?.status_updated_at) params.set("status_updated_at", filters.status_updated_at);
        if (filters?.status_updated_by) params.set("status_updated_by", filters.status_updated_by);
        if (filters?.created_by) params.set("created_by", filters.created_by);
        if (filters?.updated_by) params.set("updated_by", filters.updated_by);
        if (filters?.deleted_at) params.set("deleted_at", filters.deleted_at);
        if (filters?.deleted_by) params.set("deleted_by", filters.deleted_by);
        if (filters?.show_deleted) params.set("show_deleted", filters.show_deleted);
        if (filters?.flat !== undefined) params.set("flat", String(filters.flat));
        if (filters?.page) params.set("page", String(filters.page));
        if (filters?.limit) params.set("limit", String(filters.limit));
        const qs = params.toString();
        return `/society-structures${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["SocietyStructures" as never],
    }),

    getSocietyStructureById: build.query<
      { success: boolean; data: SocietyStructure },
      number
    >({
      query: (id) => `/society-structures/${id}`,
      providesTags: ["SocietyStructures" as never],
    }),

    createSocietyStructure: build.mutation<
      { success: boolean; message: string; data: SocietyStructure },
      SocietyStructurePayload
    >({
      query: (body) => ({
        url: "/society-structures",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SocietyStructures" as never],
    }),

    updateSocietyStructure: build.mutation<
      { success: boolean; message: string; data: SocietyStructure },
      { id: number; body: Partial<SocietyStructurePayload> }
    >({
      query: ({ id, body }) => ({
        url: `/society-structures/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["SocietyStructures" as never],
    }),

    updateSocietyStructureStatus: build.mutation<
      { success: boolean; message: string; data: SocietyStructure },
      { id: number; status: StructureStatus }
    >({
      query: ({ id, status }) => ({
        url: `/society-structures/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["SocietyStructures" as never],
    }),

    reorderSocietyStructures: build.mutation<
      { success: boolean; message: string },
      { structures: Array<{ id: number; display_order: number }> }
    >({
      query: (body) => ({
        url: "/society-structures/reorder",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["SocietyStructures" as never],
    }),

    restoreSocietyStructure: build.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/society-structures/${id}/restore`,
        method: "PATCH",
      }),
      invalidatesTags: ["SocietyStructures" as never],
    }),
    deleteSocietyStructure: build.mutation<
      { success: boolean; message: string },
      number | { id: number; permanent?: boolean }
    >({
      query: (arg) => {
        const id = typeof arg === "number" ? arg : arg.id;
        const permanent = typeof arg === "number" ? false : Boolean(arg.permanent);
        return {
          url: `/society-structures/${id}${permanent ? "?permanent=true" : ""}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["SocietyStructures" as never],
    }),
  }),
});

export const {
  useGetSocietyOptionsQuery,
  useGetStructureOptionsQuery,
  useGetSocietyStructuresQuery,
  useGetSocietyStructureByIdQuery,
  useCreateSocietyStructureMutation,
  useUpdateSocietyStructureMutation,
  useUpdateSocietyStructureStatusMutation,
  useReorderSocietyStructuresMutation,
  useRestoreSocietyStructureMutation,
  useDeleteSocietyStructureMutation,
} = societyStructureApi;
