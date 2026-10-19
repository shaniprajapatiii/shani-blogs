"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Bookmark,
  User,
  Eye,
  Heart,
  MessageSquare,
  PenTool,
  Trash2,
  ExternalLink,
  Check,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"published" | "drafts" | "bookmarks" | "profile">("published");

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/user/dashboard");
      if (res.status === 401) {
        router.push("/login?redirect=/dashboard");
        return;
      }
      const json = await res.json();
      setData(json);

      if (json.user) {
        setName(json.user.name || "");
        setBio(json.user.bio || "");
        setTitle(json.user.title || "");
        setImage(json.user.image || "");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess(false);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, title, image }),
      });
      if (res.ok) {
        setProfileSuccess(true);
        setTimeout(() => setProfileSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this story?")) return;

    try {
      const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-black">
        <p className="text-sm font-bold">Loading creator dashboard...</p>
      </div>
    );
  }

  if (!data?.user) return null;

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* User Profile Header */}
        <div className="p-6 rounded-xl border border-gray-300 bg-white shadow-sm mb-8 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            {data.user.image ? (
              <img
                src={data.user.image}
                alt={data.user.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-black"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-black text-white font-bold text-xl flex items-center justify-center">
                {data.user.name.charAt(0)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h1 className="text-2xl font-extrabold text-black">
                  {data.user.name}
                </h1>
                {data.user.role === "ADMIN" && (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-purple-100 text-purple-900">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-700 font-semibold mt-0.5">
                {data.user.email} • {data.user.title || "Summation Contributor"}
              </p>
              <p className="text-xs text-black mt-2 max-w-lg leading-relaxed">
                {data.user.bio || "No biography added yet."}
              </p>
            </div>
          </div>

          <Link
            href="/create"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold text-white bg-black hover:bg-gray-800 transition-colors"
          >
            <PenTool className="w-4 h-4" />
            <span>Write New Article</span>
          </Link>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-xl border border-gray-300 bg-white">
            <span className="text-xs font-bold uppercase text-gray-600">Published</span>
            <p className="text-2xl font-extrabold text-black mt-1">
              {data.stats.publishedCount}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-gray-300 bg-white">
            <span className="text-xs font-bold uppercase text-gray-600">Drafts</span>
            <p className="text-2xl font-extrabold text-black mt-1">
              {data.stats.draftsCount}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-gray-300 bg-white">
            <span className="text-xs font-bold uppercase text-gray-600">Total Views</span>
            <p className="text-2xl font-extrabold text-black mt-1">
              {data.stats.totalViews}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-gray-300 bg-white">
            <span className="text-xs font-bold uppercase text-gray-600">Total Likes</span>
            <p className="text-2xl font-extrabold text-black mt-1">
              {data.stats.totalLikes}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab("published")}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
              activeTab === "published"
                ? "border-black text-black"
                : "border-transparent text-gray-600 hover:text-black"
            }`}
          >
            Published ({data.publishedPosts.length})
          </button>
          <button
            onClick={() => setActiveTab("drafts")}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
              activeTab === "drafts"
                ? "border-black text-black"
                : "border-transparent text-gray-600 hover:text-black"
            }`}
          >
            Drafts ({data.drafts.length})
          </button>
          <button
            onClick={() => setActiveTab("bookmarks")}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
              activeTab === "bookmarks"
                ? "border-black text-black"
                : "border-transparent text-gray-600 hover:text-black"
            }`}
          >
            Saved Bookmarks ({data.bookmarks.length})
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
              activeTab === "profile"
                ? "border-black text-black"
                : "border-transparent text-gray-600 hover:text-black"
            }`}
          >
            Profile Settings
          </button>
        </div>

        {/* Tab 1: Published Articles */}
        {activeTab === "published" && (
          <div className="space-y-3">
            {data.publishedPosts.length === 0 ? (
              <div className="text-center py-12 border border-gray-200 rounded-xl bg-gray-50">
                <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-black">No published articles yet.</p>
                <Link
                  href="/create"
                  className="inline-block mt-3 px-3 py-1.5 bg-black text-white text-xs font-bold rounded"
                >
                  Write an article
                </Link>
              </div>
            ) : (
              data.publishedPosts.map((post: any) => (
                <div
                  key={post.id}
                  className="p-4 rounded-xl border border-gray-300 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase text-blue-700">
                      {post.category}
                    </span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block text-base font-bold text-black hover:text-blue-600 transition-colors"
                    >
                      {post.title}
                    </Link>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-700 font-semibold">
                      <span>{post.views} Views</span>
                      <span>•</span>
                      <span>{post._count.likes} Likes</span>
                      <span>•</span>
                      <span>{post._count.comments} Comments</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="p-1.5 border border-gray-300 rounded hover:bg-gray-100 text-black"
                      title="View article"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <Link
                      href={`/edit/${post.id}`}
                      className="px-3 py-1 text-xs font-bold rounded border border-gray-300 text-black hover:bg-gray-100"
                    >
                      Edit & Customize
                    </Link>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Drafts */}
        {activeTab === "drafts" && (
          <div className="space-y-3">
            {data.drafts.length === 0 ? (
              <div className="text-center py-12 border border-gray-200 rounded-xl bg-gray-50">
                <PenTool className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-black">No active drafts.</p>
              </div>
            ) : (
              data.drafts.map((post: any) => (
                <div
                  key={post.id}
                  className="p-4 rounded-xl border border-gray-300 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase text-amber-700">
                      Draft • {post.category}
                    </span>
                    <h4 className="text-base font-bold text-black">{post.title}</h4>
                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">{post.summary}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/edit/${post.id}`}
                      className="px-3 py-1.5 text-xs font-bold rounded bg-black text-white hover:bg-gray-800"
                    >
                      Continue Writing
                    </Link>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Bookmarks */}
        {activeTab === "bookmarks" && (
          <div className="space-y-3">
            {data.bookmarks.length === 0 ? (
              <div className="text-center py-12 border border-gray-200 rounded-xl bg-gray-50">
                <Bookmark className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-black">No bookmarked articles.</p>
              </div>
            ) : (
              data.bookmarks.map((post: any) => (
                <div
                  key={post.id}
                  className="p-4 rounded-xl border border-gray-300 bg-white flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase text-blue-700">
                      {post.category}
                    </span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block text-base font-bold text-black hover:text-blue-600"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-gray-600">By {post.author.name}</p>
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="px-3 py-1.5 text-xs font-bold rounded border border-gray-300 text-black hover:bg-gray-100"
                  >
                    Read
                  </Link>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Profile Settings */}
        {activeTab === "profile" && (
          <div className="max-w-xl border border-gray-300 rounded-xl p-6 bg-white">
            <h3 className="text-lg font-bold text-black mb-4">Update Profile Information</h3>

            {profileSuccess && (
              <div className="mb-4 p-3 rounded bg-green-50 border border-green-300 text-xs text-green-800 font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-black mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded border border-gray-300 text-black focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-black mb-1">
                  Headline / Role Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded border border-gray-300 text-black focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-black mb-1">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded border border-gray-300 text-black focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-black mb-1">
                  Author Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded border border-gray-300 text-black focus:outline-none focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-2 rounded bg-black text-white text-xs font-bold hover:bg-gray-800 disabled:opacity-50"
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
