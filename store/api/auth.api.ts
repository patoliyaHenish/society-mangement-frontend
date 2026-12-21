import { api } from "./baseApi";

export interface User {
  id: number;
  name?: string | null;
  email: string;
  roleId: number;
  roleName: string;
  role?: string | null;
  permissions?: string[];
  chatPreferenceLanguage?: string;
  profileImage?: string | null;

}

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<{ success: boolean; message: string; user: User }, { email: string; password: string }>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    getProfile: build.query<{ success: boolean; user: User }, void>({
      query: () => "/auth/profile",
      providesTags: ["Auth"],
    }),
    logout: build.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetProfileQuery,
  useLogoutMutation,
} = authApi;
