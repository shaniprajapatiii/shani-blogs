"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import {
  Heart,
  Bookmark,
  Share2,
  MessageSquare,
  Check,
  Send,
  Trash2,
} from "lucide-react";

interface Comment {
  id: string;
  content: string;
  createdAt: string | Date;
  author: {
    id: string;
    name: string;
    image?: string | null;
    title?: string | null;
  };
}

interface ArticleInteractionsProps {
  postId: string;
  initialLikes: number;
  initialLiked: boolean;
  initialBookmarked: boolean;
  comments: Comment[];
  currentUserId?: string | null;
  currentUserRole?: string | null;
}

export function ArticleInteractions({
  postId,
  initialLikes,
  initialLiked,
  initialBookmarked,
  comments: initialComments,
  currentUserId,
  currentUserRole,
}: ArticleInteractionsProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(initialLiked);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLike = async () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikes((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    if (nextLiked) {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.85 } });
    }

    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setLikes(data.count);
      }
    } catch {
      setLiked(!nextLiked);
      setLikes(initialLikes);
    }
  };

  const handleBookmark = async () => {
    const nextBookmarked = !bookmarked;
    setBookmarked(nextBookmarked);

    try {
      const res = await fetch(`/api/posts/${postId}/bookmark`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setBookmarked(data.bookmarked);
      }
    } catch {
      setBookmarked(!nextBookmarked);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submittingComment) return;

    if (!currentUserId) {
      window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
      return;
    }

    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });

      if (res.ok) {
        const data = await res.json();
        setComments([data.comment, ...comments]);
        setNewComment("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (res.ok) {
        setComments(comments.filter((c) => c.id !== commentId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Action Bar (GFG Style Feedback & Social Bar) */}
      <div className="p-4 rounded-xl border border-gray-300 bg-gray-50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Like Button */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
              liked
                ? "bg-red-50 border-red-300 text-red-600"
                : "bg-white border-gray-300 text-black hover:bg-gray-100"
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-red-600" : ""}`} />
            <span>{likes} Helpful</span>
          </button>

          {/* Bookmark Button */}
          <button
            onClick={handleBookmark}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
              bookmarked
                ? "bg-blue-50 border-blue-300 text-blue-600"
                : "bg-white border-gray-300 text-black hover:bg-gray-100"
            }`}
          >
            <Bookmark className={`w-4 h-4 ${bookmarked ? "fill-blue-600" : ""}`} />
            <span>{bookmarked ? "Saved" : "Save Article"}</span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-bold text-black hover:bg-gray-100"
          >
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? "URL Copied" : "Share"}</span>
          </button>
        </div>

        <a
          href="#comments-section"
          className="flex items-center gap-1 text-xs font-bold text-black hover:underline"
        >
          <MessageSquare className="w-4 h-4 text-blue-600" />
          <span>{comments.length} Comments</span>
        </a>
      </div>

      {/* Discussion Section */}
      <section id="comments-section" className="pt-6 border-t border-gray-200">
        <h3 className="text-xl font-bold text-black mb-4 flex items-center gap-2">
          <span>Discussion & Comments</span>
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-gray-200 text-black">
            {comments.length}
          </span>
        </h3>

        {/* Comment Input */}
        <form onSubmit={handleAddComment} className="mb-6">
          <div className="rounded-xl border border-gray-300 bg-white p-3">
            <textarea
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={
                currentUserId
                  ? "Write a constructive technical comment or question..."
                  : "Sign in with your account to leave a comment..."
              }
              className="w-full text-sm text-black placeholder:text-gray-500 focus:outline-none resize-none"
            />
            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="text-xs text-gray-500">Markdown syntax supported</span>
              <button
                type="submit"
                disabled={submittingComment || !newComment.trim()}
                className="flex items-center gap-1 px-4 py-1.5 rounded bg-black text-white text-xs font-bold hover:bg-gray-800 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submittingComment ? "Posting..." : "Post Comment"}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Comments List */}
        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="text-xs text-gray-500 italic py-2">
              No comments yet. Be the first to start the discussion!
            </p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="p-4 rounded-lg border border-gray-200 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {comment.author.image ? (
                      <img
                        src={comment.author.image}
                        alt={comment.author.name}
                        className="w-6 h-6 rounded-full object-cover border border-gray-300"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-black text-white font-bold text-[10px] flex items-center justify-center">
                        {comment.author.name.charAt(0)}
                      </div>
                    )}
                    <span className="text-xs font-bold text-black">{comment.author.name}</span>
                    <span className="text-[11px] text-gray-500 font-mono">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {(comment.author.id === currentUserId || currentUserRole === "ADMIN") && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-xs text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-black leading-relaxed pl-8">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
