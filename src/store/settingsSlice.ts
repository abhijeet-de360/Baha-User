import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type SettingsStatus = (typeof STATUS)[keyof typeof STATUS];

export interface SettingsData {
  _id?: string;
  logo?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  address?: string;
  gstNumber?: string;
  [key: string]: any;
}

interface SettingsState {
  settings: SettingsData | null;
  status: SettingsStatus;
}

const initialState: SettingsState = {
  settings: null,
  status: STATUS.IDLE,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<SettingsStatus>) => {
      state.status = action.payload;
    },
    setSettings: (state, action: PayloadAction<SettingsData | null>) => {
      state.settings = action.payload;
    },
  },
});

export const { setStatus, setSettings } = settingsSlice.actions;
export default settingsSlice.reducer;

export function getSettings() {
  return async function getSettingsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      await service.getAllSettings().then(
        (res: any) => {
          dispatch(setSettings(res?.data?.data ?? res?.data ?? null));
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
