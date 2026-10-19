"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected errors to console (or telemetry service like Sentry)
    console.error("Application runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-white">
      <div className="max-w-md w-full text-center space-y-6 p-8 border border-gray-300 rounded-2xl shadow-sm bg-white">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-black tracking-tight">
            Something unexpected occurred
          </h1>
          <p className="text-xs text-gray-700 leading-relaxed">
            An application error was encountered while processing this request. Our engineering logs have captured this incident.
          </p>
          {error.digest && (
            <p className="text-[11px] font-mono text-gray-700 bg-gray-100 p-2 rounded border border-gray-200">
              Reference Digest: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-black text-white hover:bg-neutral-800 text-xs font-bold transition-all shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 text-white" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-gray-300 text-black hover:bg-gray-50 text-xs font-bold transition-all"
          >
            <Home className="w-3.5 h-3.5 text-black" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
