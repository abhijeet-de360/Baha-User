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

export type AddressStatus = (typeof STATUS)[keyof typeof STATUS];

export interface AddressPayload {
  addressType?: "home" | "office" | "other";
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface UserAddress {
  _id: string;
  addressType: "home" | "office" | "other";
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

export interface AddressState {
  addresses: UserAddress[];
  status: AddressStatus;
  saving: boolean;
}

const initialState: AddressState = {
  addresses: [],
  status: STATUS.IDLE,
  saving: false,
};

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<AddressStatus>) => {
      state.status = action.payload;
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.saving = action.payload;
    },
    setAddresses: (state, action: PayloadAction<UserAddress[]>) => {
      state.addresses = action.payload;
    },
    replaceAddress: (state, action: PayloadAction<UserAddress>) => {
      const updated = action.payload;
      if (updated.isDefault) {
        state.addresses = state.addresses.map((addr) =>
          addr._id === updated._id ? updated : { ...addr, isDefault: false }
        );
        return;
      }
      const index = state.addresses.findIndex((addr) => addr._id === updated._id);
      if (index !== -1) {
        state.addresses[index] = updated;
      }
    },
  },
});

export const { setStatus, setSaving, setAddresses, replaceAddress } = addressSlice.actions;
export default addressSlice.reducer;

export function getAddresses() {
  return async function getAddressesThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getAddresses();
      const list = res?.data?.data ?? res?.data ?? [];
      dispatch(setAddresses(Array.isArray(list) ? list : []));
      dispatch(setStatus(STATUS.IDLE));
    } catch {
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function createAddress(payload: AddressPayload) {
  return async function createAddressThunk(dispatch: AppDispatch) {
    dispatch(setSaving(true));
    try {
      const res = await service.createAddress(payload);
      toast.success(res?.data?.message || "Address added");
      await dispatch(getAddresses() as any);
      dispatch(setSaving(false));
      return true;
    } catch (error: any) {
      dispatch(setSaving(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function updateAddress(id: string, payload: Partial<AddressPayload>) {
  return async function updateAddressThunk(dispatch: AppDispatch) {
    dispatch(setSaving(true));
    try {
      const res = await service.updateAddress(id, payload);
      const updated = res?.data?.data ?? res?.data;
      if (updated?._id) {
        dispatch(replaceAddress(updated));
      }
      toast.success(res?.data?.message || "Address updated");
      dispatch(setSaving(false));
      return true;
    } catch (error: any) {
      dispatch(setSaving(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function deleteAddress(id: string) {
  return async function deleteAddressThunk(dispatch: AppDispatch) {
    try {
      const res = await service.deleteAddress(id);
      toast.success(res?.data?.message || "Address removed");
      await dispatch(getAddresses() as any);
      return true;
    } catch (error: any) {
      errorHandler(error?.response || error);
      return false;
    }
  };
}

