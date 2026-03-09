// persistentLogin.js
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { userApi } from "../api/userAPI"; // Sesuaikan dengan path yang benar
import { getCookie } from "../utils/cookies";
import { setLoading } from "./userSlice";

const usePersistentLogin = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    const checkAuth = async () => {

      try {
        // Cek apakah ada token di localStorage atau cookies
        const token = localStorage.getItem("token") || getCookie("token");

        if (token) {
          // Jika ada token, lakukan request untuk mendapatkan data user
          await dispatch(userApi.endpoints.getMe.initiate(null));
        } else {
          // Jika tidak ada token, set loading ke false
          dispatch(setLoading(false));
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
        dispatch(setLoading(false));
      }
    };

    checkAuth();
  }, [dispatch]);
};

export default usePersistentLogin;