"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, Eye, Heart, MessageSquare, Bookmark } from "lucide-react";

export interface ArticleCardProps {
  post: {
    id: string;
    title: string;
    slug: string;
    summary: string;
    category: string;
    coverImage: string;
    readingTime: number;
    views: number;
    createdAt: string | Date;
    author: {
      id?: string;
      name: string;
      image?: string | null;
      title?: string | null;
    };
    _count?: {
      likes?: number;
      comments?: number;
      bookmarks?: number;
    };
  };
  featured?: boolean;
}

export function ArticleCard({ post, featured = false }: ArticleCardProps) {
  const [bookmarked, setBookmarked] = useState(false);

  const formattedDate = new Date(post.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const toggleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch(`/api/posts/${post.id}/bookmark`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setBookmarked(data.bookmarked);
      }
    } catch {
      // ignore
    }
  };

  if (featured) {
    return (
      <div className="group rounded-xl border border-gray-300 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
          <div className="md:col-span-6 relative aspect-[16/10] md:aspect-auto overflow-hidden bg-gray-100">
            <Link href={`/blog/${post.slug}`}>
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              />
            </Link>
            <div className="absolute top-3 left-3 flex gap-2">
              <span className="px-2.5 py-1 text-xs font-bold uppercase rounded bg-black text-white">
                Featured
              </span>
              <span className="px-2.5 py-1 text-xs font-bold uppercase rounded bg-blue-100 text-blue-900 border border-blue-300">
                {post.category}
              </span>
            </div>
          </div>

          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-gray-600 mb-3">
                <span className="font-semibold text-black">{formattedDate}</span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-black">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readingTime} min read
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-black">
                  <Eye className="w-3.5 h-3.5" />
                  {post.views} views
                </span>
              </div>

              <Link href={`/blog/${post.slug}`} className="block">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-black group-hover:text-blue-600 transition-colors leading-tight mb-3">
                  {post.title}
                </h2>
              </Link>

              <p className="text-black text-sm sm:text-base leading-relaxed line-clamp-3 mb-6">
                {post.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {post.author.image ? (
                  <img
                    src={post.author.image}
                    alt={post.author.name}
                    className="w-9 h-9 rounded-full object-cover border border-gray-300"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-black text-white font-bold flex items-center justify-center text-xs">
                    {post.author.name.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-black">{post.author.name}</p>
                  <p className="text-xs text-gray-700">{post.author.title || "Author"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-black">
                <button
                  onClick={toggleBookmark}
                  className="p-1.5 rounded hover:bg-gray-100"
                  title="Bookmark"
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      bookmarked ? "text-blue-600 fill-blue-600" : "text-black"
                    }`}
                  />
                </button>
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4 text-red-600 fill-red-600" />
                  {post._count?.likes ?? 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-gray-300 bg-white hover:border-gray-400 hover:shadow-md transition-all overflow-hidden">
      <div>
        <div className="relative aspect-[16/9] overflow-hidden bg-gray-100 border-b border-gray-200">
          <Link href={`/blog/${post.slug}`}>
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              loading="lazy"
            />
          </Link>
          <div className="absolute top-2.5 left-2.5">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-white/95 text-black border border-gray-300 shadow-sm">
              {post.category}
            </span>
          </div>
          <button
            onClick={toggleBookmark}
            className="absolute top-2.5 right-2.5 p-1 rounded bg-white/90 text-black border border-gray-300 hover:bg-white"
            title="Bookmark"
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${
                bookmarked ? "text-blue-600 fill-blue-600" : "text-black"
              }`}
            />
          </button>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-2">
            <span className="text-black">{formattedDate}</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-black">
              <Clock className="w-3 h-3" />
              {post.readingTime}m read
            </span>
          </div>

          <Link href={`/blog/${post.slug}`} className="block">
            <h3 className="text-lg font-bold text-black group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
              {post.title}
            </h3>
          </Link>

          <p className="mt-2 text-sm text-black leading-relaxed line-clamp-2">
            {post.summary}
          </p>
        </div>
      </div>

      <div className="px-4 sm:p-5 pt-3 pb-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {post.author.image ? (
            <img
              src={post.author.image}
              alt={post.author.name}
              className="w-7 h-7 rounded-full object-cover border border-gray-300"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-black text-white font-bold flex items-center justify-center text-xs">
              {post.author.name.charAt(0)}
            </div>
          )}
          <span className="text-xs font-bold text-black truncate max-w-[120px]">
            {post.author.name}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-black">
          <span className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-red-600" />
            {post._count?.likes ?? 0}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
            {post._count?.comments ?? 0}
          </span>
        </div>
      </div>
    </article>
  );
}
