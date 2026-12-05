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

export type ContactUsStatus = (typeof STATUS)[keyof typeof STATUS];

export interface ContactUsPayload {
  name: string;
  email: string;
  phone?: string;
  orderId?: string;
  subject: string;
  message: string;
}

interface ContactUsState {
  status: ContactUsStatus;
}

const initialState: ContactUsState = {
  status: STATUS.IDLE,
};

const contactUsSlice = createSlice({
  name: "contactUs",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ContactUsStatus>) => {
      state.status = action.payload;
    },
  },
});

export const { setStatus } = contactUsSlice.actions;
export default contactUsSlice.reducer;

export function submitContactUs(payload: ContactUsPayload) {
  return async function submitContactUsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.createContactUs(payload);
      toast.success(res?.data?.message || "Message sent successfully");
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
      return false;
    }
  };
}
