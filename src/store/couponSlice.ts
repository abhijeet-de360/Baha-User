import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export interface UserCoupon {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed" | "freeShipping";
  discountValue: number;
  minOrderSpend: number;
  maxCapDiscount?: number;
  totalUsageLimit?: number;
  limitPerCustomer: number;
  customerType?: "all" | "new" | "old";
  startDate: string;
  endDate: string;
  status: string;
  description?: string;
}

interface CouponState {
  coupons: UserCoupon[];
  appliedCoupon: UserCoupon | null;
  status: string;
}

const initialState: CouponState = {
  coupons: [],
  appliedCoupon: null,
  status: STATUS.IDLE,
};

const couponSlice = createSlice({
  name: "coupon",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload;
    },
    setCoupons: (state, action: PayloadAction<UserCoupon[]>) => {
      state.coupons = action.payload;
    },
    setAppliedCoupon: (state, action: PayloadAction<UserCoupon | null>) => {
      state.appliedCoupon = action.payload;
    },
  },
});

export const { setStatus, setCoupons, setAppliedCoupon } = couponSlice.actions;
export default couponSlice.reducer;

export function getAllCoupons() {
  return async function getAllCouponsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getAllCoupons();
      const list = res?.data?.result ?? res?.data?.data ?? [];
      dispatch(setCoupons(Array.isArray(list) ? list : []));
      dispatch(setStatus(STATUS.IDLE));
    } catch {
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

