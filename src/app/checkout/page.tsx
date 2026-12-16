"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { createAddress, STATUS as ADDRESS_STATUS } from "@/store/addressSlice";
import { getCart, STATUS as CART_STATUS } from "@/store/cartSlice";
import { setAppliedCoupon } from "@/store/couponSlice";
import { placeOrder, verifyOrderPayment } from "@/store/orderSlice";
import { toast } from "sonner";
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  Banknote,
  CheckCircle2,
  Lock,
  Sparkles,
  Plus,
  X,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

interface SavedAddress {
  id: string;
  name: string;
  tag: "Home" | "Work" | "Other";
  street: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  isDefault: boolean;
}

const INITIAL_ADDRESSES: SavedAddress[] = [
  {
    id: "addr_1",
    name: "Sneha Roy",
    tag: "Home",
    street: "Flat 402, Sunshine Meadows, Sector 45",
    city: "Gurugram",
    state: "Haryana",
    pincode: "122003",
    phone: "+91 98765 43210",
    isDefault: true,
  },
  {
    id: "addr_2",
    name: "Sneha Roy (Parents)",
    tag: "Other",
    street: "House 18, Block C, Green Park Extension",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110016",
    phone: "+91 98765 43210",
    isDefault: false,
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { cart, status: cartStatus } = useSelector((state: RootState) => state.cart);
  const { appliedCoupon } = useSelector((state: RootState) => state.coupon);
  const paymentInfo = useSelector(
    (state: RootState) => (state.settings as any)?.settings?.paymentInfo
  );
  const {
    addresses: rawAddresses,
    status: addressStatus,
    saving: addressSaving,
  } = useSelector((state: RootState) => state.address);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isCheckoutLoading =
    !mounted ||
    (cartStatus === CART_STATUS.LOADING && !cart) ||
    (addressStatus === ADDRESS_STATUS.LOADING && rawAddresses.length === 0);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const addressesScrollRef = useRef<HTMLDivElement>(null);

  const addresses: SavedAddress[] = (rawAddresses || []).map((a) => ({
    id: a._id,
    name: a.name,
    tag: a.addressType === "office" ? "Work" : a.addressType === "other" ? "Other" : "Home",
    street: [a.addressLine1, a.addressLine2].filter(Boolean).join(", "),
    city: a.city,
    state: a.state,
    pincode: a.pinCode,
    phone: a.phone,
    isDefault: a.isDefault,
  }));

  useEffect(() => {
    if (addresses.length > 0 && !addresses.some((a) => a.id === selectedAddressId)) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");
  const [isNewAddressOpen, setIsNewAddressOpen] = useState(false);

  // New Address Form State
  const [newAddress, setNewAddress] = useState({
    name: "",
    phone: "",
    pincode: "",
    street: "",
    city: "",
    state: "",
    tag: "Home" as "Home" | "Work" | "Other",
  });

  const orderItems = (cart?.items || []).map((item: any) => {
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
      size: matchedOption?.size?.name || item.variant || "Free Size",
      color: matchedVariant?.color?.name || "",
      colorHex: matchedVariant?.color?.hexCode || "",
      qty: Number(item.quantity ?? 1),
      price: Number(item.price ?? 0),
      originalPrice: Number(item.mrp ?? item.price ?? 0),
      image:
        matchedVariant?.images?.[0]?.imageUrl ||
        p?.variants?.[0]?.images?.[0]?.imageUrl ||
        "/assets/temp/pr1.webp",
    };
  });

  const totalItemsCount = orderItems.reduce((sum: number, item: any) => sum + item.qty, 0);

  // Price Calculations
  const mrpTotal = orderItems.reduce(
    (sum: number, item: any) => sum + item.originalPrice * item.qty,
    0
  );
  const bagTotal = orderItems.reduce(
    (sum: number, item: any) => sum + item.price * item.qty,
    0
  );
  const shippingFee = bagTotal >= 499 || bagTotal === 0 ? 0 : 79;
  const promoDiscount = (() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.minOrderSpend > 0 && bagTotal < appliedCoupon.minOrderSpend) return 0;
    if (appliedCoupon.discountType === "percentage") {
      const pctDiscount = Math.round((bagTotal * appliedCoupon.discountValue) / 100);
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
  const codConfigFee = Number(paymentInfo?.codDeliveryFee ?? 0);
  const freeCodThreshold = Number(paymentInfo?.freeCodDeliveryOn ?? 0);
  const maxFreeCodThreshold = Number(paymentInfo?.maxFreeCodDeliveryOn ?? 0);
  const isCodFree =
    freeCodThreshold > 0 &&
    bagTotal >= freeCodThreshold &&
    (maxFreeCodThreshold === 0 || bagTotal <= maxFreeCodThreshold);
  const effectiveCodFee = isCodFree ? 0 : codConfigFee;
  const codFee = paymentMethod === "cod" ? effectiveCodFee : 0;
  const finalTotal = Math.max(0, bagTotal - promoDiscount + shippingFee + codFee);
  const partialCodEnabled = Boolean(paymentInfo?.partialCodEnabled);
  const partialCodType = paymentInfo?.partialCodType || "percentage";
  const partialCodValue = Number(paymentInfo?.partialCodValue ?? 0);
  const partialAdvanceAmount =
    paymentMethod === "cod" && partialCodEnabled && partialCodValue > 0
      ? partialCodType === "percentage"
        ? Math.round((finalTotal * partialCodValue) / 100)
        : Math.min(finalTotal, partialCodValue)
      : 0;
  const remainingCodAmount = Math.max(0, finalTotal - partialAdvanceAmount);

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePlaceOrder = async () => {
    if (placingOrder) return;
    if (orderItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    const selectedRawAddr = (rawAddresses || []).find(
      (a) => a._id === selectedAddressId
    );
    if (!selectedRawAddr) {
      toast.error("Please select a delivery address");
      return;
    }

    setPlacingOrder(true);
    const result = await dispatch(
      placeOrder({
        shippingAddress: {
          addressType: selectedRawAddr.addressType || "home",
          name: selectedRawAddr.name,
          phone: selectedRawAddr.phone,
          addressLine1: selectedRawAddr.addressLine1,
          addressLine2: selectedRawAddr.addressLine2 || "",
          city: selectedRawAddr.city,
          state: selectedRawAddr.state,
          pinCode: selectedRawAddr.pinCode,
        },
        paymentMethod: paymentMethod === "cod" ? "cashOnDelivery" : "online",
        couponCode: appliedCoupon?.code || "",
      })
    );

    if (!result.ok) {
      setPlacingOrder(false);
      return;
    }

    const { order: createdOrder, razorpayOrder, razorpayKey } = result;

    if (razorpayOrder && razorpayKey) {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Failed to load Razorpay checkout");
        setPlacingOrder(false);
        return;
      }
      const rzp = new (window as any).Razorpay({
        key: razorpayKey,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || "INR",
        name: "Baha Kids",
        description: `Order ${createdOrder?.orderNumber || ""}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: selectedRawAddr.name,
          contact: selectedRawAddr.phone,
        },
        handler: async (response: any) => {
          const verified = await dispatch(
            verifyOrderPayment({
              orderId: createdOrder._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })
          );
          setPlacingOrder(false);
          if (verified) {
            dispatch(getCart());
            dispatch(setAppliedCoupon(null));
            router.replace(`/order-confirmed?orderId=${createdOrder.orderNumber}`);
          }
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
          },
        },
        theme: { color: "#0D03AE" },
      });
      rzp.open();
      return;
    }

    setPlacingOrder(false);
    dispatch(getCart());
    dispatch(setAppliedCoupon(null));
    router.replace(`/order-confirmed?orderId=${createdOrder?.orderNumber || ""}`);
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.name || !newAddress.pincode || !newAddress.street) return;

    const newId = `addr_${Date.now()}`;
    if (addressSaving) return;
    dispatch(
      createAddress({
        addressType:
          newAddress.tag === "Work" ? "office" : newAddress.tag === "Other" ? "other" : "home",
        name: newAddress.name.trim(),
        phone: newAddress.phone.trim(),
        addressLine1: newAddress.street.trim(),
        city: newAddress.city.trim() || "New Delhi",
        state: newAddress.state.trim() || "Delhi",
        pinCode: newAddress.pincode.trim(),
        isDefault: addresses.length === 0,
      })
    ).then((ok) => {
      if (ok) {
        setNewAddress({
          name: "",
          phone: "",
          pincode: "",
          street: "",
          city: "",
          state: "",
          tag: "Home",
        });
        setIsNewAddressOpen(false);
      }
    });
  };

  if (isCheckoutLoading) {
    return (
      <div className="min-h-screen bg-[#fffcf6] pt-24 sm:pt-28 pb-48 sm:pb-32 lg:pb-24 px-4 sm:px-6 lg:px-12">
        <div
          className="w-full max-w-[1600px] mx-auto space-y-8"
          aria-label="Loading checkout"
        >
          <div className="h-4 w-36 rounded-full skeleton-shimmer" />
          <div className="border-b border-[#E7DEC8] pb-6 space-y-2">
            <div className="h-6 w-44 rounded-full skeleton-shimmer" />
            <div className="h-10 w-64 rounded-xl skeleton-shimmer" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4 border-b border-[#E7DEC8] pb-8">
                <div className="h-7 w-48 rounded-xl skeleton-shimmer" />
                <div className="flex gap-3.5 overflow-hidden">
                  {[1, 2].map((n) => (
                    <div
                      key={n}
                      className="w-[280px] sm:w-[320px] h-40 shrink-0 rounded-2xl skeleton-shimmer border border-[#E7DEC8]"
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-7 w-44 rounded-xl skeleton-shimmer" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="h-24 rounded-2xl skeleton-shimmer border border-[#E7DEC8]" />
                  <div className="h-24 rounded-2xl skeleton-shimmer border border-[#E7DEC8]" />
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#FFFBF0]/60 border border-[#E7DEC8] p-6 sm:p-7 space-y-5">
                <div className="h-7 w-52 rounded-xl skeleton-shimmer" />
                <div className="border-t border-[#E7DEC8] pt-4 space-y-3.5">
                  {[1, 2].map((n) => (
                    <div key={n} className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl skeleton-shimmer shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                        <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                      </div>
                      <div className="h-4 w-12 rounded skeleton-shimmer shrink-0" />
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E7DEC8] pt-4 space-y-2.5">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="flex justify-between">
                      <div className="h-3.5 w-28 rounded skeleton-shimmer" />
                      <div className="h-3.5 w-14 rounded skeleton-shimmer" />
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E7DEC8] pt-4 flex items-center justify-between">
                  <div className="space-y-1.5">
                    <div className="h-4 w-24 rounded skeleton-shimmer" />
                    <div className="h-3 w-36 rounded skeleton-shimmer" />
                  </div>
                  <div className="h-7 w-20 rounded-lg skeleton-shimmer" />
                </div>
                <div className="h-14 w-full rounded-full skeleton-shimmer" />
                <div className="h-3 w-44 mx-auto rounded-full skeleton-shimmer" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffcf6] text-[#292240] pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-12 select-none">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Breadcrumb & Top Bar */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0D03AE] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Bag</span>
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7DEC8] pb-6 mb-8">
          <div>
            <h1 className="font-primary text-3xl sm:text-4xl md:text-5xl text-[#0D03AE] flex items-center gap-3">
              <span>Secure Checkout</span>
            </h1>
          </div>
        </div>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Delivery Address & Payment (Span 7) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Delivery Address */}
            <section className="border-b border-[#E7DEC8] pb-8">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#0D03AE] text-white text-xs font-bold flex items-center justify-center">
                    1
                  </div>
                  <h2 className="font-primary text-xl sm:text-2xl text-[#0D03AE]">
                    Delivery Address
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsNewAddressOpen(!isNewAddressOpen)}
                    className="text-xs sm:text-sm font-semibold text-[#DC5513] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Address</span>
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        addressesScrollRef.current?.scrollBy({ left: -300, behavior: "smooth" })
                      }
                      aria-label="Scroll addresses left"
                      className="w-6 h-6 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-[#0D03AE] hover:border-[#0D03AE]/40 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addressesScrollRef.current?.scrollBy({ left: 300, behavior: "smooth" })
                      }
                      aria-label="Scroll addresses right"
                      className="w-6 h-6 rounded-full bg-[#FAF8E8] border border-[#E7DEC8] flex items-center justify-center text-neutral-600 hover:text-[#0D03AE] hover:border-[#0D03AE]/40 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Saved Addresses Horizontal Scrollable Carousel */}
              <div
                ref={addressesScrollRef}
                data-lenis-prevent="true"
                className="coupons-scrollbar flex gap-3.5 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory"
              >
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  if (isCheckoutLoading) {
    return (
      <div className="min-h-screen bg-[#fffcf6] pt-24 sm:pt-28 pb-48 sm:pb-32 lg:pb-24 px-4 sm:px-6 lg:px-12">
        <div
          className="w-full max-w-[1600px] mx-auto space-y-8"
          aria-label="Loading checkout"
        >
          <div className="h-4 w-36 rounded-full skeleton-shimmer" />
          <div className="border-b border-[#E7DEC8] pb-6 space-y-2">
            <div className="h-6 w-44 rounded-full skeleton-shimmer" />
            <div className="h-10 w-64 rounded-xl skeleton-shimmer" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4 border-b border-[#E7DEC8] pb-8">
                <div className="h-7 w-48 rounded-xl skeleton-shimmer" />
                <div className="flex gap-3.5 overflow-hidden">
                  {[1, 2].map((n) => (
                    <div
                      key={n}
                      className="w-[280px] sm:w-[320px] h-40 shrink-0 rounded-2xl skeleton-shimmer border border-[#E7DEC8]"
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-7 w-44 rounded-xl skeleton-shimmer" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="h-24 rounded-2xl skeleton-shimmer border border-[#E7DEC8]" />
                  <div className="h-24 rounded-2xl skeleton-shimmer border border-[#E7DEC8]" />
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#FFFBF0]/60 border border-[#E7DEC8] p-6 sm:p-7 space-y-5">
                <div className="h-7 w-52 rounded-xl skeleton-shimmer" />
                <div className="border-t border-[#E7DEC8] pt-4 space-y-3.5">
                  {[1, 2].map((n) => (
                    <div key={n} className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl skeleton-shimmer shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                        <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                      </div>
                      <div className="h-4 w-12 rounded skeleton-shimmer shrink-0" />
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E7DEC8] pt-4 space-y-2.5">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="flex justify-between">
                      <div className="h-3.5 w-28 rounded skeleton-shimmer" />
                      <div className="h-3.5 w-14 rounded skeleton-shimmer" />
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E7DEC8] pt-4 flex items-center justify-between">
                  <div className="space-y-1.5">
                    <div className="h-4 w-24 rounded skeleton-shimmer" />
                    <div className="h-3 w-36 rounded skeleton-shimmer" />
                  </div>
                  <div className="h-7 w-20 rounded-lg skeleton-shimmer" />
                </div>
                <div className="h-14 w-full rounded-full skeleton-shimmer" />
                <div className="h-3 w-44 mx-auto rounded-full skeleton-shimmer" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
                    <label
                      key={addr.id}
                      className={`relative flex-shrink-0 w-[280px] sm:w-[320px] snap-start flex flex-col justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#0D03AE] bg-[#FFFBF0] ring-2 ring-[#0D03AE]/25 shadow-xs"
                          : "border-[#E7DEC8] hover:border-neutral-400 bg-[#FAF8E8]/70"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-neutral-900">{addr.name}</span>
                            <span className="px-2 py-0.5 rounded-md bg-[#EDE5FA] text-[#0D03AE] text-[10px] font-bold">
                              {addr.tag}
                            </span>
                          </div>
                          <input
                            type="radio"
                            name="delivery_address"
                            checked={isSelected}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="accent-[#0D03AE]"
                          />
                        </div>
                        <p className="text-xs text-[#4A4458] leading-relaxed line-clamp-3">
                          {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#E7DEC8]/60 flex items-center justify-between text-[11px] text-[#786C65]">
                        <span>Ph: {addr.phone}</span>
                        {addr.isDefault && (
                          <span className="text-emerald-700 font-bold">Default</span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Payment Options */}
            <section className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-[#0D03AE] text-white text-xs font-bold flex items-center justify-center">
                  2
                </div>
                <h2 className="font-primary text-xl sm:text-2xl text-[#0D03AE]">
                  Payment Method
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Online Payment */}
                <label
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                    paymentMethod === "online"
                      ? "border-[#0D03AE] bg-[#FFFBF0] ring-2 ring-[#0D03AE]/25 shadow-xs"
                      : "border-[#E7DEC8] hover:border-neutral-400 bg-[#FAF8E8]/70"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                    className="mt-1 accent-[#0D03AE]"
                  />
                  <div className="flex-1 text-xs sm:text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-neutral-900 flex items-center gap-2">
                        <span>Online Payment</span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Recommended
                        </span>
                      </span>
                      <CreditCard className="w-5 h-5 text-[#0D03AE]" />
                    </div>
                    <p className="text-[#786C65] mt-1">
                      Pay securely via UPI (Google Pay, PhonePe, Paytm), Cards, or NetBanking.
                    </p>
                  </div>
                </label>

                {/* Cash on Delivery (COD) */}
                <label
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                    paymentMethod === "cod"
                      ? "border-[#0D03AE] bg-[#FFFBF0] ring-2 ring-[#0D03AE]/25 shadow-xs"
                      : "border-[#E7DEC8] hover:border-neutral-400 bg-[#FAF8E8]/70"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 accent-[#0D03AE]"
                  />
                  <div className="flex-1 text-xs sm:text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-neutral-900 flex items-center gap-2">
                        <span>Cash on Delivery (COD)</span>
                        {effectiveCodFee > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-[#FFE4CF] text-[#DC5513] text-[10px] font-bold">
                            +₹{effectiveCodFee} Handling
                          </span>
                        )}
                      </span>
                      <Banknote className="w-5 h-5 text-[#DC5513]" />
                    </div>
                    <p className="text-[#786C65] mt-1">
                      Pay in cash or scan QR at your doorstep upon parcel delivery.
                    </p>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary (Span 5) */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
            <div className="border border-[#E7DEC8] rounded-3xl p-6 sm:p-7 bg-[#FFFBF0]/60 space-y-5">
              <h3 className="font-primary text-xl sm:text-2xl text-[#0D03AE] border-b border-[#E7DEC8] pb-3">
                Order Summary ({totalItemsCount} {totalItemsCount === 1 ? "item" : "items"})
              </h3>

              {/* Items Preview */}
              <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
                {orderItems.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-3 text-xs sm:text-sm">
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
                  <span>Bag MRP Total</span>
                  <span className="line-through text-neutral-400">₹{mrpTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discounted Price</span>
                  <span className="font-semibold text-neutral-900">₹{bagTotal}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon Savings</span>
                  <span>-₹{promoDiscount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span className="text-emerald-700 font-bold">FREE</span>
                </div>
                {paymentMethod === "cod" && codFee > 0 && (
                  <div className="flex justify-between text-[#DC5513] font-medium">
                    <span>COD Convenience Fee</span>
                    <span>+₹{codFee}</span>
                  </div>
                )}
                {paymentMethod === "cod" && partialAdvanceAmount > 0 && (
                  <>
                    <div className="flex justify-between text-[#0D03AE] font-semibold">
                      <span>Pay Online Now (Advance)</span>
                      <span>₹{partialAdvanceAmount}</span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Pay on Delivery</span>
                      <span>₹{remainingCodAmount}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Grand Total */}
              <div className="border-t border-[#E7DEC8] pt-4 flex items-baseline justify-between">
                <div>
                  <span className="font-bold text-sm text-neutral-900 block">Total Payable</span>
                  <span className="text-[11px] text-emerald-700 font-semibold">
                    You save ₹{mrpTotal - finalTotal} on this order!
                  </span>
                </div>
                <span className="font-black text-2xl text-[#0D03AE]">₹{finalTotal}</span>
              </div>

              {/* Pay / Place Order Button */}
              <button
                type="button"
                disabled={placingOrder}
                onClick={handlePlaceOrder}
                className="w-full py-4 rounded-full bg-[#0D03AE] hover:bg-[#090280] disabled:opacity-60 disabled:cursor-not-allowed text-white font-primary text-lg sm:text-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {placingOrder ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>
                      {paymentMethod === "cod"
                        ? partialAdvanceAmount > 0
                          ? `Pay ₹${partialAdvanceAmount} Advance & Place Order`
                          : "Place COD Order"
                        : `Pay ₹${finalTotal} Securely`}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#786C65] text-center pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>100% Genuine Kids Wear</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add New Address Modal Dialog */}
      {isNewAddressOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <div
            className="relative w-full max-w-lg bg-[#fffcf6] rounded-3xl p-6 sm:p-8 border border-[#E7DEC8] shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E7DEC8]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#EDE5FA] text-[#0D03AE] flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-primary text-xl sm:text-2xl text-[#0D03AE]">
                    Add New Address
                  </h3>
                  <p className="text-[11px] text-[#786C65]">Enter accurate delivery details</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsNewAddressOpen(false)}
                className="w-8 h-8 rounded-full bg-white/70 hover:bg-white text-neutral-500 hover:text-neutral-800 flex items-center justify-center transition-colors cursor-pointer border border-[#E7DEC8]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Address Form */}
            <form onSubmit={handleSaveNewAddress} className="mt-5 space-y-4">
              {/* Tag Selector */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Address Tag
                </label>
                <div className="flex gap-2">
                  {(["Home", "Work", "Other"] as const).map((tagOption) => (
                    <button
                      key={tagOption}
                      type="button"
                      onClick={() => setNewAddress({ ...newAddress, tag: tagOption })}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        newAddress.tag === tagOption
                          ? "bg-[#0D03AE] text-white border-[#0D03AE] shadow-xs"
                          : "bg-white/70 text-neutral-700 border-[#E7DEC8] hover:bg-white"
                      }`}
                    >
                      {tagOption}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sneha Roy"
                    value={newAddress.name}
                    onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DEC8] bg-white text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#0D03AE] focus:ring-1 focus:ring-[#0D03AE]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DEC8] bg-white text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#0D03AE] focus:ring-1 focus:ring-[#0D03AE]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="6-digit PIN code"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DEC8] bg-white text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#0D03AE] focus:ring-1 focus:ring-[#0D03AE]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Gurugram"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DEC8] bg-white text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#0D03AE] focus:ring-1 focus:ring-[#0D03AE]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  House / Flat No., Apartment, Street *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 402, Sunshine Meadows, Sector 45"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DEC8] bg-white text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#0D03AE] focus:ring-1 focus:ring-[#0D03AE]"
                />
              </div>

              {/* Form Action Buttons */}
              <div className="pt-3 border-t border-[#E7DEC8] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewAddressOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-neutral-300 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addressSaving}
                  className="px-6 py-2.5 rounded-full bg-[#0D03AE] hover:bg-[#090280] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-primary shadow-sm hover:shadow transition-all cursor-pointer active:scale-95 inline-flex items-center gap-1.5"
                >
                  {addressSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save &amp; Deliver Here</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
