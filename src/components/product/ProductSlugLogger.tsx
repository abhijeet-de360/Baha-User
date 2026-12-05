"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { getProductBySlug } from "@/store/productSlice";

export function ProductSlugLogger({ slug }: { slug: string }) {
  const dispatch = useDispatch<AppDispatch>();
  const productState = useSelector((state: RootState) => state.product);

  useEffect(() => {
    if (slug) {
      dispatch(getProductBySlug(slug));
    }
  }, [dispatch, slug]);

  useEffect(() => {
    if (productState.productDetails) {
      console.log("Product details from slice:", productState.productDetails);
    }
  }, [productState.productDetails]);

  return null;
}
