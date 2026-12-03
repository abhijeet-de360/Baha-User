"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { service } from "@/shared/_services/api_services";
import { ArrowLeft, Calendar, BookOpen, ArrowRight } from "lucide-react";

interface BlogItem {
  _id: string;
  title: string;
  slug?: string;
  content?: string;
  image?: string;
  createdAt?: string;
}

function stripHtml(html = "") {
  return html.replace(/<[^>]*>?/gm, "").trim();
}

function BlogDetailsContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [blog, setBlog] = useState<BlogItem | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      service.getBlogById(id),
      service.getAllBlogs(),
    ])
      .then(([detailRes, listRes]) => {
        const detail = detailRes?.data?.blog ?? detailRes?.data?.data ?? detailRes?.data ?? null;
        setBlog(detail);

        const list = listRes?.data?.blogs ?? listRes?.data?.data ?? listRes?.data ?? [];
        if (Array.isArray(list)) {
          setRelatedBlogs(list.filter((b: BlogItem) => b._id !== id).slice(0, 3));
        }
      })
      .catch(() => {
        setBlog(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFCF6] pt-28 sm:pt-32 pb-14 px-4 sm:px-8">
        <div className="max-w-[1600px] mx-auto space-y-8">
          <div className="bg-white rounded-3xl border border-[#E9DFCF] overflow-hidden">
            <div className="w-full aspect-[1601/580] bg-[#FCF6E6] animate-pulse" />
            <div className="p-6 sm:p-10 space-y-4">
              <div className="h-4 w-32 rounded bg-[#FCF6E6] animate-pulse" />
              <div className="h-9 w-3/4 rounded-lg bg-[#FCF6E6] animate-pulse" />
              <div className="space-y-2.5 pt-2">
                <div className="h-4 w-full rounded bg-[#FCF6E6] animate-pulse" />
                <div className="h-4 w-full rounded bg-[#FCF6E6] animate-pulse" />
                <div className="h-4 w-5/6 rounded bg-[#FCF6E6] animate-pulse" />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <div className="h-7 w-44 rounded-lg bg-[#FCF6E6] animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 rounded-2xl bg-[#FCF6E6] animate-pulse border border-[#E9DFCF]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center space-y-4">
        <p className="text-sm text-[#746B60]">Blog article not found.</p>
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D03AE] text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF6] text-[#302C27] font-secondary pt-28 sm:pt-32 pb-14 px-4 sm:px-8">
      <div className="max-w-[1600px] mx-auto space-y-8">
        <article className="bg-white rounded-3xl border border-[#E9DFCF] overflow-hidden shadow-xs">
          {blog.image && (
            <div className="w-full aspect-[1601/580] bg-[#FCF6E6] overflow-hidden">
              <img
                src={blog.image}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-5">
            {blog.createdAt && (
              <div className="flex items-center gap-1.5 text-xs text-[#746B60]">
                <Calendar className="w-3.5 h-3.5 text-[#DC5513]" />
                <span>
                  {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}

            <h1 className="font-primary text-3xl sm:text-4xl text-[#0D03AE] leading-tight">
              {blog.title}
            </h1>

            {blog.content && (
              <div
                className="prose prose-sm sm:prose-base max-w-none text-[#302C27] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />
            )}
          </div>
        </article>

        {/* Related Blogs */}
        {relatedBlogs.length > 0 && (
          <section className="pt-6 space-y-5">
            <h2 className="font-primary text-2xl sm:text-3xl text-[#0D03AE]">
              Related Blogs
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedBlogs.map((item) => (
                <Link
                  key={item._id}
                  href={`/blogs/details?id=${item._id}`}
                  className="group bg-white rounded-2xl border border-[#E9DFCF] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="aspect-[16/10] w-full bg-[#FCF6E6] overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#0D03AE]/30">
                        <BookOpen className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <h3 className="font-primary text-lg text-[#0D03AE] group-hover:text-[#DC5513] transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      {item.content && (
                        <p className="text-xs text-[#746B60] line-clamp-2">
                          {stripHtml(item.content)}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC5513]">
                      Read More <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function BlogDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-16 px-4">
          <div className="h-72 w-full rounded-3xl bg-[#FCF6E6] animate-pulse" />
        </div>
      }
    >
      <BlogDetailsContent />
    </Suspense>
  );
}
