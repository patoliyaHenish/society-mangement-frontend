import { api } from "./baseApi";

export interface ActivityHistoryRecord {
  id: number;
  society_id: number;
  resident_id?: number | null;
  property_id?: number | null;
  activity_type: string;
  entity_type: string;
  entity_id?: number | null;
  description?: string | null;
  performed_by?: number | null;
  created_at: string;
  resident_name?: string | null;
  resident_code?: string | null;
  property_number?: string | null;
  performed_by_name?: string | null;
  performed_by_email?: string | null;
}

export interface ActivityHistoryFilters {
  society_id?: string | number;
  module?: string;
  activity_type?: string;
  resident_id?: string | number;
  property_id?: string | number;
  performed_by?: string | number;
  start_date?: string;
  end_date?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const activityHistoryApi = api.injectEndpoints({
  endpoints: (build) => ({
    getActivityHistory: build.query<
      {
        data: ActivityHistoryRecord[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      },
      ActivityHistoryFilters | void
    >({
      query: (params) => ({
        url: "/activity-history",
        params: params || {},
      }),
      providesTags: ["ActivityHistory"],
    }),
    getActivityById: build.query<{ data: ActivityHistoryRecord }, number | string>({
      query: (id) => `/activity-history/${id}`,
      providesTags: ["ActivityHistory"],
    }),
  }),
});

export const {
  useGetActivityHistoryQuery,
  useGetActivityByIdQuery,
} = activityHistoryApi;
