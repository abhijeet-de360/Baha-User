import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type BannerStatus = (typeof STATUS)[keyof typeof STATUS];

export interface BannerItem {
  _id?: string;
  title: string;
  subTitle?: string;
  image: string;
  mobileImage?: string;
  buttonLabel?: string;
  buttonLink?: string;
  order?: number;
  status?: string;
}

interface BannerState {
  banners: BannerItem[];
  status: BannerStatus;
}

const initialState: BannerState = {
  banners: [],
  status: STATUS.LOADING,
};

const bannerSlice = createSlice({
  name: "banner",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<BannerStatus>) => {
      state.status = action.payload;
    },
    setBanners: (state, action: PayloadAction<BannerItem[]>) => {
      state.banners = action.payload;
    },
  },
});

export const { setStatus, setBanners } = bannerSlice.actions;
export default bannerSlice.reducer;

export function getUserBanners() {
  return async function getUserBannersThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      await service.getUserBanners().then(
        (res: any) => {
          const list =
            res?.data?.sliders ??
            res?.data?.banners ??
            res?.data?.result ??
            res?.data?.data ??
            res?.data ??
            [];
          dispatch(setBanners(Array.isArray(list) ? list : []));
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
