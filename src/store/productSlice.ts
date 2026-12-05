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
  productDetails: any | null;
  status: ProductStatus;
}

const initialState: ProductState = {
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
  },
});

export const { setStatus, setProductDetails } = productSlice.actions;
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
