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
  society_id: number;
  society_name?: string | null;
  society_code?: string | null;
  name: string;
  mobile: string;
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
  resident_type?: string;
  property_type?: string;
  property_number?: string;
  structure_id?: string | number;
  status?: string;
  occupancy_status?: string;
  ownership_type?: string;
  tenancy_status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ResidentPayload {
  society_id?: number;
  existing_resident_id?: number | null;
  name: string;
  mobile: string;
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
      providesTags: (_res, _err, id) => [{ type: "Residents", id }],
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
      { id: number; status: ResidentStatus }
    >({
      query: ({ id, status }) => ({
        url: `/residents/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Residents"],
    }),
  }),
});

export const {
  useGetResidentsQuery,
  useGetResidentByIdQuery,
  useGetPropertyResidentsOptionsQuery,
  useCreateResidentMutation,
  useUpdateResidentMutation,
  useUpdateResidentStatusMutation,
} = residentApi;
