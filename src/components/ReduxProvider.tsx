"use client";

import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { getSettings } from "@/store/settingsSlice";
import { getUserBanners } from "@/store/bannerSlice";
import { getUserCategories } from "@/store/categorySlice";
import { getUserHomePageBuilder } from "@/store/homePageBuilderSlice";
import { getUserTestimonials } from "@/store/testimonialSlice";
import { getUserColors } from "@/store/colorSlice";
import { getUserSizes } from "@/store/sizeSlice";
import { getMyProfile } from "@/store/authSlice";

function AppInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.dispatch(getSettings());
    store.dispatch(getUserBanners());
    store.dispatch(getUserCategories());
    store.dispatch(getUserHomePageBuilder());
    store.dispatch(getUserTestimonials());
    store.dispatch(getUserColors());
    store.dispatch(getUserSizes());
    if (typeof window !== "undefined" && localStorage.getItem("token")) {
      store.dispatch(getMyProfile());
    }
  }, []);

  return <>{children}</>;
}

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AppInitializer>{children}</AppInitializer>
    </Provider>
  );
}
