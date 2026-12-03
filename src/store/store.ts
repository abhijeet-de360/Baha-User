import { configureStore } from "@reduxjs/toolkit";
import loaderReducer from "./loaderSlice";
import settingsReducer from "./settingsSlice";
import blogReducer from "./blogSlice";
import faqReducer from "./faqSlice";
import bannerReducer from "./bannerSlice";
import categoryReducer from "./categorySlice";

export const store = configureStore({
  reducer: {
    loader: loaderReducer,
    settings: settingsReducer,
    blog: blogReducer,
    faq: faqReducer,
    banner: bannerReducer,
    category: categoryReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
