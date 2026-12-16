"use client";

import React, { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import {
  incrementCartItem,
  decrementCartItem,
  removeFromCart,
  STATUS,
} from "@/store/cartSlice";
import { setAppliedCoupon, type UserCoupon } from "@/store/couponSlice";
import { toast } from "sonner";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Sparkles,
  Tag,
  ArrowRight,
  CheckCircle2,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useScrollLock } from "@/lib/scroll-lock";

export interface CartItem {
  id: string;
  name: string;
  category: string;
  size: string;
  color: string;
  colorHex?: string;
  price: number;
  originalPrice: number;
  image: string;
  quantity: number;
}

export default function CartPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { cart, status, updatingItem } = useSelector((state: RootState) => state.cart);
  const { coupons, appliedCoupon } = useSelector((state: RootState) => state.coupon);

  const items: CartItem[] = (cart?.items || []).map((item: any) => {
    const p = item?.product || {};
    const variants = Array.isArray(p?.variants) ? p.variants : [];
    const matchedVariant =
      variants.find((v: any) => String(v._id) === String(item.variantId)) ||
      variants[0];
    const options = Array.isArray(matchedVariant?.options)
      ? matchedVariant.options
      : [];
    const matchedOption =
      options.find((opt: any) => String(opt._id) === String(item.optionId)) ||
      options[0];
    return {
      id: `${p._id || item.product}__${item.optionId || item.variant || ""}`,
      name: p.name || "Product",
      category: "",
      size: matchedOption?.size?.name || item.variant || "Free Size",
      color: matchedVariant?.color?.name || "",
      colorHex: matchedVariant?.color?.hexCode || "",
      price: Number(item.price ?? 0),
      originalPrice: Number(item.mrp ?? item.price ?? 0),
      image:
        matchedVariant?.images?.[0]?.imageUrl ||
        p?.variants?.[0]?.images?.[0]?.imageUrl ||
        "/assets/temp/pr1.webp",
      quantity: Number(item.quantity ?? 1),
    };
  });

  const [promoCode, setPromoCode] = useState(appliedCoupon?.code || "");
  const promoApplied = Boolean(appliedCoupon);

  const updateQuantity = (id: string, delta: number) => {
    const found = items.find((item) => item.id === id);
    if (!found) return;
    const [productId, variant] = id.split("__");
    if (delta > 0) {
      dispatch(
        incrementCartItem({
          productId,
          variant,
          currentQuantity: found.quantity,
        })
      );
    } else {
      dispatch(
        decrementCartItem({
          productId,
          variant,
          currentQuantity: found.quantity,
        })
      );
    }
  };

  const [deletingCartItem, setDeletingCartItem] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [removingItem, setRemovingItem] = useState(false);
  const couponsScrollRef = useRef<HTMLDivElement>(null);

  useScrollLock(Boolean(deletingCartItem));

  const handleConfirmRemove = async () => {
    if (!deletingCartItem || removingItem) return;
    setRemovingItem(true);
    const [productId, variant] = deletingCartItem.id.split("__");
    await dispatch(removeFromCart({ productId, variant }));
    setRemovingItem(false);
    setDeletingCartItem(null);
  };

  if ((status === STATUS.LOADING || status === STATUS.IDLE) && !cart) {
    return (
      <div className="min-h-screen bg-[#FFFCF6] pt-28 sm:pt-32 pb-24 px-4 sm:px-6 lg:px-10">
        <div className="w-full max-w-[1600px] mx-auto space-y-6" aria-label="Loading cart">
          <div className="space-y-3 border-b border-[#E9DFCF] pb-5">
            <div className="h-6 w-36 rounded-full skeleton-shimmer" />
            <div className="h-10 w-64 rounded-xl skeleton-shimmer" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <div className="h-16 rounded-2xl skeleton-shimmer border border-[#E9DFCF]/60" />
              {[1, 2].map((n) => (
                <div key={n} className="h-28 rounded-2xl skeleton-shimmer border border-[#E9DFCF]/60" />
              ))}
            </div>
            <div className="lg:col-span-5 space-y-4">
              <div className="h-28 rounded-2xl skeleton-shimmer border border-[#E9DFCF]/60" />
              <div className="h-72 rounded-3xl skeleton-shimmer border border-[#E9DFCF]/60" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const originalSubtotal = items.reduce(
    (acc, item) => acc + item.originalPrice * item.quantity,
    0
  );

  const freeShippingThreshold = 499;
  const remainingForFreeShipping = Math.max(
    0,
    freeShippingThreshold - subtotal
  );
  const progressToFreeShipping = Math.min(
    100,
    (subtotal / freeShippingThreshold) * 100
  );
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 79;
  const promoDiscount = (() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.minOrderSpend > 0 && subtotal < appliedCoupon.minOrderSpend) return 0;
    if (appliedCoupon.discountType === "percentage") {
      const pctDiscount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
      return appliedCoupon.maxCapDiscount && appliedCoupon.maxCapDiscount > 0
        ? Math.min(pctDiscount, appliedCoupon.maxCapDiscount)
        : pctDiscount;
    }
    if (appliedCoupon.discountType === "fixed") {
      return appliedCoupon.discountValue;
    }
    if (appliedCoupon.discountType === "freeShipping") {
      return shippingFee;
    }
    return 0;
  })();
  const grandTotal = Math.max(0, subtotal - promoDiscount + shippingFee);
  const savings = originalSubtotal - subtotal + promoDiscount;

  const applyCouponByCode = (rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    const matched = coupons.find((c) => c.code.toUpperCase() === normalized);
    if (!matched) {
      toast.error("Invalid or expired coupon code");
      return;
    }
    if (matched.minOrderSpend > 0 && subtotal < matched.minOrderSpend) {
      toast.error(`Minimum order of ₹${matched.minOrderSpend} required for ${matched.code}`);
      return;
    }
    let discount = 0;
    if (matched.discountType === "percentage") {
      discount = Math.round((subtotal * matched.discountValue) / 100);
      if (matched.maxCapDiscount && matched.maxCapDiscount > 0) {
        discount = Math.min(discount, matched.maxCapDiscount);
      }
    } else if (matched.discountType === "fixed") {
      discount = matched.discountValue;
    } else if (matched.discountType === "freeShipping") {
      discount = shippingFee;
    }
    setPromoCode(matched.code);
    dispatch(setAppliedCoupon(matched));
    toast.success(`Coupon '${matched.code}' applied (-₹${discount})`);
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    applyCouponByCode(promoCode);
  };

  return (
    <div className="min-h-screen bg-[#fffcf6] text-[#292240] pt-24 sm:pt-28 pb-48 sm:pb-32 lg:pb-20 px-4 sm:px-6 lg:px-12 select-none">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Breadcrumb Navigation */}
        <nav className="mb-6 text-xs sm:text-sm text-[#786C65] flex items-center gap-2">
          <Link href="/" className="hover:text-[#0D03AE] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#0D03AE] font-medium">Shopping Bag</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7DEC8] pb-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EDE5FA] text-[#0D03AE] text-xs sm:text-sm font-semibold mb-2">
              <ShoppingBag className="w-4 h-4" />
              <span>Review Your Outfits</span>
            </div>
            <h1 className="font-primary text-3xl sm:text-4xl md:text-5xl text-[#0D03AE] flex items-center gap-3">
              <span>Shopping Bag</span>
              <span className="text-xl sm:text-2xl text-[#786C65] font-normal">
                ({items.length} {items.length === 1 ? "item" : "items"})
              </span>
            </h1>
          </div>

          <Link
            href="/orders"
            className="text-xs sm:text-sm font-semibold text-[#DC5513] hover:underline self-start sm:self-auto"
          >
            View Past Orders &rarr;
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center max-w-md mx-auto">
            <div className="w-20 h-20 rounded-full bg-[#FFE4CF] text-[#DC5513] flex items-center justify-center mx-auto mb-5 shadow-xs">
              <ShoppingBag className="w-9 h-9" />
            </div>
            <h2 className="font-primary text-2xl sm:text-3xl text-[#0D03AE]">
              Your bag is currently empty!
            </h2>
            <p className="mt-2 text-sm text-[#786C65] leading-relaxed">
              Looks like you haven&apos;t added any adorable baby outfits yet!
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#0D03AE] hover:bg-[#090280] text-white font-primary text-lg shadow-md transition-all active:scale-95"
            >
              <span>Explore Baby Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Items Column (Span 7) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Free Delivery Bar */}
              <div className="bg-[#FFFBF0] rounded-2xl p-4 border border-[#E7DEC8]">
                <div className="flex items-center justify-between text-xs font-bold text-[#793A20] mb-2">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#DC5513]" />
                    {remainingForFreeShipping > 0
                      ? `Add ₹${remainingForFreeShipping} more for FREE shipping!`
                      : "🎉 Congratulations! You unlocked FREE shipping!"}
                  </span>
                  <span>{Math.round(progressToFreeShipping)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/5 overflow-hidden">
                  <div
                    className="h-full bg-[#DC5513] rounded-full transition-all duration-500"
                    style={{ width: `${progressToFreeShipping}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="border border-[#E7DEC8] rounded-3xl bg-[#FFFBF0]/60 divide-y divide-[#E7DEC8] overflow-hidden">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-[#FAF8E8] shrink-0 border border-[#E7DEC8]">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] font-jost text-[#DC5513] font-medium leading-none">
                          {item.category}
                        </span>
                        <h4 className="font-primary text-base sm:text-lg text-neutral-900 font-semibold mt-0.5">
                          {item.name}
                        </h4>
                        <p className="text-xs text-[#786C65] mt-1 flex items-center gap-1.5">
                          <span>
                            Size: <strong className="text-neutral-800">{item.size}</strong>
                          </span>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1">
                            Color:{" "}
                            {item.colorHex ? (
                              <span
                                className="inline-block w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                                style={{ backgroundColor: item.colorHex }}
                                title={item.color}
                              />
                            ) : (
                              <strong className="text-neutral-800">{item.color}</strong>
                            )}
                          </span>
                        </p>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="font-bold text-sm sm:text-base text-neutral-900">
                            ₹{item.price}
                          </span>
                          <span className="text-xs text-neutral-400 line-through">
                            ₹{item.originalPrice}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Selector & Remove */}
                    <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0">
                      <div className="flex items-center gap-3 bg-[#FAF8E8] rounded-full px-3 py-1.5 border border-[#E7DEC8]">
                        <button
                          type="button"
                          disabled={updatingItem?.key === item.id}
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-1 hover:text-[#DC5513] text-neutral-700 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {updatingItem?.key === item.id ? (
                            <span className="block w-3.5 h-3.5 rounded-full bg-[#E9DFCF] animate-pulse" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="font-bold text-sm text-neutral-900 min-w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={updatingItem?.key === item.id}
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-1 hover:text-[#0D03AE] text-neutral-700 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {updatingItem?.key === item.id ? (
                            <span className="block w-3.5 h-3.5 rounded-full bg-[#E9DFCF] animate-pulse" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setDeletingCartItem({ id: item.id, name: item.name })
                        }
                        className="p-2 rounded-full hover:bg-rose-50 text-neutral-400 hover:text-rose-600 transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Summary Column (Span 5) */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
              {/* Promo Code Card */}
              <div className="border border-[#E7DEC8] rounded-3xl p-6 bg-[#FFFBF0]/60 space-y-3">
                <h3 className="font-primary text-lg text-neutral-900 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#DC5513]" />
                  <span>Coupons &amp; Offers</span>
                </h3>
                <form onSubmit={handleApplyPromo} suppressHydrationWarning className="flex gap-2">
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code (e.g. BAHA50)"
                    className="flex-1 bg-[#FAF8E8] border border-[#E7DEC8] rounded-2xl px-3.5 py-2.5 text-xs uppercase font-bold text-neutral-900 placeholder:text-neutral-400 placeholder:normal-case placeholder:font-normal outline-none focus:border-[#0D03AE]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-2xl bg-[#0D03AE] text-white hover:bg-[#090280] text-xs font-primary shadow-xs transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoApplied && (
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 mt-2">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Code &apos;{(appliedCoupon?.code || promoCode).toUpperCase()}&apos; applied (-₹{promoDiscount})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPromoCode("");
                        dispatch(setAppliedCoupon(null));
                      }}
                      className="text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Available Coupons List */}
                {coupons.length > 0 && (
                  <div className="pt-3 border-t border-[#E7DEC8]/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#786C65]">
                        Available Coupons ({coupons.length})
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            couponsScrollRef.current?.scrollBy({ left: -250, behavior: "smooth" })
                          }
                          aria-label="Scroll coupons left"
                          className="w-6 h-6 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-[#0D03AE] hover:border-[#0D03AE]/40 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            couponsScrollRef.current?.scrollBy({ left: 250, behavior: "smooth" })
                          }
                          aria-label="Scroll coupons right"
                          className="w-6 h-6 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-[#0D03AE] hover:border-[#0D03AE]/40 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div
                      ref={couponsScrollRef}
                      data-lenis-prevent="true"
                      className="coupons-scrollbar flex gap-3 overflow-x-auto pb-2.5 snap-x snap-mandatory"
                    >
                      {[...coupons]
                        .sort((a, b) => {
                          const aEligible = !a.minOrderSpend || subtotal >= a.minOrderSpend ? 1 : 0;
                          const bEligible = !b.minOrderSpend || subtotal >= b.minOrderSpend ? 1 : 0;
                          return bEligible - aEligible;
                        })
                        .map((coupon: UserCoupon) => {
                        const isApplied =
                          promoApplied &&
                          appliedCoupon?.code?.toUpperCase() === coupon.code.toUpperCase();
                        const meetsMinSpend =
                          !coupon.minOrderSpend || subtotal >= coupon.minOrderSpend;
                        const isEligible = meetsMinSpend;
                        const offerText =
                          coupon.discountType === "percentage"
                            ? `${coupon.discountValue}% OFF${
                                coupon.maxCapDiscount
                                  ? ` (up to ₹${coupon.maxCapDiscount})`
                                  : ""
                              }`
                            : coupon.discountType === "freeShipping"
                            ? "FREE SHIPPING"
                            : `₹${coupon.discountValue} OFF`;

                        return (
                          <div
                            key={coupon._id}
                            className={`min-w-[235px] max-w-[235px] shrink-0 snap-start p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                              isApplied
                                ? "bg-emerald-50/70 border-emerald-300"
                                : !isEligible
                                ? "bg-[#FAF8E8]/60 border-[#E7DEC8]/70 opacity-65"
                                : "bg-[#FAF8E8] border-[#E7DEC8]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-white border border-dashed border-[#DC5513]/60 text-[11px] font-bold text-[#DC5513] tracking-wider">
                                  {coupon.code}
                                </span>
                                <button
                                  type="button"
                                  disabled={isApplied || !isEligible}
                                  onClick={() => applyCouponByCode(coupon.code)}
                                  className={`px-3 py-1 rounded-xl text-[11px] font-bold shrink-0 transition-colors ${
                                    isApplied
                                      ? "bg-emerald-600 text-white cursor-default"
                                      : !isEligible
                                      ? "bg-neutral-300 text-neutral-500 cursor-not-allowed"
                                      : "bg-[#0D03AE] text-white hover:bg-[#DC5513] cursor-pointer"
                                  }`}
                                >
                                  {isApplied ? "Applied" : "Apply"}
                                </button>
                              </div>
                              <p className="text-xs font-bold text-neutral-900 mt-2">
                                {offerText}
                              </p>
                              {coupon.description && (
                                <p className="text-[11px] text-[#786C65] mt-1 line-clamp-2 leading-snug">
                                  {coupon.description}
                                </p>
                              )}
                            </div>

                            {coupon.minOrderSpend > 0 && (
                              <p className="text-[10px] text-neutral-500 pt-2 border-t border-[#E7DEC8]/60">
                                Min. spend ₹{coupon.minOrderSpend}
                                {!meetsMinSpend &&
                                  ` • Add ₹${coupon.minOrderSpend - subtotal} more`}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Order Summary */}
              <div className="border border-[#E7DEC8] rounded-3xl p-6 sm:p-7 bg-[#FFFBF0]/60 space-y-4">
                <h3 className="font-primary text-xl sm:text-2xl text-[#0D03AE] pb-3 border-b border-[#E7DEC8]">
                  Order Summary
                </h3>

                <div className="space-y-2.5 text-xs sm:text-sm text-[#4A4458]">
                  <div className="flex justify-between">
                    <span>Bag Total (MRP)</span>
                    <span className="line-through text-neutral-400">₹{originalSubtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discounted Price</span>
                    <span className="font-semibold text-neutral-900">₹{subtotal}</span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Promo Coupon Discount</span>
                      <span>-₹{promoDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated Shipping</span>
                    <span>
                      {shippingFee === 0 ? (
                        <strong className="text-emerald-700 font-bold">FREE</strong>
                      ) : (
                        `₹${shippingFee}`
                      )}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E7DEC8] flex items-baseline justify-between">
                  <div>
                    <span className="font-bold text-sm text-neutral-900 block">Grand Total</span>
                    <span className="text-[11px] text-emerald-700 font-bold">
                      You save ₹{savings} total!
                    </span>
                  </div>
                  <span className="font-black text-2xl text-[#0D03AE]">₹{grandTotal}</span>
                </div>

                <Link
                  href="/checkout"
                  className="w-full py-4 rounded-full bg-[#0D03AE] hover:bg-[#090280] text-white font-primary text-lg sm:text-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-[#786C65] text-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>100% Secure Checkout &bull; Free 7-Day Easy Returns</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Mobile Spacer to prevent overlap with floating bottom nav */}
        <div className="h-24 lg:hidden" aria-hidden="true" />
      </div>

      {/* Remove Cart Item Confirmation Modal */}
      {deletingCartItem && (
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
              onClick={() => setDeletingCartItem(null)}
              disabled={removingItem}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-primary text-2xl text-neutral-900 text-center">
              Remove from Bag?
            </h3>
            <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-neutral-900">{deletingCartItem.name}</strong> from your
              shopping bag?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={removingItem}
                onClick={() => setDeletingCartItem(null)}
                className="w-1/2 py-2.5 rounded-full border border-[#E7DEC8] bg-[#FAF8E8] text-xs font-bold text-neutral-700 hover:bg-[#FFFBF0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removingItem}
                onClick={handleConfirmRemove}
                className="w-1/2 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
              >
                {removingItem ? (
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
