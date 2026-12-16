
"use client"
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Product } from "@/data/products";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductInfo } from "@/components/product/ProductInfo";
import { VirtualTryOn } from "@/components/product/VirtualTryOn";
import { CompleteTheLook } from "@/components/product/CompleteTheLook";
import { ProductReviews } from "@/components/product/ProductReviews";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { StickyMobileCart } from "@/components/product/StickyMobileCart";
import { getProductBySlug, STATUS } from "@/store/productSlice";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const dispatch = useDispatch<AppDispatch>();
  const productsVar = useSelector((state: RootState) => state.product);
  const [selectedColorName, setSelectedColorName] = useState<string>("");

  useEffect(() => {
    if (slug) {
      dispatch(getProductBySlug(slug));
    }
  }, [dispatch, slug]);

  const apiProduct = productsVar.productDetails;
  const isCurrentProduct = apiProduct?.slug === slug;

  if (
    productsVar.status === STATUS.LOADING ||
    (productsVar.status === STATUS.IDLE && !isCurrentProduct)
  ) {
    return (
      <div className="w-full min-h-screen bg-white">
        <main className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 lg:pt-36 pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-14 items-start">
            {/* Left: Gallery + Virtual Try-On */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex gap-3">
                <div className="hidden sm:flex flex-col gap-3 w-16 shrink-0">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="aspect-square rounded-xl skeleton-shimmer" />
                  ))}
                </div>
                <div className="flex-1 aspect-square rounded-3xl skeleton-shimmer border border-[#E9DFCF]/60" />
              </div>
              <div className="h-24 rounded-2xl skeleton-shimmer border border-[#E9DFCF]/60" />
            </div>

            {/* Right: Product Info */}
            <div className="lg:col-span-6 space-y-5">
              <div className="h-3.5 w-48 rounded-full skeleton-shimmer" />
              <div className="h-3 w-28 rounded-full skeleton-shimmer" />
              <div className="h-10 w-3/4 rounded-xl skeleton-shimmer" />
              <div className="h-4 w-full rounded-full skeleton-shimmer" />
              <div className="h-4 w-2/3 rounded-full skeleton-shimmer" />
              <div className="h-20 w-full rounded-2xl skeleton-shimmer border border-[#E9DFCF]/60" />
              <div className="space-y-2">
                <div className="h-3.5 w-24 rounded-full skeleton-shimmer" />
                <div className="flex gap-2">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="w-8 h-8 rounded-full skeleton-shimmer" />
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3.5 w-32 rounded-full skeleton-shimmer" />
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-12 w-16 rounded-xl skeleton-shimmer" />
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <div className="h-[52px] w-36 rounded-2xl skeleton-shimmer" />
                <div className="h-[52px] flex-1 rounded-2xl skeleton-shimmer" />
                <div className="h-[52px] w-32 rounded-2xl skeleton-shimmer" />
              </div>
              <div className="h-16 w-full rounded-2xl skeleton-shimmer" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!apiProduct || !isCurrentProduct) {
    return (
      <div className="w-full min-h-screen bg-white flex items-center justify-center px-4">
        <p className="text-sm text-[#786C65]">Product not found.</p>
      </div>
    );
  }

  const product: Product = (() => {
    const firstVariant = apiProduct.variants?.[0];
    const firstOpt = firstVariant?.options?.[0];
    const origPrice = Number(firstOpt?.price ?? 0);
    const discPrice = Number(firstOpt?.discountPrice ?? origPrice);
    const pct =
      origPrice > 0 && discPrice < origPrice
        ? Math.round(((origPrice - discPrice) / origPrice) * 100)
        : 0;
    const images = (apiProduct.variants || [])
      .flatMap((v: any) => (v.images || []).map((img: any) => img?.imageUrl))
      .filter(Boolean);
    const sizes = (apiProduct.variants || [])
      .flatMap((v: any) =>
        (v.options || []).map((o: any) => ({
          label: o?.size?.name || "Free Size",
          age: o?.size?.name || "",
          inStock: (o?.stock ?? 1) > 0,
        }))
      )
      .filter((s: any, idx: number, arr: any[]) =>
        arr.findIndex((x) => x.label === s.label) === idx
      );
    const colors = (apiProduct.variants || [])
      .map((v: any) => v?.color)
      .filter(Boolean)
      .map((c: any) => ({
        name: c.name || "Color",
        hex: c.hexCode || "#0D03AE",
      }));

    return {
      id: apiProduct._id || slug,
      slug: apiProduct.slug || slug,
      name: apiProduct.name || "",
      tagline: apiProduct.metaDescription || apiProduct.description || "",
      category:
        apiProduct.subCategory?.[0]?.name ||
        apiProduct.category?.[0]?.name ||
        "",
      gender: "Unisex",
      price: discPrice,
      originalPrice: origPrice,
      discount: pct > 0 ? `${pct}% OFF` : "",
      images,
      sizes,
      colors,
      description: apiProduct.description || "",
      fabric: apiProduct.fabric || "",
      features: [],
      careInstructions: apiProduct.careInstructions
        ? [apiProduct.careInstructions]
        : [],
      inStock: (firstOpt?.stock ?? 1) > 0,
      sku: firstOpt?.sku || "",
      rating: apiProduct.averageRating || 0,
      reviewsCount: apiProduct.totalReviews || 0,
      badge: apiProduct.newArrival ? "New Arrival" : undefined,
      reviews: [],
    };
  })();

  const relatedProducts: Product[] = (apiProduct.relatedProducts || []).map(
    (rp: any, idx: number) => {
      const opt = rp?.variants?.[0]?.options?.[0];
      const orig = Number(opt?.price ?? 0);
      const disc = Number(opt?.discountPrice ?? orig);
      const pct =
        orig > 0 && disc < orig ? Math.round(((orig - disc) / orig) * 100) : 0;
      return {
        ...product,
        id: rp._id || rp.slug || String(idx),
        name: rp.name || "",
        category: rp.subCategory?.[0]?.name || rp.category?.[0]?.name || "",
        price: disc,
        originalPrice: orig,
        discount: pct > 0 ? `${pct}% OFF` : "",
        images: rp?.variants?.[0]?.images?.[0]?.imageUrl
          ? [rp.variants[0].images[0].imageUrl]
          : [],
      };
    }
  );


  return (
    <div className="w-full min-h-screen bg-white">
      {/* Main Content Container with Top Offset for Floating Liquid Glass Header */}
      <main className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 lg:pt-36 pb-48 sm:pb-32 lg:pb-24">
        {/* Top 2-Column Product Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-14 items-start">
          {/* Left Column: Multi-Image Gallery, Reel Video & Virtual Try-On */}
          <div className="lg:col-span-6 xl:col-span-6 lg:sticky lg:top-32 xl:top-36 space-y-4">
            <ProductGallery
              productId={product.id}
              images={(() => {
                const variants = Array.isArray(apiProduct.variants)
                  ? apiProduct.variants
                  : [];
                const activeVariant =
                  variants.find(
                    (v: any) => v?.color?.name === selectedColorName
                  ) || variants[0];
                const variantImages = (activeVariant?.images || [])
                  .map((img: any) => img?.imageUrl)
                  .filter(Boolean);
                return variantImages.length > 0 ? variantImages : product.images;
              })()}
              video={product.video}
              name={product.name}
              badge={product.badge}
              discount={product.discount}
            />
            {/* AI Virtual Try-On Child Simulation Box */}
            <VirtualTryOn product={product} />
          </div>

          {/* Right Column: Product Title, Pricing, Color, Size, and Buy CTA */}
          <div className="lg:col-span-6 xl:col-span-6">
            <ProductInfo
              product={product}
              rawVariants={apiProduct.variants || []}
              onColorChange={setSelectedColorName}
            />
          </div>
        </div>

        {/* Frequently Bought Together / Complete The Look */}
        <CompleteTheLook product={product} />

        {/* Customer Reviews & Testimonial Stage */}
        <ProductReviews
          rating={product.rating}
          reviewsCount={product.reviewsCount}
          reviews={product.reviews}
        />

        {/* Related Products / More You'll Love */}
        <RelatedProducts products={relatedProducts} />

        {/* Dedicated Mobile Spacer to prevent overlap with floating bottom nav */}
        <div className="h-24 lg:hidden" aria-hidden="true" />
      </main>

      {/* Sticky Mobile Add To Bag Bar */}
      <StickyMobileCart product={product} />
    </div>
  );
}
