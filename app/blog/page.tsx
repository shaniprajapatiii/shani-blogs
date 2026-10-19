import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/ArticleCard";
import { Search, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

interface BlogPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    sort?: string;
    page?: string;
  }>;
}

const CATEGORIES = ["All", "Technology", "AI", "Coding", "College Life"];

export default async function BlogIndexPage({ searchParams }: BlogPageProps) {
  const sp = await searchParams;
  const currentCategory = sp.category || "All";
  const searchQuery = sp.search || "";
  const sort = sp.sort || "latest";
  const currentPage = Math.max(1, parseInt(sp.page || "1", 10));
  const limit = 6;
  const skip = (currentPage - 1) * limit;

  const where: any = { published: true };

  if (currentCategory !== "All") {
    where.category = { equals: currentCategory };
  }

  if (searchQuery.trim() !== "") {
    where.OR = [
      { title: { contains: searchQuery } },
      { summary: { contains: searchQuery } },
      { content: { contains: searchQuery } },
      { author: { name: { contains: searchQuery } } },
    ];
  }

  let orderBy: any = { createdAt: "desc" };
  if (sort === "popular") {
    orderBy = { views: "desc" };
  } else if (sort === "oldest") {
    orderBy = { createdAt: "asc" };
  }

  const [posts, totalCount, categoryCounts] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        author: { select: { id: true, name: true, image: true, title: true } },
        _count: { select: { likes: true, comments: true, bookmarks: true } },
      },
    }),
    prisma.post.count({ where }),
    prisma.post.groupBy({
      by: ["category"],
      where: { published: true },
      _count: { _all: true },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-4">
          <Link href="/" className="text-black hover:underline">
            Home
          </Link>
          <span>/</span>
          <span className="text-black font-bold">Articles Directory</span>
        </div>

        <div className="border-b border-gray-200 pb-6 mb-8">
          <h1 className="text-3xl font-extrabold text-black tracking-tight">
            Articles & Documentation Directory
          </h1>
          <p className="mt-1 text-sm text-black">
            Read comprehensive tutorials, engineering principles, and deep dives.
          </p>
        </div>

        {/* Filter and Search Box */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 sm:p-5 mb-8">
          <form action="/blog" method="GET" className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="search"
                defaultValue={searchQuery}
                placeholder="Search articles by keyword or author..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 bg-white text-sm text-black focus:outline-none focus:border-blue-600"
              />
              {currentCategory !== "All" && (
                <input type="hidden" name="category" value={currentCategory} />
              )}
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <span className="text-xs font-bold text-black">Sort:</span>
              <select
                name="sort"
                defaultValue={sort}
                className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-black focus:outline-none focus:border-blue-600"
              >
                <option value="latest">Latest Published</option>
                <option value="popular">Most Read / Popular</option>
                <option value="oldest">Oldest First</option>
              </select>
              <button
                type="submit"
                className="px-4 py-1.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-lg transition-colors"
              >
                Filter
              </button>
            </div>
          </form>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-200">
            <span className="text-xs font-bold text-black mr-1">Categories:</span>
            {CATEGORIES.map((cat) => {
              const count =
                cat === "All"
                  ? totalCount
                  : categoryCounts.find((c) => c.category === cat)?._count._all || 0;
              const isSelected = currentCategory === cat;

              return (
                <Link
                  key={cat}
                  href={`/blog?category=${encodeURIComponent(cat)}${
                    searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ""
                  }${sort ? `&sort=${sort}` : ""}`}
                  className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                    isSelected
                      ? "bg-black text-white border-black"
                      : "bg-white text-black border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {cat} ({count})
                </Link>
              );
            })}
          </div>
        </div>

        {/* Search Results Summary */}
        {(searchQuery || currentCategory !== "All") && (
          <div className="flex items-center justify-between mb-6">
            <p className="text-xs font-bold text-black">
              Found {totalCount} {totalCount === 1 ? "article" : "articles"} in category "{currentCategory}"
            </p>
            <Link href="/blog" className="text-xs font-bold text-red-600 hover:underline">
              Clear Filters
            </Link>
          </div>
        )}

        {/* Articles Grid */}
        {posts.length === 0 ? (
          <div className="text-center py-16 border border-gray-200 rounded-xl bg-gray-50">
            <BookOpen className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <h3 className="text-base font-bold text-black">No articles found</h3>
            <p className="text-xs text-gray-600 mt-1">Try adjusting your search criteria.</p>
            <Link
              href="/blog"
              className="inline-block mt-3 px-3.5 py-1.5 text-xs font-bold bg-black text-white rounded"
            >
              Reset
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            {currentPage > 1 && (
              <Link
                href={`/blog?page=${currentPage - 1}${
                  currentCategory !== "All" ? `&category=${encodeURIComponent(currentCategory)}` : ""
                }${searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ""}${
                  sort ? `&sort=${sort}` : ""
                }`}
                className="flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 text-xs font-bold text-black hover:bg-gray-100"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </Link>
            )}

            <span className="px-3 py-1.5 text-xs font-mono font-bold text-black">
              Page {currentPage} of {totalPages}
            </span>

            {currentPage < totalPages && (
              <Link
                href={`/blog?page=${currentPage + 1}${
                  currentCategory !== "All" ? `&category=${encodeURIComponent(currentCategory)}` : ""
                }${searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ""}${
                  sort ? `&sort=${sort}` : ""
                }`}
                className="flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 text-xs font-bold text-black hover:bg-gray-100"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
