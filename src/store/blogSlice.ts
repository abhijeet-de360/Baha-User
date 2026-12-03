import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type BlogStatus = (typeof STATUS)[keyof typeof STATUS];

export interface BlogItem {
  _id: string;
  title: string;
  slug?: string;
  content?: string;
  image?: string;
  createdAt?: string;
}

interface BlogState {
  blogs: BlogItem[];
  status: BlogStatus;
}

const initialState: BlogState = {
  blogs: [],
  status: STATUS.IDLE,
};

const blogSlice = createSlice({
  name: "blog",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<BlogStatus>) => {
      state.status = action.payload;
    },
    setBlogs: (state, action: PayloadAction<BlogItem[]>) => {
      state.blogs = action.payload;
    },
  },
});

export const { setStatus, setBlogs } = blogSlice.actions;
export default blogSlice.reducer;

export function getUserBlogs() {
  return async function getUserBlogsThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      await service.getAllBlogs().then(
        (res: any) => {
          const list = res?.data?.blogs ?? res?.data?.data ?? res?.data ?? [];
          dispatch(setBlogs(Array.isArray(list) ? list : []));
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
