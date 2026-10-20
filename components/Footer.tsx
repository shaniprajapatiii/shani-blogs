import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-black flex items-center justify-center text-white font-mono font-bold text-sm">
                ∑
              </div>
              <span className="font-extrabold text-lg text-black font-sans">
                SUMMATION
              </span>
            </Link>
            <p className="text-sm text-gray-700 leading-relaxed">
              A computer science and technical publication platform for developers, students, and engineers.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3 font-mono">
              Categories
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/blog?category=Technology" className="text-gray-700 hover:text-black hover:underline">
                  Technology & Systems
                </Link>
              </li>
              <li>
                <Link href="/blog?category=AI" className="text-gray-700 hover:text-black hover:underline">
                  AI & Machine Learning
                </Link>
              </li>
              <li>
                <Link href="/blog?category=Coding" className="text-gray-700 hover:text-black hover:underline">
                  Coding & Architecture
                </Link>
              </li>
              <li>
                <Link href="/blog?category=College%20Life" className="text-gray-700 hover:text-black hover:underline">
                  College Life & Placements
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3 font-mono">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/blog" className="text-gray-700 hover:text-black hover:underline">
                  All Published Articles
                </Link>
              </li>
              <li>
                <Link href="/create" className="text-gray-700 hover:text-black hover:underline">
                  Write & Contribute
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-gray-700 hover:text-black hover:underline">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-gray-700 hover:text-black hover:underline">
                  Sign In / Google OAuth
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3 font-mono">
              Contribute
            </h4>
            <p className="text-xs text-gray-700 mb-3 leading-relaxed">
              Have technical insights or interview experience to share? Publish your article on Summation.
            </p>
            <Link
              href="/create"
              className="inline-block px-4 py-2 text-xs font-bold text-white bg-black hover:bg-gray-800 rounded-md transition-colors"
            >
              Start Writing
            </Link>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} SUMMATION. Real database-backed articles. All rights reserved.</p>
          <p className="font-semibold text-black">Built with Next.js, MongoDB, Prisma & Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
