# SUMMATION — High-Craft Publication Platform

**SUMMATION** is a publication platform for engineers, researchers, and creators. Crafted with the spatial precision of Figma and the speed of Replit, inspired by Nomod and Wix design systems.

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+)
- npm or pnpm
- MongoDB (local server or MongoDB Atlas)

### 2. Running Locally
```bash
# Install dependencies
npm install

# Configure MongoDB and the application secrets
copy .env.example .env

# Push the Prisma schema to MongoDB & generate Prisma Client
npx prisma db push

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the platform.

---

## 🔐 Authentication

There are no demo accounts, hard-coded users, or seeded articles. Create an account through
the registration page, or configure Google OAuth with real credentials in `.env`.
Administrator access must be granted directly in MongoDB by changing a trusted user's `role`
to `ADMIN`; it is never created by the application or exposed through registration.

---

## 🛠️ Tech Stack
- **Framework**: Next.js 16 (App Router, Server Components & Route Handlers)
- **Database & ORM**: MongoDB + Prisma 6
- **Styling**: Tailwind CSS v4 + Vanilla CSS Design Tokens
- **Icons**: Lucide React
- **Auth**: Google OAuth 2.0 + Bcrypt + Jose (JWT HttpOnly cookies)
