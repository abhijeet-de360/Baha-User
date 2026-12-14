import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "sonner";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type WishlistStatus = (typeof STATUS)[keyof typeof STATUS];

export interface WishlistState {
  items: any[];
  status: WishlistStatus;
  togglingId: string | null;
}

const initialState: WishlistState = {
  items: [],
  status: STATUS.IDLE,
  togglingId: null,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<WishlistStatus>) => {
      state.status = action.payload;
    },
    setTogglingId: (state, action: PayloadAction<string | null>) => {
      state.togglingId = action.payload;
    },
    setWishlistItems: (state, action: PayloadAction<any[]>) => {
      state.items = action.payload;
    },
  },
});

export const { setStatus, setTogglingId, setWishlistItems } =
  wishlistSlice.actions;
export default wishlistSlice.reducer;

export function getWishlist() {
  return async function getWishlistThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getWishlist();
      const products = res?.data?.data?.products ?? [];
      dispatch(setWishlistItems(Array.isArray(products) ? products : []));
      dispatch(setStatus(STATUS.IDLE));
    } catch {
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function toggleWishlist(productId: string) {
  return async function toggleWishlistThunk(dispatch: AppDispatch) {
    dispatch(setTogglingId(productId));
    try {
      const res = await service.toggleWishlist(productId);
      const products = res?.data?.data?.products ?? [];
      dispatch(setWishlistItems(Array.isArray(products) ? products : []));
      toast.success(
        res?.data?.message ||
          (res?.data?.added ? "Added to wishlist" : "Removed from wishlist")
      );
      dispatch(setTogglingId(null));
      return true;
    } catch (error: any) {
      dispatch(setTogglingId(null));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function removeFromWishlist(productId: string) {
  return async function removeFromWishlistThunk(dispatch: AppDispatch) {
    dispatch(setTogglingId(productId));
    try {
      const res = await service.removeFromWishlist(productId);
      const products = res?.data?.data?.products ?? [];
      dispatch(setWishlistItems(Array.isArray(products) ? products : []));
      toast.success(res?.data?.message || "Removed from wishlist");
      dispatch(setTogglingId(null));
      return true;
    } catch (error: any) {
      dispatch(setTogglingId(null));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

