import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, User } from "../types";

const initialState: AuthState = {
  status: false,
  userData: null,
  isLoading: true,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action: PayloadAction<User>) => {
      state.status = true;
      state.userData = action.payload;
      state.isLoading = false;
    },
    logout: (state) => {
      state.status = false;
      state.userData = null;
      state.isLoading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { login, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;
