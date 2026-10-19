"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldAlert, Trash2, ExternalLink } from "lucide-react";

export default function AdminPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const res = await fetch("/api/admin");
      if (res.status === 403 || res.status === 401) {
        setError("Admin access required. Please sign in as an Administrator.");
        setLoading(false);
        return;
      }
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
      setError("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm("Are you sure you want to delete this article as admin?")) return;

    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-black font-bold">
        Loading admin moderation panel...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center bg-white">
        <div className="p-6 rounded-xl border border-red-300 bg-red-50">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto mb-2" />
          <h2 className="text-base font-bold text-red-800 mb-1">
            Admin Access Restricted
          </h2>
          <p className="text-xs text-red-700 mb-4">{error}</p>
          <Link
            href="/login"
            className="inline-block px-4 py-2 rounded bg-black text-white text-xs font-bold"
          >
            Sign in as Admin
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-6 border-b border-gray-200 mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-black">
            Platform Moderation & System Overview
          </h1>
          <p className="text-xs text-gray-700 mt-1">
            Global metrics, registered contributors, and article moderation controls.
          </p>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          <div className="p-4 rounded-lg border border-gray-300 bg-white">
            <span className="text-[11px] font-bold uppercase text-gray-600">Users</span>
            <p className="text-2xl font-extrabold text-black mt-0.5">{data.stats.totalUsers}</p>
          </div>
          <div className="p-4 rounded-lg border border-gray-300 bg-white">
            <span className="text-[11px] font-bold uppercase text-gray-600">Articles</span>
            <p className="text-2xl font-extrabold text-black mt-0.5">{data.stats.totalPosts}</p>
          </div>
          <div className="p-4 rounded-lg border border-gray-300 bg-white">
            <span className="text-[11px] font-bold uppercase text-gray-600">Views</span>
            <p className="text-2xl font-extrabold text-black mt-0.5">{data.stats.totalViews}</p>
          </div>
          <div className="p-4 rounded-lg border border-gray-300 bg-white">
            <span className="text-[11px] font-bold uppercase text-gray-600">Likes</span>
            <p className="text-2xl font-extrabold text-black mt-0.5">{data.stats.totalLikes}</p>
          </div>
          <div className="p-4 rounded-lg border border-gray-300 bg-white">
            <span className="text-[11px] font-bold uppercase text-gray-600">Comments</span>
            <p className="text-2xl font-extrabold text-black mt-0.5">{data.stats.totalComments}</p>
          </div>
        </div>

        {/* All Posts Table */}
        <div className="border border-gray-300 rounded-xl bg-white p-5 mb-8">
          <h2 className="text-base font-bold text-black mb-4">
            All Published Articles ({data.allPosts.length})
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-600 font-bold uppercase">
                  <th className="pb-2">Title</th>
                  <th className="pb-2">Author</th>
                  <th className="pb-2">Category</th>
                  <th className="pb-2">Views</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.allPosts.map((post: any) => (
                  <tr key={post.id} className="hover:bg-gray-50">
                    <td className="py-3 pr-2 font-bold text-black max-w-xs truncate">
                      <Link href={`/blog/${post.slug}`} className="hover:underline">
                        {post.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-2 text-black">{post.author.name}</td>
                    <td className="py-3 pr-2 font-semibold text-blue-700">{post.category}</td>
                    <td className="py-3 pr-2 font-mono text-black">{post.views}</td>
                    <td className="py-3 pr-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-800">
                        {post.published ? "Live" : "Draft"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="p-1 text-black hover:bg-gray-100 rounded"
                          title="View"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
