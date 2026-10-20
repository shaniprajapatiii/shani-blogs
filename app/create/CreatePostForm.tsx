"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import {
  PenTool,
  Eye,
  Columns,
  Save,
  Send,
  Clock,
  Code,
  Bold,
  Italic,
  Heading,
  List,
  Quote,
} from "lucide-react";

const CATEGORIES = ["Technology", "AI", "Coding", "College Life"];

const DEFAULT_COVERS = [
  { name: "Code Architecture", url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=675&fit=crop" },
  { name: "AI & Neural Networks", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&h=675&fit=crop" },
  { name: "Algorithms & Dev", url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=675&fit=crop" },
  { name: "Campus & Career", url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&h=675&fit=crop" },
];

export default function CreatePostForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Technology");
  const [coverImage, setCoverImage] = useState(DEFAULT_COVERS[0].url);
  const [customCover, setCustomCover] = useState("");
  const [activeTab, setActiveTab] = useState<"write" | "preview" | "split">("split");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const insertFormatting = (prefix: string, suffix: string = "") => {
    const textarea = document.getElementById("editor-textarea") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const replacement = `${prefix}${selectedText || "text"}${suffix}`;

    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + (selectedText.length || 4)
      );
    }, 0);
  };

  const handleSubmit = async (publishLive: boolean) => {
    if (!title.trim() || !content.trim()) {
      setError("Please provide both an article title and body content.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const finalCover = customCover.trim() || coverImage;

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          content,
          category,
          coverImage: finalCover,
          published: publishLive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push(`/login?redirect=/create`);
          return;
        }
        throw new Error(data.error || "Failed to save article");
      }

      if (publishLive) {
        router.push(`/blog/${data.post.slug}`);
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
              Author Studio — Write Technical Article
            </h1>
            <p className="text-xs sm:text-sm text-gray-700 mt-1">
              Format your tutorial or research in Markdown. Add code blocks, lists, and headings like on GeeksforGeeks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold border border-gray-300 text-black hover:bg-gray-100 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>Save as Draft</span>
            </button>

            <button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs sm:text-sm font-bold text-white bg-black hover:bg-gray-800 disabled:opacity-50 shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? "Publishing..." : "Publish Article"}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-300 text-xs sm:text-sm text-red-700 font-semibold">
            {error}
          </div>
        )}

        {/* Article Metadata Fields */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-xl border border-gray-300 bg-white">
          <div className="md:col-span-2 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-black mb-1">
                Article Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Complete Guide to Binary Search Tree in TypeScript"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-base font-bold text-black focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-black mb-1">
                Short Summary / Overview
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief explanation of the algorithm or topic..."
                className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm text-black focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-black mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm font-bold text-black focus:outline-none focus:border-blue-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-between">
              <span className="text-xs text-black font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                Reading Time
              </span>
              <span className="text-xs font-mono font-bold text-black">
                {readingTime} min (~{wordCount} words)
              </span>
            </div>
          </div>
        </div>

        {/* Cover Image Selector */}
        <div className="mt-6 p-6 rounded-xl border border-gray-300 bg-white space-y-3">
          <label className="block text-xs font-bold uppercase text-black">
            Cover Image
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DEFAULT_COVERS.map((preset) => {
              const isSelected = coverImage === preset.url && !customCover.trim();
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setCoverImage(preset.url);
                    setCustomCover("");
                  }}
                  className={`relative rounded-lg overflow-hidden aspect-video border-2 text-left transition-all ${
                    isSelected ? "border-black ring-2 ring-black" : "border-gray-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                  <span className="absolute inset-x-0 bottom-0 bg-black/80 text-[10px] font-bold text-white px-2 py-0.5 truncate block">
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            <input
              type="url"
              value={customCover}
              onChange={(e) => setCustomCover(e.target.value)}
              placeholder="Or enter a custom cover image URL (e.g. Unsplash URL)..."
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 text-black focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Markdown Toolbar & Editor */}
        <div className="mt-6 rounded-xl border border-gray-300 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-300 gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => insertFormatting("## ", "")}
                className="p-1.5 rounded hover:bg-gray-200 text-black"
                title="Heading 2"
              >
                <Heading className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("**", "**")}
                className="p-1.5 rounded hover:bg-gray-200 text-black"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("*", "*")}
                className="p-1.5 rounded hover:bg-gray-200 text-black"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("```typescript\n", "\n```")}
                className="p-1.5 rounded hover:bg-gray-200 text-black"
                title="Code Block"
              >
                <Code className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("> ")}
                className="p-1.5 rounded hover:bg-gray-200 text-black"
                title="Quote"
              >
                <Quote className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("- ")}
                className="p-1.5 rounded hover:bg-gray-200 text-black"
                title="List"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 bg-gray-200 p-0.5 rounded text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab("write")}
                className={`px-2.5 py-1 rounded ${activeTab === "write" ? "bg-white text-black shadow-sm" : "text-gray-700"}`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("split")}
                className={`hidden sm:inline-block px-2.5 py-1 rounded ${activeTab === "split" ? "bg-white text-black shadow-sm" : "text-gray-700"}`}
              >
                Split View
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`px-2.5 py-1 rounded ${activeTab === "preview" ? "bg-white text-black shadow-sm" : "text-gray-700"}`}
              >
                Preview
              </button>
            </div>
          </div>

          <div className={`grid ${activeTab === "split" ? "grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-gray-300" : "grid-cols-1"}`}>
            {(activeTab === "write" || activeTab === "split") && (
              <div className="p-4 sm:p-5">
                <textarea
                  id="editor-textarea"
                  rows={20}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your technical article body here using Markdown... Use ## for headings, ```lang for syntax-highlighted code blocks, - for lists."
                  className="w-full bg-white text-sm sm:text-base text-black placeholder:text-gray-400 focus:outline-none font-mono leading-relaxed resize-y"
                />
              </div>
            )}

            {(activeTab === "preview" || activeTab === "split") && (
              <div className="p-4 sm:p-5 overflow-y-auto max-h-[550px] bg-gray-50/50">
                <div className="text-xs font-mono font-bold uppercase text-gray-500 mb-3 pb-1 border-b border-gray-200">
                  Live Preview Output
                </div>
                {content.trim() ? (
                  <MarkdownRenderer content={content} />
                ) : (
                  <p className="text-xs text-gray-400 italic py-8 text-center">
                    Rendered preview appears here in real-time...
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
