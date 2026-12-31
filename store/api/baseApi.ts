import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000",
  credentials: "include",
  prepareHeaders: (headers) => {
    return headers;
  },
});

export const api = createApi({
  baseQuery: baseQuery,
  tagTypes: [
    "Auth",
    "Residents",
    "Ownerships",
    "Tenants",
    "FamilyMembers",
    "Occupancies",
    "ActivityHistory",
    "SocietyStructures",
    "SocietyProperties",
  ],
  endpoints: () => ({}),
});
