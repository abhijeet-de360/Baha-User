"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { getOrderById, STATUS as ORDER_STATUS } from "@/store/orderSlice";
import {
  CheckCircle2,
  Sparkles,
  Truck,
  MapPin,
  Calendar,
  CreditCard,
  ArrowRight,
  ShoppingBag,
  Download,
  Share2,
} from "lucide-react";

const ORDER_ITEMS = [
  {
    id: 1,
    name: "Nap-Bottom One-Piece (Cherry Garden)",
    category: "Little Girl",
    size: "3-6M",
    qty: 1,
    price: 249,
    originalPrice: 499,
    image: "/assets/temp/pr1.webp",
  },
  {
    id: 2,
    name: "Pink Bunny Bow Fluffy Dress Set",
    category: "Little Girl",
    size: "6-12M",
    qty: 1,
    price: 249,
    originalPrice: 499,
    image: "/assets/temp/pr2.webp",
  },
  {
    id: 3,
    name: "Teddy Bear Cotton Pajama Pants",
    category: "Unisex Wear",
    size: "12-18M",
    qty: 1,
    price: 249,
    originalPrice: 499,
    image: "/assets/temp/pr3.webp",
  },
];

function OrderConfirmationSkeleton() {
  return (
    <div className="w-full max-w-[1200px] mx-auto space-y-8" aria-label="Loading order confirmation">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="w-24 h-24 rounded-full skeleton-shimmer mx-auto" />
        <div className="h-7 w-52 rounded-full skeleton-shimmer mx-auto" />
        <div className="h-10 w-3/4 rounded-xl skeleton-shimmer mx-auto" />
        <div className="h-4 w-full rounded-full skeleton-shimmer mx-auto" />
        <div className="flex justify-center gap-3 pt-2">
          <div className="h-11 w-40 rounded-full skeleton-shimmer" />
          <div className="h-11 w-40 rounded-full skeleton-shimmer" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7 border border-[#E7DEC8] rounded-3xl p-6 sm:p-8 bg-[#FFFBF0]/60 space-y-6">
          <div className="h-7 w-48 rounded-xl skeleton-shimmer" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-32 rounded-2xl skeleton-shimmer" />
            <div className="space-y-3">
              <div className="h-20 rounded-2xl skeleton-shimmer" />
              <div className="h-20 rounded-2xl skeleton-shimmer" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="h-14 rounded-xl skeleton-shimmer" />
            <div className="h-14 rounded-xl skeleton-shimmer" />
            <div className="h-14 rounded-xl skeleton-shimmer" />
          </div>
        </div>
        <div className="lg:col-span-5 border border-[#E7DEC8] rounded-3xl p-6 sm:p-7 bg-[#FFFBF0]/60 space-y-5">
          <div className="h-7 w-44 rounded-xl skeleton-shimmer" />
          <div className="space-y-3.5">
            {[1, 2].map((n) => (
              <div key={n} className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl skeleton-shimmer shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                  <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                </div>
                <div className="h-4 w-12 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
          <div className="border-t border-[#E7DEC8] pt-4 space-y-2.5">
            <div className="h-4 w-full rounded skeleton-shimmer" />
            <div className="h-4 w-full rounded skeleton-shimmer" />
            <div className="h-6 w-full rounded skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch<AppDispatch>();
  const { currentOrder, status: orderStatus } = useSelector(
    (state: RootState) => state.order
  );
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      router.replace("/");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [router]);
  const orderIdParam = searchParams.get("orderId") || "";

  useEffect(() => {
    if (
      orderIdParam &&
      (!currentOrder || currentOrder.orderNumber !== orderIdParam)
    ) {
      dispatch(getOrderById(orderIdParam));
    }
  }, [dispatch, orderIdParam, currentOrder]);

  if (!mounted || (orderStatus === ORDER_STATUS.LOADING && !currentOrder)) {
    return <OrderConfirmationSkeleton />;
  }

  const orderId = currentOrder?.orderNumber || orderIdParam;
  const paymentMethod = (
    currentOrder?.paymentMethod ||
    searchParams.get("payment") ||
    "ONLINE"
  ).toUpperCase();
  const totalAmount = currentOrder?.totalAmount ?? searchParams.get("amount") ?? "0";
  const shippingAddr = currentOrder?.shippingAddress;
  const orderItems = (currentOrder?.items || []).map((item: any, idx: number) => {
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
      id: p?._id || item?._id || idx,
      name: p?.name || "Ordered Item",
      size: matchedOption?.size?.name || item?.size || "Free Size",
      color: matchedVariant?.color?.name || "",
      colorHex: matchedVariant?.color?.hexCode || "",
      qty: Number(item?.quantity ?? 1),
      price: Number(matchedOption?.discountPrice ?? matchedOption?.price ?? 0),
      image:
        matchedVariant?.images?.[0]?.imageUrl ||
        p?.variants?.[0]?.images?.[0]?.imageUrl ||
        "/assets/temp/pr1.webp",
    };
  });

  return (
    <div className="w-full max-w-[1200px] mx-auto space-y-8">
      {/* Hero Success Banner */}
      <div className="flex flex-col items-center text-center space-y-4 max-w-2xl mx-auto">
        <div className="relative inline-flex items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-[#E8EEDC] text-[#596F3D] flex items-center justify-center shadow-xs animate-in zoom-in-75 duration-300">
            <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
          </div>
          <span className="absolute -top-1 -right-1 flex h-6 w-6">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0D03AE] opacity-60"></span>
            <span className="relative inline-flex rounded-full h-6 w-6 bg-[#0D03AE] items-center justify-center text-white">
              <Sparkles className="w-3 h-3" />
            </span>
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EDE5FA] text-[#0D03AE] text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Order Confirmed &bull; #{orderId}</span>
        </div>

        <h1 className="font-primary text-3xl sm:text-4xl md:text-5xl text-[#0D03AE] tracking-tight">
          Yay! Your Little Outfits Are on the Way!
        </h1>

        <p className="text-sm sm:text-base text-[#786C65] leading-relaxed">
          We&apos;re preparing your parcel with extra love and baby-safe care. A confirmation email and WhatsApp receipt have been sent to your registered contact.
        </p>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0D03AE] hover:bg-[#090280] text-white font-primary text-base shadow-sm transition-all active:scale-95"
          >
            <Truck className="w-4 h-4" />
            <span>Track Live Delivery</span>
          </Link>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFFBF0] hover:bg-white text-[#0D03AE] border border-[#E7DEC8] font-primary text-base shadow-2xs transition-all active:scale-95"
          >
            <ShoppingBag className="w-4 h-4 text-[#DC5513]" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>

      {/* 2-Column Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pt-4">
        {/* Left Column: Shipment & Delivery Milestones (Span 7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Order Details Card */}
          <div className="border border-[#E7DEC8] rounded-3xl p-6 sm:p-7 bg-[#FFFBF0]/60 space-y-5">
            <h3 className="font-primary text-xl sm:text-2xl text-[#0D03AE] border-b border-[#E7DEC8] pb-3 flex items-center justify-between">
              <span>Delivery Information</span>
              <span className="text-xs font-sans font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                Preparing to Ship
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              {/* Delivery Address */}
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#fffcf6] border border-[#E7DEC8]">
                <MapPin className="w-4 h-4 text-[#0D03AE] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-neutral-900">
                    {shippingAddr?.name || currentOrder?.customerName || "Customer"}
                  </p>
                  <p className="text-[#4A4458] mt-0.5 leading-relaxed">
                    {[
                      shippingAddr?.addressLine1,
                      shippingAddr?.addressLine2,
                      shippingAddr?.city,
                      shippingAddr?.state,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                    {shippingAddr?.pinCode ? ` - ${shippingAddr.pinCode}` : ""}
                  </p>
                  {(shippingAddr?.phone || currentOrder?.customerPhone) && (
                    <p className="text-[#786C65] mt-1">
                      Ph: {shippingAddr?.phone || currentOrder?.customerPhone}
                    </p>
                  )}
                </div>
              </div>

              {/* Estimated Delivery & Payment */}
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#fffcf6] border border-[#E7DEC8]">
                  <Calendar className="w-4 h-4 text-[#DC5513] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] text-[#786C65]">Estimated Arrival</p>
                    <p className="font-bold text-neutral-900">3 - 4 Business Days</p>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">Dispatches in 24 Hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#fffcf6] border border-[#E7DEC8]">
                  <CreditCard className="w-4 h-4 text-[#0D03AE] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] text-[#786C65]">Payment Method</p>
                    <p className="font-bold text-neutral-900">{paymentMethod}</p>
                    <p className="text-[11px] text-[#786C65]">Total: ₹{totalAmount}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Items & Summary (Span 5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#E7DEC8] rounded-3xl p-6 sm:p-7 bg-[#FFFBF0]/60 space-y-5">
            <h3 className="font-primary text-xl sm:text-2xl text-[#0D03AE] border-b border-[#E7DEC8] pb-3">
              Items Ordered ({orderItems.length})
            </h3>

            {/* Items List */}
            <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
              {orderItems.map((item: any, idx: number) => (
                <div key={`${item.id}-${idx}`} className="flex items-center gap-3 text-xs sm:text-sm">
                  <div className="relative w-14 h-14 rounded-xl bg-[#FAF8E8] overflow-hidden shrink-0 border border-[#E7DEC8]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-neutral-900 truncate">{item.name}</p>
                    <p className="text-[11px] text-[#786C65] flex items-center gap-1.5 flex-wrap">
                      <span>Size: {item.size}</span>
                      {(item.color || item.colorHex) && (
                        <>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1">
                            {item.colorHex && (
                              <span
                                className="inline-block w-2.5 h-2.5 rounded-full border border-neutral-300 shrink-0"
                                style={{ backgroundColor: item.colorHex }}
                              />
                            )}
                            {item.color}
                          </span>
                        </>
                      )}
                      <span>&bull;</span>
                      <span>Qty: {item.qty}</span>
                    </p>
                  </div>
                  <span className="font-bold text-neutral-900">₹{item.price * item.qty}</span>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="border-t border-[#E7DEC8] pt-4 space-y-2 text-xs sm:text-sm text-[#4A4458]">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-neutral-900">
                  ₹{currentOrder?.subtotal ?? totalAmount}
                </span>
              </div>
              {(currentOrder?.couponDiscount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>
                    Coupon Applied
                    {currentOrder?.couponCode ? ` (${currentOrder.couponCode})` : ""}
                  </span>
                  <span>-₹{currentOrder?.couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Standard Delivery</span>
                {(currentOrder?.deliveryFee ?? 0) === 0 ? (
                  <span className="text-emerald-700 font-bold">FREE</span>
                ) : (
                  <span className="font-semibold text-neutral-900">
                    ₹{currentOrder?.deliveryFee}
                  </span>
                )}
              </div>
              <div className="border-t border-[#E7DEC8] pt-3 flex justify-between font-bold text-sm text-neutral-900">
                <span>Total Paid</span>
                <span className="font-black text-lg text-[#0D03AE]">₹{totalAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmedPage() {
  return (
    <div className="min-h-screen bg-[#fffcf6] text-[#292240] pt-32 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 select-none">
      <Suspense fallback={<OrderConfirmationSkeleton />}>
        <OrderConfirmationContent />
      </Suspense>
    </div>
  );
}

