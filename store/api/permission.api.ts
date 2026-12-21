import { api } from "./baseApi";

export interface Permission {
  id: number;
  permissionName: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export const permissionApi = api.injectEndpoints({
  endpoints: (build) => ({
    getPermissions: build.query<
      { success: boolean; permissions: Permission[] },
      void
    >({
      query: () => "/permissions",
    }),
  }),
});

export const { useGetPermissionsQuery } = permissionApi;
