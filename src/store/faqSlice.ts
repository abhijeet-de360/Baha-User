import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type FaqStatus = (typeof STATUS)[keyof typeof STATUS];

export interface FaqItem {
  _id?: string;
  question: string;
  answer: string;
  status?: string;
}

interface FaqState {
  faqs: FaqItem[];
  status: FaqStatus;
}

const initialState: FaqState = {
  faqs: [],
  status: STATUS.LOADING,
};

const faqSlice = createSlice({
  name: "faq",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<FaqStatus>) => {
      state.status = action.payload;
    },
    setFaqs: (state, action: PayloadAction<FaqItem[]>) => {
      state.faqs = action.payload;
    },
  },
});

export const { setStatus, setFaqs } = faqSlice.actions;
export default faqSlice.reducer;

export function getFaqs() {
  return async function getFaqsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      await service.getAllFaqs().then(
        (res: any) => {
          const list =
            res?.data?.result ??
            res?.data?.faqs ??
            res?.data?.data ??
            res?.data ??
            [];
          dispatch(setFaqs(Array.isArray(list) ? list : []));
          dispatch(setStatus(STATUS.IDLE));
        },
        (error: any) => {
          dispatch(setStatus(STATUS.ERROR));
          errorHandler(error);
        },
      );
    } catch {
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}
