import { api } from "./baseApi";

export interface FamilyMemberRecord {
  id: number;
  property_id: number;
  resident_id: number;
  related_to_resident_id?: number | null;
  relationship: string;
  custom_relationship?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: "active" | "inactive";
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
  related_to_name?: string | null;
  related_to_mobile?: string | null;
}

export interface FamilyMemberFilters {
  society_id?: string | number;
  structure_id?: string | number;
  property_id?: string | number;
  relationship?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const familyMemberApi = api.injectEndpoints({
  endpoints: (build) => ({
    getFamilyMembers: build.query<
      {
        data: FamilyMemberRecord[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      },
      FamilyMemberFilters | void
    >({
      query: (params) => ({
        url: "/family-members",
        params: params || {},
      }),
      providesTags: ["FamilyMembers"],
    }),
    getFamilyMemberById: build.query<{ data: FamilyMemberRecord }, number | string>({
      query: (id) => `/family-members/${id}`,
      providesTags: ["FamilyMembers"],
    }),
    createFamilyMember: build.mutation<
      { message: string; data?: FamilyMemberRecord },
      Record<string, unknown>
    >({
      query: (body) => ({
        url: "/family-members",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FamilyMembers", "Residents", "ActivityHistory"],
    }),
    updateFamilyMember: build.mutation<
      { message: string },
      { id: number; body: Record<string, unknown> }
    >({
      query: ({ id, body }) => ({
        url: `/family-members/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["FamilyMembers", "Residents", "ActivityHistory"],
    }),
    changeFamilyMemberStatus: build.mutation<
      { message: string },
      { id: number; status: "active" | "inactive" }
    >({
      query: ({ id, status }) => ({
        url: `/family-members/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["FamilyMembers", "Residents", "ActivityHistory"],
    }),
  }),
});

export const {
  useGetFamilyMembersQuery,
  useGetFamilyMemberByIdQuery,
  useCreateFamilyMemberMutation,
  useUpdateFamilyMemberMutation,
  useChangeFamilyMemberStatusMutation,
} = familyMemberApi;
