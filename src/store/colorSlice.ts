import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type ColorStatus = (typeof STATUS)[keyof typeof STATUS];

export interface ColorItem {
  _id: string;
  name: string;
  hexCode: string;
}

interface ColorState {
  colors: ColorItem[];
  status: ColorStatus;
}

const initialState: ColorState = {
  colors: [],
  status: STATUS.IDLE,
};

const colorSlice = createSlice({
  name: "color",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ColorStatus>) => {
      state.status = action.payload;
    },
    setColors: (state, action: PayloadAction<ColorItem[]>) => {
      state.colors = action.payload;
    },
  },
});

export const { setStatus, setColors } = colorSlice.actions;
export default colorSlice.reducer;

export function getUserColors() {
  return async function getUserColorsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getUserColors();
      const colors =
        res?.data?.colors ??
        res?.data?.result ??
        res?.data?.data ??
        (Array.isArray(res?.data) ? res.data : []);
      dispatch(setColors(colors));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
