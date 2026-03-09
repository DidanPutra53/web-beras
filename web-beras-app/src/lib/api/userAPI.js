// userApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setIsAuthenticated, setLoading, setUser } from "../features/userSlice";

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/web-beras",
    credentials: "include",
  }),
  tagTypes: ["Users"],
  endpoints: (builder) => ({
    // Endpoint to fetch user profile
    getMe: builder.query({
      query: () => "/profile",
      transformResponse: (result) => result.user,
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data));
          dispatch(setIsAuthenticated(true));
          dispatch(setLoading(false));
        } catch (error) {
          dispatch(setLoading(false));
          console.log(error);
        }
      },
    }),

    // Admin: Get all users
    getAllUsers: builder.query({
      query: () => "/admin/users",
      providesTags: ["Users"],
    }),

    // Admin: Register new user
    createUser: builder.mutation({
      query: (body) => ({
        url: "/admin/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Users"],
    }),

    // Admin: Update user
    updateUser: builder.mutation({
      query: ({ id, body }) => ({
        url: `/admin/user/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Users"],
    }),

    // Admin: Delete user
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/admin/user/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
    }),

    // Update password
    updatePassword: builder.mutation({
      query: (body) => ({
        url: "/password/update",
        method: "PUT",
        body,
      }),
    }),
  }),
});

// Export hooks for use in components
export const {
  useGetMeQuery,
  useGetAllUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useUpdatePasswordMutation,
} = userApi;
