# SUMMATION — High-Craft Publication Platform

**SUMMATION** is a publication platform for engineers, researchers, and creators. Crafted with the spatial precision of Figma and the speed of Replit, inspired by Nomod and Wix design systems.

---

## 🌟 Core Features & Architecture

### Level 1 — Must-Have Features
- **Responsive Homepage**: Hero showcase, spotlight story, live platform stats, author avatars, and category pills.
- **Blog Listing & Detail Pages**: Fully dynamic article feeds with cover images, author bios, estimated reading time, and view counts.
- **Create, Edit & Delete Posts**: Integrated markdown writing studio with live split preview, category selection, and cover image picker.
- **Prisma + SQLite Database Integration**: Zero hardcoded posts in React components. All articles, authors, comments, likes, and bookmarks are backed by a real relational database.
- **Google OAuth & Safe Authentication**: Native Google OAuth 2.0 flow + fast-pass Google test accounts + secure bcrypt credentials authentication with encrypted JWT HttpOnly cookies.
- **Search & Filtering**: Live search by keyword, author, or title with category pills (`Technology`, `AI`, `Coding`, `College Life`).

### Level 2 — Impressive Enhancements
- **Comments & Likes**: Interactive hearts with celebration confetti animations and a nested comment discussion engine.
- **User Dashboard & Profiles**: Dedicated creator workspace tracking published stories, active drafts, saved bookmarks, and total view/like metrics.
- **Drafts System**: Save unpublished drafts before going live.
- **Moderation & Admin Panel**: Real-time admin overview (`/admin`) for user management, system metrics, and post moderation.
- **Pagination & Sorting**: Clean pagination controls and sorting (Latest, Most Read, Oldest).

### Level 3 — Standout Engineering
- **Markdown & Code Syntax Highlighting**: Fenced code blocks with language tagging and one-click clipboard copying.
- **SEO-Friendly URLs**: Dynamic slug generation (`/blog/[slug]`) with metadata and OpenGraph social tags.
- **Dark Mode**: Seamless toggle between clean light theme and sleek high-contrast dark palette.
- **Automated Test Suite**: Automated verification script testing database models, hashing, slugs, and relations (`npm run test`).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+)
- npm or pnpm

### 2. Running Locally
```bash
# Install dependencies
npm install

# Push database schema & generate Prisma Client
npx prisma db push

# Seed authentic initial articles & users
npm run seed

# Run automated test suite
npm run test

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the platform.

---

## 🔑 Demo Accounts

| Role | Email | Password | Features |
| :--- | :--- | :--- | :--- |
| **Admin** | `shani@summation.dev` | `password123` | Full Admin Moderation (`/admin`), Post Deletion, Publishing |
| **AI Researcher** | `elena@summation.dev` | `password123` | Author Dashboard, Creating Posts, Commenting |
| **Student Fellow** | `marcus@summation.dev` | `password123` | College Life stories, Bookmarking, Drafting |
| **Google User** | *Click "Continue with Google"* | *One-Click* | Instant Google Verified session |

---

## 🛠️ Tech Stack
- **Framework**: Next.js 16 (App Router, Server Components & Route Handlers)
- **Database & ORM**: SQLite + Prisma 6
- **Styling**: Tailwind CSS v4 + Vanilla CSS Design Tokens
- **Icons**: Lucide React
- **Auth**: Google OAuth 2.0 + Bcrypt + Jose (JWT HttpOnly cookies)
