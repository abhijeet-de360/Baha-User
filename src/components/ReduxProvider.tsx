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
import { getCart } from "@/store/cartSlice";
import { localService } from "@/shared/_session/local";

function AppInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.dispatch(getSettings());
    store.dispatch(getUserBanners());
    store.dispatch(getUserCategories());
    store.dispatch(getUserHomePageBuilder());
    store.dispatch(getUserTestimonials());
    if (typeof window !== "undefined" && localService.get("token")) {
      store.dispatch(getMyProfile());
      store.dispatch(getCart());
    }
    store.dispatch(getUserColors());
    store.dispatch(getUserSizes());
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
