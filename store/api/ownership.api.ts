import { api } from "./baseApi";

export interface OwnershipStatusHistoryItem {
  id: number;
  ownership_id: number;
  previous_status: string | null;
  new_status: string;
  effective_date: string;
  reason: string;
  notes?: string | null;
  changed_by?: number | null;
  changed_by_name?: string | null;
  created_at: string;
}

export interface OwnershipRecord {
  id: number;
  property_id: number;
  floor_id?: number | null;
  floor_name?: string | null;
  floor_number?: number | null;
  floor_status?: "active" | "inactive" | null;
  ownership_scope?: "whole_property" | "floor";
  resident_id: number;
  ownership_type: "primary" | "co_owner";
  ownership_percentage?: number | string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: "active" | "inactive" | "ended";
  document_number?: string | null;
  registration_date?: string | null;
  document_url?: string | null;
  document_name?: string | null;
  document_size?: number | null;
  document_uploaded_by?: number | null;
  document_uploaded_by_name?: string | null;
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
  is_currently_residing?: boolean | number;
  residing_updated_at?: string | null;
}

export interface OwnershipFilters {
  society_id?: string | number;
  structure_id?: string | number;
  property_id?: string | number;
  floor_id?: string | number;
  ownership_scope?: string;
  ownership_type?: string;
  is_currently_residing?: string;
  residing_updated_at?: string;
  ownership_percentage?: string | number;
  status?: string;
  start_date?: string;
  end_date?: string;
  document_number?: string;
  registration_date?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
  search?: string;
  owner_name?: string;
  resident_code?: string;
  mobile?: string;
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
      {
        data: OwnershipRecord;
        history: OwnershipRecord[];
        statusHistory?: OwnershipStatusHistoryItem[];
      },
      number | string
    >({
      query: (id) => `/ownerships/${id}`,
      providesTags: ["Ownerships"],
    }),
    getPropertyOwnershipHistory: build.query<
      {
        success: boolean;
        data: OwnershipRecord[];
        summary: {
          activeTotalPercentage: number;
          remainingPercentage: number;
        };
      },
      number | string
    >({
      query: (propertyId) => `/ownerships/property/${propertyId}/history`,
      providesTags: ["Ownerships"],
    }),
    getOwnershipStatusHistory: build.query<
      { success: boolean; data: OwnershipStatusHistoryItem[] },
      number | string
    >({
      query: (id) => `/ownerships/${id}/status-history`,
      providesTags: ["Ownerships"],
    }),
    createOwnership: build.mutation<
      { message: string; warning?: string | null; data?: OwnershipRecord },
      FormData | Record<string, unknown>
    >({
      query: (body) => ({
        url: "/ownerships",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Ownerships", "Residents", "ActivityHistory"],
    }),
    updateOwnership: build.mutation<
      { message: string; warning?: string | null; data?: OwnershipRecord },
      { id: number; body: FormData | Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/ownerships/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Ownerships", "Residents", "ActivityHistory"],
    }),
    changeOwnershipStatus: build.mutation<
      { success: boolean; message: string },
      {
        id: number;
        status: "active" | "ended";
        effective_date: string;
        reason: string;
        notes?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/ownerships/${id}/status`,
        method: "PATCH",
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
  useGetPropertyOwnershipHistoryQuery,
  useGetOwnershipStatusHistoryQuery,
  useCreateOwnershipMutation,
  useUpdateOwnershipMutation,
  useChangeOwnershipStatusMutation,
  useEndOwnershipMutation,
  useTransferOwnershipMutation,
  useDeleteOwnershipMutation,
} = ownershipApi;
