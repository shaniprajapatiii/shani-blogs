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
  Trash2,
  Clock,
  Bold,
  Italic,
  Heading,
  Code,
  Quote,
  List,
} from "lucide-react";

interface EditFormProps {
  post: {
    id: string;
    title: string;
    slug: string;
    summary: string;
    content: string;
    category: string;
    coverImage: string;
    published: boolean;
  };
}

const CATEGORIES = ["Technology", "AI", "Coding", "College Life"];

export function EditForm({ post }: EditFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(post.title);
  const [summary, setSummary] = useState(post.summary);
  const [content, setContent] = useState(post.content);
  const [category, setCategory] = useState(post.category);
  const [coverImage, setCoverImage] = useState(post.coverImage);
  const [published, setPublished] = useState(post.published);
  const [activeTab, setActiveTab] = useState<"write" | "preview" | "split">("split");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const handleUpdate = async (publishStatus: boolean) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          content,
          category,
          coverImage,
          published: publishStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update article");

      if (publishStatus) {
        router.push(`/blog/${post.slug}`);
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Failed to update article");
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to permanently delete this article?")) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete post");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
              Edit & Customize Article
            </h1>
            <p className="text-xs sm:text-sm text-gray-700 mt-1">
              Customize content, category, and cover image for this article.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 border border-red-300 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isDeleting ? "Deleting..." : "Delete"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleUpdate(false)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold border border-gray-300 text-black hover:bg-gray-100"
            >
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              onClick={() => handleUpdate(true)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-5 py-1.5 rounded-lg text-xs font-bold text-white bg-black hover:bg-gray-800"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? "Updating..." : "Update & Publish"}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-300 text-xs text-red-700 font-semibold">
            {error}
          </div>
        )}

        {/* Form fields */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-xl border border-gray-300 bg-white">
          <div className="md:col-span-2 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-black mb-1">
                Article Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-base font-bold text-black focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-black mb-1">
                Summary / Excerpt
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm text-black focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-black mb-1">
                Category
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

            <div>
              <label className="block text-xs font-bold uppercase text-black mb-1">
                Cover Image URL
              </label>
              <input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 text-black focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Editor Body */}
        <div className="mt-6 rounded-xl border border-gray-300 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-300">
            <span className="text-xs font-bold font-mono text-black">
              {readingTime} min read (~{wordCount} words)
            </span>

            <div className="flex items-center gap-1 bg-gray-200 p-0.5 rounded text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab("write")}
                className={`px-2.5 py-1 rounded ${activeTab === "write" ? "bg-white text-black shadow-sm" : "text-gray-700"}`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("split")}
                className={`hidden sm:inline-block px-2.5 py-1 rounded ${activeTab === "split" ? "bg-white text-black shadow-sm" : "text-gray-700"}`}
              >
                Split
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
                  rows={20}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-white text-sm sm:text-base text-black placeholder:text-gray-400 focus:outline-none font-mono leading-relaxed resize-y"
                />
              </div>
            )}

            {(activeTab === "preview" || activeTab === "split") && (
              <div className="p-4 sm:p-5 overflow-y-auto max-h-[550px] bg-gray-50/50">
                <MarkdownRenderer content={content} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
