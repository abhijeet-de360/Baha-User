import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type ReelStatus = (typeof STATUS)[keyof typeof STATUS];

interface ReelState {
  reels: any[];
  status: ReelStatus;
}

const initialState: ReelState = {
  reels: [],
  status: STATUS.LOADING,
};

const reelSlice = createSlice({
  name: "reel",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ReelStatus>) => {
      state.status = action.payload;
    },
    setReels: (state, action: PayloadAction<any[]>) => {
      state.reels = action.payload;
    },
  },
});

export const { setStatus, setReels } = reelSlice.actions;
export default reelSlice.reducer;

export function getUserReels() {
  return async function getUserReelsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getUserReels();
      dispatch(setReels(res?.data?.data ?? []));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
