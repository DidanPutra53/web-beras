import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const productApi = createApi({
  reducerPath: "productApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/web-beras",
    credentials: "include",
  }),
  tagTypes: ["Beras"],
  keepUnusedDataFor: 30,
  endpoints: (builder) => ({
    getAllBeras: builder.query({
      query: () => "/allberas",
      providesTags: (result) =>
        result && result.semuaBeras
          ? [
            ...result.semuaBeras.map(({ _id }) => ({ type: "Beras", id: _id })),
            { type: "Beras", id: "LIST" },
          ]
          : [{ type: "Beras", id: "LIST" }],
    }),
    getDetailBeras: builder.query({
      query: (id) => `/beras/${id}`,
      providesTags: (result, error, id) => [{ type: "Beras", id }],
    }),
    getCreateBeras: builder.mutation({
      query: (body) => ({
        url: "/admin/createberas",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Beras", id: "LIST" }],
    }),
    getUpdateBeras: builder.mutation({
      query: ({ id, body }) => ({
        url: `/admin/beras/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Beras", id },
        { type: "Beras", id: "LIST" },
      ],
    }),
    getDeleteBeras: builder.mutation({
      query: (id) => ({
        url: `/admin/beras/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Beras", id },
        { type: "Beras", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetAllBerasQuery,
  useGetDetailBerasQuery,
  useGetCreateBerasMutation,
  useGetDeleteBerasMutation,
  useGetUpdateBerasMutation,
} = productApi;
