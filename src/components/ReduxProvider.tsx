"use client";

import React, { useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, type AppDispatch, type RootState } from "@/store/store";
import { getSettings } from "@/store/settingsSlice";
import { getUserBanners } from "@/store/bannerSlice";
import { getUserCategories } from "@/store/categorySlice";
import { getUserHomePageBuilder } from "@/store/homePageBuilderSlice";
import { getUserTestimonials } from "@/store/testimonialSlice";
import { getUserColors } from "@/store/colorSlice";
import { getUserSizes } from "@/store/sizeSlice";
import { getMyProfile, logout, setLoginModalOpen } from "@/store/authSlice";
import { getCart } from "@/store/cartSlice";
import { getWishlist } from "@/store/wishlistSlice";
import { getAllCoupons } from "@/store/couponSlice";
import { getAddresses } from "@/store/addressSlice";
import { localService } from "@/shared/_session/local";
import { LoginModal } from "@/components/auth/LoginModal";
import { getUserReels } from "@/store/reelSlice";

function AppInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch<AppDispatch>();
  const loginModalOpen = useSelector((state: RootState) => state.auth.loginModalOpen);

  useEffect(() => {
    store.dispatch(getSettings());
    store.dispatch(getUserBanners());
    store.dispatch(getUserCategories());
    store.dispatch(getUserHomePageBuilder());
    store.dispatch(getUserTestimonials());
    if (typeof window !== "undefined" && localService.get("token")) {
      store.dispatch(getMyProfile());
      store.dispatch(getCart());
      store.dispatch(getWishlist());
      store.dispatch(getAddresses());
    }
    store.dispatch(getUserColors());
    store.dispatch(getUserSizes());
    store.dispatch(getAllCoupons());
    store.dispatch(getUserReels());


    const handleUnauthorized = () => {
      dispatch(logout());
      dispatch(setLoginModalOpen(true));
    };

    window.addEventListener("baha:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("baha:unauthorized", handleUnauthorized);
  }, [dispatch]);

  return (
    <>
      {children}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => dispatch(setLoginModalOpen(false))}
      />
    </>
  );
}

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AppInitializer>{children}</AppInitializer>
    </Provider>
  );
}
