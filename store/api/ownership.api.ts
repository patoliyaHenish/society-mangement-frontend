import { api } from "./baseApi";

export interface OwnershipRecord {
  id: number;
  property_id: number;
  resident_id: number;
  ownership_type: "primary" | "co_owner";
  ownership_percentage?: number | string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: "active" | "inactive" | "transferred" | "ended";
  notes?: string | null;
  created_at: string;
  updated_at: string;
  property_number?: string | null;
  property_type?: string | null;
  society_id?: number;
  structure_id?: number | null;
  structure_name?: string | null;
  society_name?: string | null;
  resident_name?: string;
  resident_mobile?: string;
  resident_email?: string | null;
  resident_code?: string | null;
}

export interface OwnershipFilters {
  society_id?: string | number;
  structure_id?: string | number;
  property_id?: string | number;
  ownership_type?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const ownershipApi = api.injectEndpoints({
  endpoints: (build) => ({
    getOwnerships: build.query<
      {
        data: OwnershipRecord[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      },
      OwnershipFilters | void
    >({
      query: (params) => ({
        url: "/ownerships",
        params: params || {},
      }),
      providesTags: ["Ownerships"],
    }),
    getOwnershipById: build.query<
      { data: OwnershipRecord; history: OwnershipRecord[] },
      number | string
    >({
      query: (id) => `/ownerships/${id}`,
      providesTags: ["Ownerships"],
    }),
    createOwnership: build.mutation<
      { message: string; data?: OwnershipRecord },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/ownerships",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Ownerships", "Residents", "ActivityHistory"],
    }),
    updateOwnership: build.mutation<
      { message: string },
      { id: number; body: Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/ownerships/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Ownerships", "Residents", "ActivityHistory"],
    }),
    endOwnership: build.mutation<
      { message: string },
      { id: number; end_date?: string; notes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/ownerships/${id}/end`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Ownerships", "Residents", "ActivityHistory"],
    }),
    transferOwnership: build.mutation<
      { message: string },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/ownerships/transfer",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Ownerships", "Residents", "ActivityHistory"],
    }),
    deleteOwnership: build.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `/ownerships/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Ownerships", "Residents", "ActivityHistory"],
    }),
  }),
});

export const {
  useGetOwnershipsQuery,
  useGetOwnershipByIdQuery,
  useCreateOwnershipMutation,
  useUpdateOwnershipMutation,
  useEndOwnershipMutation,
  useTransferOwnershipMutation,
  useDeleteOwnershipMutation,
} = ownershipApi;
