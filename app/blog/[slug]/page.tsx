import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { ArticleInteractions } from "@/components/ArticleInteractions";
import { ReadingProgressBar } from "@/components/ReadingProgressBar";
import {
  Clock,
  Eye,
  Calendar,
  User,
  Edit3,
  Lock,
  ArrowLeft,
  Share2,
  Tag,
  CheckCircle2,
} from "lucide-react";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!post) {
    return { title: "Article Not Found | SUMMATION" };
  }

  return {
    title: `${post.title} — SUMMATION`,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      images: [post.coverImage],
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;

  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      author: {
        select: { id: true, name: true, image: true, bio: true, title: true },
      },
      comments: {
        include: {
          author: { select: { id: true, name: true, image: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: { likes: true, bookmarks: true, comments: true },
      },
    },
  });

  if (!post || !post.published) {
    notFound();
  }

  // Increment views counter
  await prisma.post.update({
    where: { id: post.id },
    data: { views: { increment: 1 } },
  });

  const currentUser = await getCurrentUser();

  let isLiked = false;
  let isBookmarked = false;

  if (currentUser) {
    const [likeCheck, bookmarkCheck] = await Promise.all([
      prisma.like.findUnique({
        where: { postId_userId: { postId: post.id, userId: currentUser.id } },
      }),
      prisma.bookmark.findUnique({
        where: { postId_userId: { postId: post.id, userId: currentUser.id } },
      }),
    ]);
    isLiked = !!likeCheck;
    isBookmarked = !!bookmarkCheck;
  }

  // Fetch recommended related posts
  const relatedPosts = await prisma.post.findMany({
    where: {
      category: post.category,
      published: true,
      id: { not: post.id },
    },
    take: 3,
    orderBy: { views: "desc" },
    include: {
      author: { select: { id: true, name: true, image: true, title: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  const formattedDate = new Date(post.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // Split preview vs full content if unauthenticated
  const isAuthenticated = !!currentUser;
  const contentLines = post.content.split("\n");
  const previewContent = isAuthenticated
    ? post.content
    : contentLines.slice(0, 14).join("\n");

  const tagsList = post.tags
    ? post.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <div className="bg-white min-h-screen">
      {/* Scroll Reading Progress Bar */}
      <ReadingProgressBar />

      {/* Top Header & Breadcrumb Container */}
      <div className="border-b border-gray-200 bg-gray-50/50 py-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Articles</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase rounded bg-black text-white">
              {post.category}
            </span>

            {/* Author / Admin Edit Action */}
            {currentUser && (currentUser.id === post.author.id || currentUser.role === "ADMIN") && (
              <Link
                href={`/edit/${post.id}`}
                className="flex items-center gap-1 px-2.5 py-1 rounded border border-gray-300 bg-white text-xs font-bold text-black hover:bg-gray-100 transition-colors shadow-sm"
              >
                <Edit3 className="w-3 h-3 text-black" />
                <span>Edit Article</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Focused Editorial Article Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <article>
          {/* Article Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-black tracking-tight leading-[1.18] mb-6">
            {post.title}
          </h1>

          {/* Author & Publication Byline */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-gray-200 mb-8">
            <div className="flex items-center gap-3">
              {post.author.image ? (
                <img
                  src={post.author.image}
                  alt={post.author.name}
                  className="w-11 h-11 rounded-full object-cover border border-gray-300"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-black text-white font-bold text-sm flex items-center justify-center">
                  {post.author.name.charAt(0)}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-black">
                    {post.author.name}
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 fill-blue-50" />
                </div>
                <p className="text-xs text-gray-700 font-medium">
                  {post.author.title || "Summation Contributor"}
                </p>
              </div>
            </div>

            {/* Metrics */}
            <div className="flex items-center gap-3 text-xs font-semibold text-gray-700">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-500" />
                <span>{formattedDate}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>{post.readingTime} min read</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                <span>{post.views + 1} views</span>
              </span>
            </div>
          </div>

          {/* Abstract / Summary Quote */}
          <div className="p-5 rounded-xl bg-gray-50 border-l-4 border-black mb-10 text-black text-base sm:text-lg font-medium leading-relaxed">
            {post.summary}
          </div>

          {/* Featured Cover Image */}
          <div className="rounded-2xl overflow-hidden border border-gray-300 mb-10 bg-gray-100 aspect-[16/9] shadow-sm">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Article Body Content (Markdown) */}
          <div className="relative mb-14">
            <MarkdownRenderer content={previewContent} />

            {/* Paywall Gate for Unauthenticated Visitors */}
            {!isAuthenticated && (
              <div className="relative pt-16 -mt-24">
                {/* Gradient Fade Overlay */}
                <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-transparent via-white/80 to-white pointer-events-none" />

                {/* Gate Card */}
                <div className="relative z-10 p-8 sm:p-10 rounded-2xl border-2 border-black bg-white shadow-2xl text-center max-w-xl mx-auto">
                  <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-black text-black mb-2 tracking-tight">
                    Sign in to unlock the full article
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-800 leading-relaxed mb-6">
                    Join engineers and developers reading in-depth engineering breakdowns, AI algorithms, and code tutorials on Summation. Free and instantaneous.
                  </p>

                  <div className="space-y-3">
                    <Link
                      href={`/api/auth/google?redirect=/blog/${post.slug}`}
                      className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-sm font-bold text-black border border-gray-300 hover:bg-gray-50 transition-colors shadow-sm focus:ring-2 focus:ring-black"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>Continue with Google</span>
                    </Link>

                    <div className="flex gap-2">
                      <Link
                        href={`/login?redirect=/blog/${post.slug}`}
                        className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-black hover:bg-neutral-800 transition-colors text-center shadow-sm"
                      >
                        Sign In with Email
                      </Link>
                      <Link
                        href={`/register?redirect=/blog/${post.slug}`}
                        className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-black border border-gray-300 hover:bg-gray-100 transition-colors text-center"
                      >
                        Create Account
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Tags Section */}
          {tagsList.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 py-6 border-t border-gray-200 mb-8">
              <span className="text-xs font-bold text-gray-700 flex items-center gap-1 mr-1">
                <Tag className="w-3.5 h-3.5" /> Tags:
              </span>
              {tagsList.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-xs font-semibold text-black hover:bg-gray-200 transition-colors"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Author Biography Card */}
          <div className="p-6 sm:p-8 rounded-2xl border border-gray-300 bg-gray-50/75 mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {post.author.image ? (
              <img
                src={post.author.image}
                alt={post.author.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-black text-white font-bold text-xl flex items-center justify-center shrink-0">
                {post.author.name.charAt(0)}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-lg font-bold text-black">
                  Written by {post.author.name}
                </h4>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                  Author
                </span>
              </div>
              <p className="text-xs font-semibold text-blue-700 mb-2">
                {post.author.title || "Summation Contributor"}
              </p>
              <p className="text-xs text-gray-800 leading-relaxed">
                {post.author.bio ||
                  "Software developer and writer contributing real technical documentation and engineering research to Summation."}
              </p>
            </div>
          </div>

          {/* Real Interactivity: Likes, Bookmarks, and Comments */}
          {isAuthenticated && (
            <div className="mb-16">
              <ArticleInteractions
                postId={post.id}
                initialLikes={post._count.likes}
                initialLiked={isLiked}
                initialBookmarked={isBookmarked}
                comments={post.comments}
                currentUserId={currentUser?.id}
                currentUserRole={currentUser?.role}
              />
            </div>
          )}
        </article>

        {/* Recommended Next Reads in Category (3-Column Grid) */}
        {relatedPosts.length > 0 && (
          <section className="pt-12 border-t-2 border-gray-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-black text-black tracking-tight">
                  Recommended in {post.category}
                </h3>
                <p className="text-xs text-gray-700 mt-1">
                  Continue exploring technical engineering guides and articles.
                </p>
              </div>
              <Link
                href={`/blog?category=${encodeURIComponent(post.category)}`}
                className="text-xs font-bold text-black hover:underline"
              >
                View all in {post.category} &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blog/${rel.slug}`}
                  className="group flex flex-col bg-white border border-gray-300 rounded-xl overflow-hidden hover:border-black transition-all hover:shadow-md"
                >
                  <div className="h-36 bg-gray-100 overflow-hidden relative">
                    <img
                      src={rel.coverImage}
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-black text-white">
                      {rel.category}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-black group-hover:underline line-clamp-2 mb-2">
                        {rel.title}
                      </h4>
                      <p className="text-xs text-gray-700 line-clamp-2 leading-relaxed">
                        {rel.summary}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-600 font-medium">
                      <span>By {rel.author.name}</span>
                      <span>{rel.readingTime}m read</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
