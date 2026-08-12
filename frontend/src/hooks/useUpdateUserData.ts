import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { login, logout, setLoading } from "../store/authSlice";
import { userService } from "../services/userService";

export default function useUpdateUserData() {
  const dispatch = useDispatch();

  return useCallback(async (showGlobalSpinner: boolean = false) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      dispatch(logout());
      dispatch(setLoading(false));
      return;
    }

    if (showGlobalSpinner) {
      dispatch(setLoading(true));
    }

    try {
      const response = await userService.getCurrentUser();
      if (response?.statusCode === 200 && response.data) {
        dispatch(login(response.data));
      } else {
        dispatch(logout());
      }
    } catch (error: any) {
      // 401 = invalid/expired token — expected when token is stale
      const status = error?.statusCode ?? error?.response?.status;
      if (status !== 401) {
        console.error("Failed to fetch user:", error);
      }
      dispatch(logout());
    } finally {
      if (showGlobalSpinner) {
        dispatch(setLoading(false));
      }
    }
  }, [dispatch]);
}
