import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const jenisberasAPI = createApi({
  reducerPath: "jenisberasAPI",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/web-beras",
    credentials: "include",
  }),
  tagTypes: ["JenisBeras"],
  keepUnusedDataFor: 30,
  endpoints: (builder) => ({
    getAllJenisBeras: builder.query({
      query: () => "/jenisberas",
      providesTags: (result) =>
        result && result.JenisBeras
          ? [
            ...result.JenisBeras.map(({ _id }) => ({ type: "JenisBeras", id: _id })),
            { type: "JenisBeras", id: "LIST" },
          ]
          : [{ type: "JenisBeras", id: "LIST" }],
    }),
    getCreateJenisBeras: builder.mutation({
      query: (body) => ({
        url: "/admin/createjenisberas",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "JenisBeras", id: "LIST" }],
    }),
    getDeleteJenisBeras: builder.mutation({
      query: (id) => ({
        url: `/admin/jenisberas/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "JenisBeras", id },
        { type: "JenisBeras", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetAllJenisBerasQuery,
  useGetCreateJenisBerasMutation,
  useGetDeleteJenisBerasMutation,
} = jenisberasAPI;
