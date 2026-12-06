import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type ProductStatus = (typeof STATUS)[keyof typeof STATUS];

interface ProductState {
  products: any[];
  total: number;
  listStatus: ProductStatus;
  productDetails: any | null;
  status: ProductStatus;
}

const initialState: ProductState = {
  products: [],
  total: 0,
  listStatus: STATUS.LOADING,
  productDetails: null,
  status: STATUS.IDLE,
};

const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ProductStatus>) => {
      state.status = action.payload;
    },
    setProductDetails: (state, action: PayloadAction<any | null>) => {
      state.productDetails = action.payload;
    },
    setListStatus: (state, action: PayloadAction<ProductStatus>) => {
      state.listStatus = action.payload;
    },
    setProducts: (
      state,
      action: PayloadAction<{ data: any[]; total: number }>
    ) => {
      state.products = action.payload.data;
      state.total = action.payload.total;
    },
  },
});

export const { setStatus, setProductDetails, setListStatus, setProducts } =
  productSlice.actions;
export default productSlice.reducer;

export function getProductBySlug(slug: string) {
  return async function getProductBySlugThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getProductBySlug(slug);
      dispatch(setProductDetails(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}

export function getUserProducts(params?: {
  category?: string;
  subCategory?: string;
  size?: string;
  color?: string;
  sort?: string;
  keyword?: string;
  limit?: number;
  offset?: number;
}) {
  return async function getUserProductsThunk(dispatch: AppDispatch) {
    dispatch(setListStatus(STATUS.LOADING));
    try {
      const res = await service.getUserProducts(params);
      const data = res?.data?.data ?? [];
      const total = res?.data?.total ?? data.length;
      dispatch(setProducts({ data, total }));
      dispatch(setListStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setListStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
