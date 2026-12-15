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

export type KidsProfileStatus = (typeof STATUS)[keyof typeof STATUS];

export interface KidProfile {
  _id: string;
  name: string;
  relation: string;
  age: string;
  size: string;
  gender: "girl" | "boy";
  avatar: string;
}

export interface KidsProfileState {
  kids: KidProfile[];
  status: KidsProfileStatus;
  saving: boolean;
}

const initialState: KidsProfileState = {
  kids: [],
  status: STATUS.IDLE,
  saving: false,
};

const kidsProfileSlice = createSlice({
  name: "kidsProfile",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<KidsProfileStatus>) => {
      state.status = action.payload;
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.saving = action.payload;
    },
    setKids: (state, action: PayloadAction<KidProfile[]>) => {
      state.kids = action.payload;
    },
    addKid: (state, action: PayloadAction<KidProfile>) => {
      state.kids.unshift(action.payload);
    },
    replaceKid: (state, action: PayloadAction<KidProfile>) => {
      const updated = action.payload;
      const index = state.kids.findIndex((k) => k._id === updated._id);
      if (index !== -1) {
        state.kids[index] = updated;
      }
    },
    removeKid: (state, action: PayloadAction<string>) => {
      state.kids = state.kids.filter((k) => k._id !== action.payload);
    },
  },
});

export const { setStatus, setSaving, setKids, addKid, replaceKid, removeKid } =
  kidsProfileSlice.actions;
export default kidsProfileSlice.reducer;

export function getKidProfiles() {
  return async function getKidProfilesThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getKidProfiles();
      const list = res?.data?.data ?? [];
      dispatch(setKids(Array.isArray(list) ? list : []));
      dispatch(setStatus(STATUS.IDLE));
    } catch {
      dispatch(setStatus(STATUS.ERROR));
    }
  };
}

export function createKidProfile(formData: FormData) {
  return async function createKidProfileThunk(dispatch: AppDispatch) {
    dispatch(setSaving(true));
    try {
      const res = await service.createKidProfile(formData);
      const created = res?.data?.data;
      if (created?._id) {
        dispatch(addKid(created));
      }
      toast.success(res?.data?.message || "Kid profile added");
      dispatch(setSaving(false));
      return true;
    } catch (error: any) {
      dispatch(setSaving(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function updateKidProfile(id: string, formData: FormData) {
  return async function updateKidProfileThunk(dispatch: AppDispatch) {
    dispatch(setSaving(true));
    try {
      const res = await service.updateKidProfile(id, formData);
      const updated = res?.data?.data;
      if (updated?._id) {
        dispatch(replaceKid(updated));
      }
      toast.success(res?.data?.message || "Kid profile updated");
      dispatch(setSaving(false));
      return true;
    } catch (error: any) {
      dispatch(setSaving(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function deleteKidProfile(id: string) {
  return async function deleteKidProfileThunk(dispatch: AppDispatch) {
    try {
      const res = await service.deleteKidProfile(id);
      dispatch(removeKid(id));
      toast.success(res?.data?.message || "Kid profile deleted");
      return true;
    } catch (error: any) {
      errorHandler(error?.response || error);
      return false;
    }
  };
}

