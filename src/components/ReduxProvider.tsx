"use client";

import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { getSettings } from "@/store/settingsSlice";
import { getUserBanners } from "@/store/bannerSlice";
import { getUserCategories } from "@/store/categorySlice";

function AppInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.dispatch(getSettings());
    store.dispatch(getUserBanners());
    store.dispatch(getUserCategories());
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
