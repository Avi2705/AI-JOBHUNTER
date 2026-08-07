import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { login, logout, setLoading } from "../store/authSlice";
import { userService } from "../services/userService";

export default function useUpdateUserData() {
  const dispatch = useDispatch();

  return useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await userService.getCurrentUser();
      if (response?.statusCode === 200 && response.data) {
        dispatch(login(response.data));
      } else {
        dispatch(logout());
      }
    } catch (error: any) {
      // 401 = not logged in — expected on public pages, not a real error
      // Only log unexpected errors (500, network failures etc.)
      const status = error?.statusCode ?? error?.response?.status;
      if (status !== 401) {
        console.error("Failed to fetch user:", error);
      }
      dispatch(logout());
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);
}
