import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export interface OrderState {
  currentOrder: any | null;
  orders: any[];
  status: string;
  downloadingInvoice: boolean;
}

const initialState: OrderState = {
  currentOrder: null,
  orders: [],
  status: STATUS.IDLE,
  downloadingInvoice: false,
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload;
    },
    setCurrentOrder: (state, action: PayloadAction<any | null>) => {
      state.currentOrder = action.payload;
    },
    setOrders: (state, action: PayloadAction<any[]>) => {
      state.orders = action.payload;
    },
    setDownloadingInvoice: (state, action: PayloadAction<boolean>) => {
      state.downloadingInvoice = action.payload;
    },
  },
});

export const { setStatus, setCurrentOrder, setOrders, setDownloadingInvoice } =
  orderSlice.actions;
export default orderSlice.reducer;

export function placeOrder(payload: Parameters<typeof service.placeOrder>[0]) {
  return async function placeOrderThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.placeOrder(payload);
      dispatch(setCurrentOrder(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
      return {
        ok: true as const,
        order: res?.data?.data,
        razorpayOrder: res?.data?.razorpayOrder,
        razorpayKey: res?.data?.razorpayKey,
      };
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
      return { ok: false as const, order: null, razorpayOrder: null, razorpayKey: "" };
    }
  };
}

export function verifyOrderPayment(
  payload: Parameters<typeof service.verifyOrderPayment>[0]
) {
  return async function verifyOrderPaymentThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.verifyOrderPayment(payload);
      dispatch(setCurrentOrder(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function getOrderById(id: string) {
  return async function getOrderByIdThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getOrderById(id);
      dispatch(setCurrentOrder(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch {
      dispatch(setStatus(STATUS.ERROR));
      return false;
    }
  };
}

export function getMyOrders() {
  return async function getMyOrdersThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getMyOrders();
      const list = res?.data?.data ?? [];
      dispatch(setOrders(Array.isArray(list) ? list : []));
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch {
      dispatch(setStatus(STATUS.ERROR));
      return false;
    }
  };
}

export function downloadOrderInvoice(orderNumber: string) {
  return async function downloadOrderInvoiceThunk(dispatch: AppDispatch) {
    dispatch(setDownloadingInvoice(true));
    try {
      const res = await service.getOrderInvoice(orderNumber);
      const html = typeof res?.data === "string" ? res.data : "";
      if (!html || typeof document === "undefined") {
        dispatch(setDownloadingInvoice(false));
        return false;
      }

      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice-${orderNumber}.html`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      dispatch(setDownloadingInvoice(false));
      return true;
    } catch (error: any) {
      dispatch(setDownloadingInvoice(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

