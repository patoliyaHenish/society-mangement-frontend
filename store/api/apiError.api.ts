import { api } from "./baseApi";

export interface ApiErrorLog {
  id: number;
  error_type: string;
  status_code: number;
  message: string | null;
  error_message: string | null;
  error_stack: string | null;
  method: string | null;
  api_url: string | null;
  user_id: number | null;
  user_name?: string | null;
  user_email?: string | null;
  ip_address: string | null;
  params: unknown;
  query: unknown;
  created_at: string;
}

export interface ApiErrorListParams {
  page?: number;
  limit?: number;
  id?: string;
  error_type?: string;
  status_code?: string;
  method?: string;
  ip_address?: string;
  created_at?: string;
  api_url?: string;
  user?: string;
  params?: string;
  query?: string;
  message?: string;
  error_message?: string;
  error_stack?: string;
}

export interface ApiErrorListResponse {
  success: boolean;
  data: ApiErrorLog[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const apiErrorApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getApiErrors: builder.query<ApiErrorListResponse, ApiErrorListParams | void>({
      query: (params) => {
        const q = new URLSearchParams();
        if (params?.page) q.set("page", String(params.page));
        if (params?.limit) q.set("limit", String(params.limit));
        if (params?.id) q.set("id", params.id);
        if (params?.error_type) q.set("error_type", params.error_type);
        if (params?.status_code) q.set("status_code", params.status_code);
        if (params?.method) q.set("method", params.method);
        if (params?.ip_address) q.set("ip_address", params.ip_address);
        if (params?.created_at) q.set("created_at", params.created_at);
        if (params?.api_url) q.set("api_url", params.api_url);
        if (params?.user) q.set("user", params.user);
        if (params?.params) q.set("params", params.params);
        if (params?.query) q.set("query", params.query);
        if (params?.message) q.set("message", params.message);
        if (params?.error_message) q.set("error_message", params.error_message);
        if (params?.error_stack) q.set("error_stack", params.error_stack);
        const qs = q.toString();
        return `/api-errors${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["ApiErrors" as never],
    }),
    deleteApiError: builder.mutation<{ success: boolean; message: string }, number>({
      query: (id) => ({
        url: `/api-errors/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ApiErrors" as never],
    }),
  }),
});

export const { useGetApiErrorsQuery, useDeleteApiErrorMutation } = apiErrorApi;
