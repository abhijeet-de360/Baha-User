"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store/store";
import { getUserBlogs, STATUS } from "@/store/blogSlice";
import { Calendar, ArrowRight, BookOpen } from "lucide-react";

function stripHtml(html = "") {
  return html.replace(/<[^>]*>?/gm, "").trim();
}

export default function BlogsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { blogs, status } = useSelector((state: RootState) => state.blog);
  const loading = status === STATUS.LOADING;

  useEffect(() => {
    dispatch(getUserBlogs());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-[#FFFCF6] text-[#302C27] font-secondary pt-28 sm:pt-32 pb-14 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1600px] mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0DF] text-[#DC5513] text-xs font-semibold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" /> Baha Journal
          </span>
          <h1 className="font-primary text-3xl sm:text-5xl text-[#0D03AE]">
            Stories, Parenting &amp; Style
          </h1>
          <p className="text-sm text-[#746B60]">
            Explore our latest articles on kids fashion, organic fabrics, and everyday comfort.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl bg-[#FCF6E6] animate-pulse border border-[#E9DFCF]"
              />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-[#E9DFCF]">
            <p className="text-sm text-[#746B60]">No blogs published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <Link
                key={blog._id}
                href={`/blogs/details?id=${blog._id}`}
                className="group bg-white rounded-3xl border border-[#E9DFCF] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-[16/10] w-full bg-[#FCF6E6] overflow-hidden">
                  {blog.image ? (
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#0D03AE]/30">
                      <BookOpen className="w-10 h-10" />
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    {blog.createdAt && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[#746B60]">
                        <Calendar className="w-3.5 h-3.5 text-[#DC5513]" />
                        <span>
                          {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    )}
                    <h2 className="font-primary text-xl text-[#0D03AE] group-hover:text-[#DC5513] transition-colors line-clamp-2">
                      {blog.title}
                    </h2>
                    {blog.content && (
                      <p className="text-xs text-[#746B60] line-clamp-3 leading-relaxed">
                        {stripHtml(blog.content)}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex items-center gap-1 text-xs font-semibold text-[#DC5513]">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
