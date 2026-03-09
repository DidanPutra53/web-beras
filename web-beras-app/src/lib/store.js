import { configureStore } from "@reduxjs/toolkit";
import { productApi } from "./api/productApi";
import { authApi } from "./api/authAPI";
import { userApi } from "./api/userAPI";
import { jenisberasAPI } from "./api/jenisberasAPI";
import userReducer from "./features/userSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: userReducer,
      [productApi.reducerPath]: productApi.reducer,
      [jenisberasAPI.reducerPath]: jenisberasAPI.reducer,
      [authApi.reducerPath]: authApi.reducer,
      [userApi.reducerPath]: userApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        productApi.middleware,
        jenisberasAPI.middleware,
        authApi.middleware,
        userApi.middleware
      ),
  });
};
