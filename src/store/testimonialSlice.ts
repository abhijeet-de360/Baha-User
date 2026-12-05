import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type TestimonialStatus = (typeof STATUS)[keyof typeof STATUS];

export interface TestimonialItem {
  _id: string;
  customerName: string;
  customerRole?: string;
  rating: number;
  review: string;
  image?: string;
}

interface TestimonialState {
  testimonials: TestimonialItem[];
  total: number;
  status: TestimonialStatus;
}

const initialState: TestimonialState = {
  testimonials: [],
  total: 0,
  status: STATUS.LOADING,
};

const testimonialSlice = createSlice({
  name: "testimonial",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<TestimonialStatus>) => {
      state.status = action.payload;
    },
    setTestimonials: (
      state,
      action: PayloadAction<{ result: TestimonialItem[]; total: number }>
    ) => {
      state.testimonials = action.payload.result;
      state.total = action.payload.total;
    },
  },
});

export const { setStatus, setTestimonials } = testimonialSlice.actions;
export default testimonialSlice.reducer;

export function getUserTestimonials() {
  return async function getUserTestimonialsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getUserTestimonials();
      const result = res?.data?.result ?? res?.data?.data ?? [];
      const total = res?.data?.total ?? result.length;
      dispatch(setTestimonials({ result, total }));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
