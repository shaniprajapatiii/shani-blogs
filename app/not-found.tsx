import React from "react";
import Link from "next/link";
import { Compass, BookOpen, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-white">
      <div className="max-w-lg w-full text-center space-y-6 p-8 border border-gray-300 rounded-2xl shadow-sm bg-white">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-100 border border-gray-300 flex items-center justify-center text-black font-mono text-2xl font-black">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-black tracking-tight">
            Article or Page Not Found
          </h1>
          <p className="text-xs text-gray-700 max-w-sm mx-auto leading-relaxed">
            The publication or resource you requested might have been relocated, unpublished, or the URL slug may contain a typo.
          </p>
        </div>

        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-left">
          <p className="text-xs font-bold text-black mb-2">Recommended directions:</p>
          <ul className="text-xs text-gray-700 space-y-1.5 list-disc list-inside">
            <li>Search across published technical guides in our library</li>
            <li>Explore trending categories: AI, Coding, Technology, and College Life</li>
            <li>Verify the spelling of the requested web address</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-black text-white hover:bg-neutral-800 text-xs font-bold transition-all shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5 text-white" />
            <span>Browse Library</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-gray-300 text-black hover:bg-gray-50 text-xs font-bold transition-all"
          >
            <Home className="w-3.5 h-3.5 text-black" />
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
