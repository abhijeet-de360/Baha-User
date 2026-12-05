"use client";

import React from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { STATUS } from "@/store/settingsSlice";

export default function ReturnExchangePage() {
  const { settings, status } = useSelector((state: RootState) => state.settings);
  const content = settings?.returnPolicy;
  const isLoading = status === STATUS.LOADING && !settings;
  return (
    <div className="min-h-screen bg-[#fffcf6] text-[#292240] pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-12 select-none">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-6 text-xs sm:text-sm text-[#786C65] flex items-center gap-2">
          <Link href="/" className="hover:text-[#0D03AE] transition-colors">Home</Link>
          <span>/</span>
          <span className="text-[#0D03AE] font-medium">Return &amp; Exchange</span>
        </nav>

        {/* Header */}
        <div className="mb-10 border-b border-[#E7DEC8] pb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFE4CF] text-[#DC5513] text-xs sm:text-sm font-semibold mb-3">
            <RotateCcw className="w-4 h-4" />
            <span>Hassle-Free Guarantee</span>
          </div>
          <h1 className="font-primary text-3xl sm:text-4xl md:text-5xl text-[#0D03AE]">
            Return &amp; Exchange Policy
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#786C65]">
            Last updated: January 2026. Because babies grow fast and comfort matters most, we make returns and size exchanges simple and worry-free.
          </p>
        </div>

        {/* Extended Prose Content */}
        {isLoading ? (
          <div className="space-y-4 animate-pulse" aria-label="Loading policy">
            <div className="h-6 w-56 rounded-lg bg-[#F5EFE2]" />
            <div className="h-4 w-full rounded bg-[#F5EFE2]" />
            <div className="h-4 w-11/12 rounded bg-[#F5EFE2]" />
          </div>
        ) : typeof content === "string" && content.trim().length > 0 ? (
          <div
            className="prose prose-neutral max-w-none text-[#4A4458] space-y-6 text-sm sm:text-base leading-relaxed [&_h1]:font-primary [&_h1]:text-2xl [&_h1]:text-[#0D03AE] [&_h2]:font-primary [&_h2]:text-2xl [&_h2]:text-[#0D03AE] [&_h3]:font-primary [&_h3]:text-xl [&_h3]:text-[#0D03AE] [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-[#0D03AE] [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : null}
      </div>
    </div>
  );
}
