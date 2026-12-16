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

export type CartStatus = (typeof STATUS)[keyof typeof STATUS];

interface CartState {
  cart: any | null;
  status: CartStatus;
  updatingItem: { key: string; action: "inc" | "dec" } | null;
}

const initialState: CartState = {
  cart: null,
  status: STATUS.IDLE,
  updatingItem: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<CartStatus>) => {
      state.status = action.payload;
    },
    setUpdatingItem: (
      state,
      action: PayloadAction<{ key: string; action: "inc" | "dec" } | null>
    ) => {
      state.updatingItem = action.payload;
    },
    setCart: (state, action: PayloadAction<any | null>) => {
      state.cart = action.payload;
    },
    optimisticUpdateQuantity: (
      state,
      action: PayloadAction<{ productId: string; variant?: string; quantity: number }>
    ) => {
      if (!state.cart?.items) return;
      const { productId, variant = "", quantity } = action.payload;
      if (quantity <= 0) {
        state.cart.items = state.cart.items.filter(
          (item: any) =>
            !(
              String(item?.product?._id || item?.product) === productId &&
              (item?.variant || "") === variant
            )
        );
      } else {
        const idx = state.cart.items.findIndex(
          (item: any) =>
            String(item?.product?._id || item?.product) === productId &&
            (item?.variant || "") === variant
        );
        if (idx > -1) {
          state.cart.items[idx].quantity = quantity;
        }
      }
    },
    optimisticRemoveItem: (
      state,
      action: PayloadAction<{ productId: string; variant?: string }>
    ) => {
      if (!state.cart?.items) return;
      const { productId, variant = "" } = action.payload;
      state.cart.items = state.cart.items.filter(
        (item: any) =>
          !(
            String(item?.product?._id || item?.product) === productId &&
            (item?.variant || "") === variant
          )
      );
    },
  },
});

export const {
  setStatus,
  setUpdatingItem,
  setCart,
  optimisticUpdateQuantity,
  optimisticRemoveItem,
} = cartSlice.actions;
export default cartSlice.reducer;

export function getCart() {
  return async function getCartThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getCart();
      dispatch(setCart(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
    } catch {
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function addToCart(payload: {
  productId: string;
  variant?: string;
  variantId?: string;
  optionId?: string;
  quantity?: number;
  price?: number;
  mrp?: number;
}) {
  return async function addToCartThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.addToCart(payload);
      dispatch(setCart(res?.data?.data ?? null));
      toast.success(res?.data?.message || "Added to cart");
      dispatch(setStatus(STATUS.IDLE));
      return true;
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function updateCartItem(payload: {
  productId: string;
  variant?: string;
  quantity: number;
}) {
  return async function updateCartItemThunk(dispatch: AppDispatch) {
    dispatch(optimisticUpdateQuantity(payload));
    try {
      const res = await service.updateCartItem(payload);
      dispatch(setCart(res?.data?.data ?? null));
    } catch (error: any) {
      errorHandler(error?.response || error);
      dispatch(getCart());
    }
  };
}

export function incrementCartItem(payload: {
  productId: string;
  variant?: string;
  currentQuantity: number;
}) {
  return async function incrementCartItemThunk(dispatch: AppDispatch) {
    const key = `${payload.productId}__${payload.variant || ""}`;
    dispatch(setUpdatingItem({ key, action: "inc" }));
    dispatch(
      optimisticUpdateQuantity({
        productId: payload.productId,
        variant: payload.variant,
        quantity: payload.currentQuantity + 1,
      })
    );
    try {
      const res = await service.incrementCartItem({
        productId: payload.productId,
        variant: payload.variant,
      });
      dispatch(setCart(res?.data?.data ?? null));
    } catch (error: any) {
      errorHandler(error?.response || error);
      dispatch(getCart());
    } finally {
      dispatch(setUpdatingItem(null));
    }
  };
}

export function decrementCartItem(payload: {
  productId: string;
  variant?: string;
  currentQuantity: number;
}) {
  return async function decrementCartItemThunk(dispatch: AppDispatch) {
    const key = `${payload.productId}__${payload.variant || ""}`;
    dispatch(setUpdatingItem({ key, action: "dec" }));
    dispatch(
      optimisticUpdateQuantity({
        productId: payload.productId,
        variant: payload.variant,
        quantity: payload.currentQuantity - 1,
      })
    );
    try {
      const res = await service.decrementCartItem({
        productId: payload.productId,
        variant: payload.variant,
      });
      dispatch(setCart(res?.data?.data ?? null));
    } catch (error: any) {
      errorHandler(error?.response || error);
      dispatch(getCart());
    } finally {
      dispatch(setUpdatingItem(null));
    }
  };
}

export function removeFromCart(payload: {
  productId: string;
  variant?: string;
}) {
  return async function removeFromCartThunk(dispatch: AppDispatch) {
    dispatch(optimisticRemoveItem(payload));
    try {
      const res = await service.removeFromCart(payload);
      dispatch(setCart(res?.data?.data ?? null));
      toast.success(res?.data?.message || "Removed from cart");
    } catch (error: any) {
      errorHandler(error?.response || error);
      dispatch(getCart());
    }
  };
}
