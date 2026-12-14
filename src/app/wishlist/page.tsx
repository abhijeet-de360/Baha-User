"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ShoppingBag, Trash2, ArrowRight, Sparkles, Loader2, X } from "lucide-react";
import type { AppDispatch, RootState } from "@/store/store";
import { removeFromWishlist, STATUS as WISHLIST_STATUS } from "@/store/wishlistSlice";
import { addToCart } from "@/store/cartSlice";
import { useScrollLock } from "@/lib/scroll-lock";

interface WishlistItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  discount: string;
  image: string;
  size: string;
  inStock: boolean;
  link: string;
}

export default function WishlistPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items: rawItems, status } = useSelector((state: RootState) => state.wishlist);
  const [movedId, setMovedId] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<WishlistItem | null>(null);
  const [removing, setRemoving] = useState(false);

  useScrollLock(Boolean(deletingItem));

  const items: WishlistItem[] = rawItems.map((p: any) => {
    const firstOpt = p?.variants?.[0]?.options?.[0];
    const origPrice = Number(firstOpt?.price ?? 0);
    const discPrice = Number(firstOpt?.discountPrice ?? origPrice);
    const pct =
      origPrice > 0 && discPrice < origPrice
        ? Math.round(((origPrice - discPrice) / origPrice) * 100)
        : 0;
    return {
      id: String(p?._id || ""),
      name: p?.name || "",
      category: p?.subCategory?.[0]?.name || p?.category?.[0]?.name || "",
      price: discPrice,
      originalPrice: origPrice,
      discount: pct > 0 ? `${pct}% OFF` : "",
      image: p?.variants?.[0]?.images?.[0]?.imageUrl || "",
      size: firstOpt?.size?.name || "Free Size",
      inStock: (firstOpt?.stock ?? 1) > 0,
      link: `/products/${p?.slug || p?._id}`,
    };
  });

  const isLoading = status === WISHLIST_STATUS.LOADING && items.length === 0;

  const handleConfirmRemove = async () => {
    if (!deletingItem || removing) return;
    setRemoving(true);
    await dispatch(removeFromWishlist(deletingItem.id));
    setRemoving(false);
    setDeletingItem(null);
  };

  const handleMoveToCart = async (item: WishlistItem) => {
    setMovedId(item.id);
    const ok = await dispatch(
      addToCart({
        productId: item.id,
        variant: item.size,
        quantity: 1,
        price: item.price,
        mrp: item.originalPrice,
      })
    );
    if (ok) {
      await dispatch(removeFromWishlist(item.id));
    }
    setMovedId(null);
  };

  const handleMoveAllToCart = async () => {
    for (const item of items) {
      if (item.inStock) {
        await handleMoveToCart(item);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#fffcf6] text-[#292240] pt-24 sm:pt-28 pb-48 sm:pb-32 lg:pb-20 px-4 sm:px-6 lg:px-12 select-none">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-6 text-xs sm:text-sm text-[#786C65] flex items-center gap-2">
          <Link href="/" className="hover:text-[#0D03AE] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#0D03AE] font-medium">My Wishlist</span>
        </nav>

        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7DEC8] pb-6">
          <div>
            <h1 className="font-primary text-3xl sm:text-4xl md:text-5xl text-[#0D03AE] flex items-center gap-3">
              <span>My Wishlist</span>
              <span className="text-xl sm:text-2xl text-[#786C65] font-normal">
                ({items.length} {items.length === 1 ? "item" : "items"})
              </span>
            </h1>
          </div>

          {items.length > 0 && (
            <button
              onClick={handleMoveAllToCart}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#0D03AE] hover:bg-[#090280] text-white font-primary text-base shadow-sm transition-all active:scale-95 self-start sm:self-auto"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Move All to Bag</span>
            </button>
          )}
        </div>

        {/* Loading / Empty State / Grid */}
        {isLoading ? (
          <div className="py-20 flex items-center justify-center gap-2 text-sm text-[#786C65]">
            <Loader2 className="w-5 h-5 animate-spin text-[#0D03AE]" />
            <span>Loading your wishlist...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center max-w-md mx-auto">
            <div className="w-20 h-20 rounded-full bg-[#FFE4CF] text-[#DC5513] flex items-center justify-center mb-5 shadow-xs">
              <Heart className="w-9 h-9" />
            </div>
            <h2 className="font-primary text-2xl sm:text-3xl text-[#0D03AE]">
              Your wishlist is currently empty!
            </h2>
            <p className="mt-2 text-sm text-[#786C65] leading-relaxed">
              Found something darling for your little one? Tap the heart icon on any outfit to save it here for later.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#0D03AE] hover:bg-[#090280] text-white font-primary text-lg shadow-md transition-all active:scale-95"
            >
              <span>Explore Collections</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          /* Products Grid (Responsive 2/3/4/5 columns) */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className={`group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E7DEC8] shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${
                  movedId === item.id ? "opacity-50 scale-95 pointer-events-none" : ""
                }`}
              >
                {/* Product Photo Container */}
                <div className="relative aspect-square w-full bg-[#f8f6f0] overflow-hidden">
                  <Link href={item.link} className="block w-full h-full">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>

                  {/* Remove Button (Top-Right) */}
                  <button
                    onClick={() => setDeletingItem(item)}
                    aria-label="Remove item"
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs text-neutral-500 hover:text-red-600 hover:bg-white flex items-center justify-center transition-all shadow-xs cursor-pointer z-10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Discount Badge */}
                  {item.discount && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#DC5513] text-white text-[10px] sm:text-xs font-bold tracking-wide shadow-2xs">
                      {item.discount}
                    </span>
                  )}

                  {/* Out of Stock Overlay */}
                  {!item.inStock && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center z-10">
                      <span className="px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium tracking-wide">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Details Container */}
                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="font-jost text-[11px] sm:text-xs text-[#DC5513] font-medium leading-none">
                      {item.category}
                    </span>
                    <Link href={item.link}>
                      <h3 className="font-primary text-sm sm:text-base text-neutral-900 font-semibold mt-1 leading-snug line-clamp-2 hover:text-[#0D03AE] transition-colors">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="mt-1 text-xs text-[#786C65]">
                      Size: <span className="font-semibold text-neutral-800">{item.size}</span>
                    </p>
                  </div>

                  {/* Price & Action Button */}
                  <div className="mt-3 pt-3 border-t border-[#F2ECE1] flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-sm sm:text-base font-bold text-neutral-900">
                        ₹{item.price}
                      </span>
                      <span className="text-xs text-neutral-400 line-through">
                        ₹{item.originalPrice}
                      </span>
                    </div>

                    <button
                      onClick={() => handleMoveToCart(item)}
                      disabled={!item.inStock || movedId === item.id}
                      className="px-3 sm:px-3.5 py-1.5 rounded-full bg-[#0D03AE] hover:bg-[#090280] disabled:bg-neutral-300 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs cursor-pointer"
                    >
                      {movedId === item.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ShoppingBag className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden sm:inline">Add to Bag</span>
                      <span className="sm:hidden">Add</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Dedicated Mobile Spacer to prevent overlap with floating bottom nav */}
        <div className="h-24 lg:hidden" aria-hidden="true" />
      </div>

      {/* Remove Wishlist Item Confirmation Modal */}
      {deletingItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-md bg-[#FFFBF0] border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setDeletingItem(null)}
              disabled={removing}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Remove from Wishlist?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingItem.name}</strong> from your
              wishlist?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={removing}
                onClick={() => setDeletingItem(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removing}
                onClick={handleConfirmRemove}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {removing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Removing...</span>
                  </>
                ) : (
                  <span>Remove</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
