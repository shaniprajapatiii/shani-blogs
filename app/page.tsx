import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/ArticleCard";
import {
  Search,
  PenTool,
  BookOpen,
  Cpu,
  WandSparkles,
  Terminal,
  GraduationCap,
  ArrowRight,
  Code2,
  ShieldCheck,
  Zap,
  Users,
  CheckCircle2,
  Layers,
  FileCode,
  Share2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {

  const [featuredPost, latestPosts, categoriesCount] = await Promise.all([
    prisma.post.findFirst({
      where: { published: true, featured: true },
      include: {
        author: { select: { id: true, name: true, image: true, title: true } },
        _count: { select: { likes: true, comments: true, bookmarks: true } },
      },
    }),

    prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        author: { select: { id: true, name: true, image: true, title: true } },
        _count: { select: { likes: true, comments: true, bookmarks: true } },
      },
    }),

    prisma.post.groupBy({
      by: ["category"],
      where: { published: true },
      _count: { _all: true },
    }),
  ]);

  const heroPost = featuredPost || latestPosts[0];
  const gridPosts = latestPosts.filter((p) => p.id !== heroPost?.id);

  const categoryIcons: Record<string, React.ReactNode> = {
    Technology: <Cpu className="w-5 h-5 text-blue-600" />,
    AI: <WandSparkles className="w-5 h-5 text-purple-600" />,
    Coding: <Terminal className="w-5 h-5 text-emerald-600" />,
    "College Life": <GraduationCap className="w-5 h-5 text-amber-600" />,
  };

  return (
    <div className="bg-white min-h-screen text-black">
      {/* Hero Section */}
      <section className="pt-16 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Author Badge Pill */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-gray-300 bg-gray-50 shadow-sm mb-6 transition-all hover:border-black duration-200">
          <div className="flex -space-x-1.5 overflow-hidden">
            <img
              className="inline-block h-6 w-6 rounded-full border-2 border-white object-cover"
              src="https://i.pravatar.cc/400?img=64"
              alt="Author"
            />
            <img
              className="inline-block h-6 w-6 rounded-full border-2 border-white object-cover"
              src="https://i.pravatar.cc/400?img=65"
              alt="Author"
            />
            <img
              className="inline-block h-6 w-6 rounded-full border-2 border-white object-cover"
              src="https://i.pravatar.cc/400?img=38"
              alt="Author"
            />
          </div>
          <span className="text-xs font-bold text-black">
            The Open Technical Publication Platform
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-black tracking-tight max-w-5xl mx-auto leading-[1.12]">
          Stories, Journeys, and Ideas for the Creatively Curious
        </h1>

        <p className="mt-6 text-base sm:text-xl text-black max-w-3xl mx-auto leading-relaxed font-normal">
          Summation connects engineers, researchers, and students through in-depth software architecture essays, machine learning breakdowns, and authentic career reflections.
        </p>

        {/* Search Bar */}
        <div className="mt-10 max-w-2xl mx-auto">
          <form action="/blog" method="GET" className="relative flex items-center">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              name="search"
              placeholder="Search tutorials, algorithms, systems design..."
              className="w-full pl-12 pr-32 py-3.5 rounded-xl border-2 border-gray-300 bg-white text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-black transition-colors shadow-sm"
            />
            <button
              type="submit"
              className="absolute right-2 px-7 py-2 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
            >
              Search
            </button>
          </form>

          {/* Quick Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs font-semibold text-black">
            <span className="text-gray-600">Explore Topics:</span>
            {["Technology", "AI", "Coding", "College Life"].map((cat) => (
              <Link
                key={cat}
                href={`/blog?category=${encodeURIComponent(cat)}`}
                className="px-3 py-1 rounded-md border border-gray-300 bg-white hover:bg-gray-100 transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Spotlight Story */}
      {heroPost && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-black"></span>
              <h2 className="text-xl font-extrabold text-black">
                Featured Spotlight Story
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-xs font-bold text-black hover:underline flex items-center gap-1"
            >
              Browse All Stories <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ArticleCard post={heroPost} featured={true} />
        </section>
      )}

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: "Technology", desc: "Cloud, Systems & Tooling" },
            { name: "AI", desc: "Transformers & LLM Benchmarks" },
            { name: "Coding", desc: "TypeScript & Clean Architecture" },
            { name: "College Life", desc: "Internships & Career Prep" },
          ]
          .map((cat) => {

            const count = categoriesCount.find((c) => c.category === cat.name)?._count._all || 0;

            return (
              <Link
                key={cat.name}
                href={`/blog?category=${encodeURIComponent(cat.name)}`}
                className="group p-5 rounded-xl border border-gray-300 bg-white hover:border-black hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 rounded-lg bg-gray-100 group-hover:scale-110 transition-transform duration-200">
                      {categoryIcons[cat.name] || <BookOpen className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-black">
                      {count} posts
                    </span>
                  </div>
                  <h3 className="font-bold text-black group-hover:underline transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-black mt-1 line-clamp-1">
                    {cat.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Latest Articles Feed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-2">
          <div>
            <h2 className="text-2xl font-extrabold text-black">
              Latest Technical Perspectives
            </h2>
            <p className="text-xs text-black mt-0.5">
              Articles and implementations written by real practitioners.
            </p>
          </div>
          <Link
            href="/blog"
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold border border-gray-300 hover:bg-gray-100 transition-colors"
          >
            <span>See All Articles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gridPosts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* What is SUMMATION? Platform Details & Mission */}
      <section className="py-20 bg-gray-50 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="px-3 py-1 text-sm font-bold uppercase tracking-wider rounded bg-black text-white font-mono">
              About Summation
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-black mt-4 leading-tight">
              An Engineering Publication Built for Technical Depth
            </h2>
            <p className="mt-3 text-base text-black leading-relaxed">
              Summation is an open platform where developers can publish real code tutorials, document distributed architectures, and read verified technical insights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-xl border border-gray-300 bg-white hover:border-black hover:shadow-lg transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center mb-4">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold text-black mb-2">
                Markdown & Code Syntax
              </h3>
              <p className="text-xs sm:text-sm text-black leading-relaxed">
                Full support for fenced code blocks, language tagging, one-click clipboard copying, and zero-bundle-size server parsing.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-xl border border-gray-300 bg-white hover:border-black hover:shadow-lg transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold text-black mb-2">
                Author Ownership & Customization
              </h3>
              <p className="text-xs sm:text-sm text-black leading-relaxed">
                Authors have full ownership over their articles. Customize titles, summaries, cover images, and drafts anytime from your dashboard.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-xl border border-gray-300 bg-white hover:border-black hover:shadow-lg transition-all duration-300">
              <div className="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center mb-4">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold text-black mb-2">
                Real Community Discussions
              </h3>
              <p className="text-xs sm:text-sm text-black leading-relaxed">
                Logged-in developers can read complete articles, bookmark favorites, leave constructive comments, and engage with authors directly.
              </p>
            </div>
          </div>

          {/* How Publishing Works */}
          <div className="mt-14 p-8 rounded-2xl border border-gray-300 bg-white">
            <h3 className="text-xl font-extrabold text-black mb-6 text-center">
              How Publishing on Summation Works
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-black text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <h4 className="text-sm font-bold text-black">Draft in Author Studio</h4>
                  <p className="text-xs text-black mt-1">
                    Write in Markdown with split live preview and auto-calculated reading time.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-black text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <h4 className="text-sm font-bold text-black">Tag & Select Cover</h4>
                  <p className="text-xs text-black mt-1">
                    Categorize under Technology, AI, Coding, or College Life with curated photography.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-black text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <h4 className="text-sm font-bold text-black">Publish Globally</h4>
                  <p className="text-xs text-black mt-1">
                    Instantly distributed with unique SEO slugs and reader engagement analytics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-2xl border-2 border-black bg-black p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Ready to publish your engineering insights?
            </h2>
            <p className="mt-2 text-sm text-gray-200">
              Join Summation today. Publish technical articles and unlock complete documentation from real engineers.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/create"
              className="px-5 py-3 rounded-lg text-sm font-bold border border-gray-500 text-white hover:bg-gray-900 transition-colors"
            >
              Start Writing
            </Link>
            <Link
              href="/login"
              className="px-5 py-3 rounded-lg text-sm font-bold border border-gray-500 text-white hover:bg-gray-900 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}