import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type CategoryStatus = (typeof STATUS)[keyof typeof STATUS];

export interface SubCategoryItem {
  _id: string;
  name: string;
  slug: string;
  priority?: number;
  image?: string;
  status?: string;
  category: string;
}

export interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  priority?: number;
  image?: string;
  status?: string;
  subCategories?: SubCategoryItem[];
}

interface CategoryState {
  categories: CategoryItem[];
  status: CategoryStatus;
}

const initialState: CategoryState = {
  categories: [],
  status: STATUS.LOADING,
};

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<CategoryStatus>) => {
      state.status = action.payload;
    },
    setCategories: (state, action: PayloadAction<CategoryItem[]>) => {
      state.categories = action.payload;
    },
  },
});

export const { setStatus, setCategories } = categorySlice.actions;
export default categorySlice.reducer;

export function getUserCategories() {
  return async function getUserCategoriesThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      await service.getUserCategories().then(
        (res: any) => {
          const list =
            res?.data?.categories ??
            res?.data?.result ??
            res?.data?.data ??
            res?.data ??
            [];
          dispatch(setCategories(Array.isArray(list) ? list : []));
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
