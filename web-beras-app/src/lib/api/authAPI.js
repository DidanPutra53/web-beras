// authApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { userApi } from "./userAPI";
import { setIsAuthenticated, setUser } from "../features/userSlice";

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/web-beras",
    credentials: "include",
  }),
  endpoints: (builder) => ({
    login: builder.mutation({
      query(body) {
        return {
          url: "/login",
          method: "POST",
          body,
        };
      },
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Simpan token di localStorage atau cookies
          localStorage.setItem("token", data.token);
          await dispatch(userApi.endpoints.getMe.initiate(null, { forceRefetch: true }));
        } catch (error) {
          console.log(error);
        }
      },
    }),
    logout: builder.query({
      query: () => "/logout",
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          // Hapus token dari localStorage atau cookies
          localStorage.removeItem("token");
          dispatch(setIsAuthenticated(false));
          dispatch(setUser(null));
          // Reset API cache agar login berikutnya fetch ulang
          dispatch(userApi.util.resetApiState());
        } catch (error) {
          console.log(error);
        }
      },
    }),
  }),
});

// Export hooks untuk digunakan di komponen
export const { useLoginMutation, useLazyLogoutQuery } = authApi;
