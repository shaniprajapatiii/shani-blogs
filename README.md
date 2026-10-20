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

For Google OAuth, add the callback URL for every origin where the app runs under
**Google Cloud Console -> APIs & Services -> Credentials -> OAuth 2.0 Client IDs**:

```text
http://localhost:3000/api/auth/google/callback
https://your-production-domain.example/api/auth/google/callback
```

The app builds the callback URL from the origin of the current request, so the URL in Google
Cloud must match the browser's scheme, hostname, port, and path exactly. Do not add a trailing
slash or use a different domain alias.

---

## 🛠️ Tech Stack
- **Framework**: Next.js 16 (App Router, Server Components & Route Handlers)
- **Database & ORM**: MongoDB + Prisma 6
- **Styling**: Tailwind CSS v4 + Vanilla CSS Design Tokens
- **Icons**: Lucide React
- **Auth**: Google OAuth 2.0 + Bcrypt + Jose (JWT HttpOnly cookies)
