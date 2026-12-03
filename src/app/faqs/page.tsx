"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { HelpCircle, ChevronDown, MessageSquare, ArrowRight, Sparkles } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { getFaqs, STATUS } from "@/store/faqSlice";

interface FAQItem {
  question: string;
  answer: string;
  category: "Orders & Shipping" | "Returns & Exchanges" | "Fabrics & Care" | "Payments";
}



export default function FAQsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { faqs, status } = useSelector((state: RootState) => state.faq);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const loading = status === STATUS.LOADING;

  useEffect(() => {
    dispatch(getFaqs());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-[#fffcf6] text-[#292240] pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-12 select-none">
      <div className="w-full max-w-[1200px] mx-auto space-y-10">
        {/* Breadcrumb Navigation */}
        <nav className="text-xs sm:text-sm text-[#786C65] flex items-center gap-2">
          <Link href="/" className="hover:text-[#0D03AE] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#0D03AE] font-medium">FAQs</span>
        </nav>

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDE5FA] text-[#0D03AE] text-xs sm:text-sm font-semibold">
            <HelpCircle className="w-4 h-4" />
            <span>Got Questions? We Have Answers</span>
          </div>
          <h1 className="font-primary text-3xl sm:text-4xl md:text-5xl text-[#0D03AE]">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-[#786C65]">
            Quick answers to the most common questions from parents about our shipping, sizes, and fabrics.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3 pt-4">
          {loading ? (
            [1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl bg-[#FFFBF0] border border-[#E7DEC8] animate-pulse"
              />
            ))
          ) : faqs.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-[#E7DEC8] bg-[#FFFBF0]/60 text-sm text-neutral-500">
              No FAQs available right now.
            </div>
          ) : (
            faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="border border-[#E7DEC8] rounded-2xl bg-[#FFFBF0]/60 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-primary text-base sm:text-lg text-neutral-900 font-semibold">
                    {faq.question}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isOpen
                        ? "rotate-180 bg-[#0D03AE] text-white border-[#0D03AE]"
                        : "bg-white text-neutral-500 border-[#E7DEC8]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm text-[#4A4458] leading-relaxed border-t border-[#E7DEC8]/60 pt-4">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
          )}
        </div>

        {/* Still Need Help Banner */}
        <div className="mt-12 p-6 sm:p-8 rounded-3xl border border-[#E7DEC8] bg-[#FFF8E0]/60 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#DC5513] text-white flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-primary text-xl sm:text-2xl text-[#292240]">Still have questions?</h3>
              <p className="text-xs sm:text-sm text-[#786C65] mt-0.5">
                Our care team is happy to assist you with baby sizing, orders, and gift recommendations.
              </p>
            </div>
          </div>

          <Link
            href="/contact-us"
            className="px-6 py-3 rounded-full bg-[#0D03AE] hover:bg-[#090280] text-white font-primary text-base shadow-sm transition-all shrink-0"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

