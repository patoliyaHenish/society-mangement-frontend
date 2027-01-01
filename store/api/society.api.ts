import { api } from "./baseApi";

export interface Society {
  id: number;
  society_code: string;
  name: string;
  slug: string;
  society_type:
    | "residential"
    | "commercial"
    | "mixed"
    | "apartment"
    | "row_house_society"
    | "cooperative_housing_society"
    | "residential_township"
    | "other";
  note?: string | null;
  contact_person?: string | null;
  contact_email?: string | null;
  contact_mobile?: string | null;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode?: string | null;
  status: "active" | "inactive" | "suspended";
  theme_color?: string | null;
  status_updated_at?: string | null;
  created_by: number;
  created_by_name?: string | null;
  admin_id?: number | null;
  admin_name?: string | null;
  admin_email?: string | null;
  admin_mobile?: string | null;
  admin_status?: "active" | "inactive" | "suspended" | null;
  admin_status_updated_at?: string | null;
  admin_created_at?: string | null;
  admin_updated_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SocietyFilters {
  society_code?: string;
  name?: string;
  slug?: string;
  society_type?: string;
  status?: string;
  theme_color?: string;
  contact_person?: string;
  contact_mobile?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  note?: string;
  status_updated_at?: string;
  created_at?: string;
  updated_at?: string;
  admin_name?: string;
  admin_email?: string;
  admin_mobile?: string;
  admin_status?: string;
  admin_status_updated_at?: string;
  admin_created_at?: string;
  admin_updated_at?: string;
  status_updated_by?: string;
  created_by?: string;
  updated_by?: string;
  deleted_at?: string;
  deleted_by?: string;
  show_deleted?: string;
}

export type SocietyPayload = Partial<
  Omit<Society, "id" | "created_by" | "created_by_name" | "created_at" | "updated_at">
>;

export const societyApi = api.injectEndpoints({
  endpoints: (build) => ({
    getSocieties: build.query<
      {
        success: boolean;
        societies: Society[];
        pagination: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      },
      { page?: number; limit?: number } & SocietyFilters | void
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        searchParams.set("page", String(params?.page ?? 1));
        searchParams.set("limit", String(params?.limit ?? 10));
        if (params) {
          for (const [key, value] of Object.entries(params)) {
            if (key !== "page" && key !== "limit" && value) {
              searchParams.set(key, String(value));
            }
          }
        }
        return `/societies?${searchParams.toString()}`;
      },
    }),
    getSocietyOptions: build.query<
      {
        success: boolean;
        data: Array<{ id: number; name: string; society_code: string; status: string }>;
      },
      { search?: string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.search) sp.set("search", params.search);
        const qs = sp.toString();
        return `/societies/options${qs ? `?${qs}` : ""}`;
      },
    }),
    createSociety: build.mutation<
      { success: boolean; message: string; society: Society },
      SocietyPayload
    >({
      query: (body) => ({
        url: "/societies",
        method: "POST",
        body,
      }),
    }),
    updateSociety: build.mutation<
      { success: boolean; message: string; society: Society },
      { id: number; data: SocietyPayload }
    >({
      query: ({ id, data }) => ({
        url: `/societies/${id}`,
        method: "PUT",
        body: data,
      }),
    }),
    restoreSociety: build.mutation<{ success: boolean; message: string }, number>({
      query: (id) => ({
        url: `/societies/${id}/restore`,
        method: "PATCH",
      }),
    }),
    deleteSociety: build.mutation<
      { success: boolean; message: string },
      number | { id: number; permanent?: boolean }
    >({
      query: (arg) => {
        const id = typeof arg === "number" ? arg : arg.id;
        const permanent = typeof arg === "number" ? false : Boolean(arg.permanent);
        return {
          url: `/societies/${id}${permanent ? "?permanent=true" : ""}`,
          method: "DELETE",
        };
      },
    }),
    createSocietyAdmin: build.mutation<
      { success: boolean; message: string },
      {
        society_id: number;
        name: string;
        email?: string;
        mobile?: string;
        password: string;
        status: "active" | "inactive" | "suspended";
  theme_color?: string | null;
      }
    >({
      query: (body) => ({
        url: "/users/resident-owner",
        method: "POST",
        body,
      }),
    }),
    updateSocietyAdmin: build.mutation<
      { success: boolean; message: string },
      {
        id: number;
        name: string;
        email?: string;
        mobile?: string;
        password?: string;
        status: "active" | "inactive" | "suspended";
  theme_color?: string | null;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/users/resident-owner/${id}`,
        method: "PUT",
        body,
      }),
    }),
  }),
});

export const {
  useGetSocietiesQuery,
  useGetSocietyOptionsQuery,
  useCreateSocietyMutation,
  useUpdateSocietyMutation,
  useRestoreSocietyMutation,
  useDeleteSocietyMutation,
  useCreateSocietyAdminMutation,
  useUpdateSocietyAdminMutation,
} = societyApi;
