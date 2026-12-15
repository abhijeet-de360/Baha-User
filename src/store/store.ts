import { configureStore } from "@reduxjs/toolkit";
import loaderReducer from "./loaderSlice";
import settingsReducer from "./settingsSlice";
import blogReducer from "./blogSlice";
import faqReducer from "./faqSlice";
import bannerReducer from "./bannerSlice";
import categoryReducer from "./categorySlice";
import newsletterReducer from "./newsletterSlice";
import contactUsReducer from "./contactUsSlice";
import homePageBuilderReducer from "./homePageBuilderSlice";
import testimonialReducer from "./testimonialSlice";
import productReducer from "./productSlice";
import colorReducer from "./colorSlice";
import sizeReducer from "./sizeSlice";
import reelReducer from "./reelSlice";
import authReducer from "./authSlice";
import cartReducer from "./cartSlice";
import addressReducer from "./addressSlice";
import kidsProfileReducer from "./kidsProfileSlice";
import wishlistReducer from "./wishlistSlice";
import couponReducer from "./couponSlice";
import orderReducer from "./orderSlice";

export const store = configureStore({
  reducer: {
    loader: loaderReducer,
    settings: settingsReducer,
    blog: blogReducer,
    faq: faqReducer,
    banner: bannerReducer,
    category: categoryReducer,
    newsletter: newsletterReducer,
    contactUs: contactUsReducer,
    homePageBuilder: homePageBuilderReducer,
    testimonial: testimonialReducer,
    product: productReducer,
    color: colorReducer,
    size: sizeReducer,
    reel: reelReducer,
    auth: authReducer,
    cart: cartReducer,
    address: addressReducer,
    kidsProfile: kidsProfileReducer,
    wishlist: wishlistReducer,
    coupon: couponReducer,
    order: orderReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
