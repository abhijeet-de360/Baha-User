import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type HomePageBuilderStatus = (typeof STATUS)[keyof typeof STATUS];

export interface HomePageBuilderData {
  section1: {
    titleLine1: string;
    titleLine2: string;
    products: any[];
  };
  section2: {
    titleLine1: string;
    titleLine2: string;
    categories: any[];
    subCategories: any[];
    products: any[];
  };
  section3: {
    titleLine1: string;
    titleLine2: string;
    categories: any[];
    subCategories: any[];
    products: any[];
  };
}

interface HomePageBuilderState {
  data: HomePageBuilderData | null;
  status: HomePageBuilderStatus;
}

const initialState: HomePageBuilderState = {
  data: null,
  status: STATUS.LOADING,
};

const homePageBuilderSlice = createSlice({
  name: "homePageBuilder",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<HomePageBuilderStatus>) => {
      state.status = action.payload;
    },
    setHomePageBuilder: (
      state,
      action: PayloadAction<HomePageBuilderData | null>
    ) => {
      state.data = action.payload;
    },
  },
});

export const { setStatus, setHomePageBuilder } = homePageBuilderSlice.actions;
export default homePageBuilderSlice.reducer;

export function getUserHomePageBuilder() {
  return async function getUserHomePageBuilderThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getUserHomePageBuilder();
      dispatch(setHomePageBuilder(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
