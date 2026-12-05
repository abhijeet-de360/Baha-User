import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "sonner";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type NewsletterStatus = (typeof STATUS)[keyof typeof STATUS];

interface NewsletterState {
  status: NewsletterStatus;
  subscribed: boolean;
  error: string | null;
}

const initialState: NewsletterState = {
  status: STATUS.IDLE,
  subscribed: false,
  error: null,
};

const newsletterSlice = createSlice({
  name: "newsletter",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<NewsletterStatus>) => {
      state.status = action.payload;
    },
    setSubscribed: (state, action: PayloadAction<boolean>) => {
      state.subscribed = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    resetNewsletter: (state) => {
      state.status = STATUS.IDLE;
      state.subscribed = false;
      state.error = null;
    },
  },
});

export const { setStatus, setSubscribed, setError, resetNewsletter } = newsletterSlice.actions;
export default newsletterSlice.reducer;

export function subscribeNewsletter(email: string) {
  return async function subscribeNewsletterThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    dispatch(setError(null));
    try {
      const res = await service.createNewsletter(email);
      toast.success(res?.data?.message || "Subscribed to newsletter successfully");
      dispatch(setSubscribed(true));
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      dispatch(
        setError(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to subscribe to newsletter"
        )
      );
      errorHandler(error?.response || error);
      return false;
    }
  };
}
