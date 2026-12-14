import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "sonner";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";
import { localService } from "@/shared/_session/local";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type AuthStatus = (typeof STATUS)[keyof typeof STATUS];

export interface AuthUser {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  [key: string]: any;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  status: AuthStatus;
  loginModalOpen: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: !!localService.get("token"),
  status: STATUS.IDLE,
  loginModalOpen: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<AuthStatus>) => {
      state.status = action.payload;
    },
    setLoginModalOpen: (state, action: PayloadAction<boolean>) => {
      state.loginModalOpen = action.payload;
    },
    setUser: (state, action: PayloadAction<any>) => {
      if (action.payload?.token && typeof window !== "undefined") {
        localStorage.setItem("token", action.payload.token);
      }
      state.user = action.payload?.user ?? action.payload ?? null;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
      }
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setStatus, setLoginModalOpen, setUser, logout } = authSlice.actions;

export function getMyProfile() {
  return async function getMyProfileThunk(dispatch: AppDispatch) {
    try {
      const res = await service.getMyProfile();
      const user = res?.data?.data;
      if (user) {
        dispatch(setUser({ user }));
      }
    } catch {
      // Token may be expired or invalid
    }
  };
}
export default authSlice.reducer;

export function sendOtp(phone: string) {
  return async function sendOtpThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.sendOtp(phone);
      toast.success(res?.data?.message || "OTP sent successfully");
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function verifyOtp(phone: string, otp: string) {
  return async function verifyOtpThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.verifyOtp(phone, otp);
      const data = res?.data?.data;
      if (data) {
        dispatch(setUser(data));
      }
      toast.success(res?.data?.message || "Logged in successfully");
      dispatch(setStatus(STATUS.IDLE));
      return { ok: true, user: data?.user };
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
      return { ok: false, user: null };
    }
  };
}

export function updateMyProfile(formData: FormData) {
  return async function updateMyProfileThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.updateMyProfile(formData);
      const user = res?.data?.data;
      if (user) {
        dispatch(setUser({ user }));
      }
      toast.success(res?.data?.message || "Profile updated successfully");
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
      return false;
    }
  };
}
