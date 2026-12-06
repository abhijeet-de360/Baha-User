import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type SizeStatus = (typeof STATUS)[keyof typeof STATUS];

export interface SizeItem {
  _id: string;
  name: string;
}

interface SizeState {
  sizes: SizeItem[];
  status: SizeStatus;
}

const initialState: SizeState = {
  sizes: [],
  status: STATUS.IDLE,
};

const sizeSlice = createSlice({
  name: "size",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<SizeStatus>) => {
      state.status = action.payload;
    },
    setSizes: (state, action: PayloadAction<SizeItem[]>) => {
      state.sizes = action.payload;
    },
  },
});

export const { setStatus, setSizes } = sizeSlice.actions;
export default sizeSlice.reducer;

export function getUserSizes() {
  return async function getUserSizesThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getUserSizes();
      dispatch(setSizes(res?.data?.result ?? res?.data?.data ?? []));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
