# SUMMATION

SUMMATION is a full-stack technical publication platform that combines an article directory, Markdown authoring studio, community interactions, creator analytics, profile management, and an administrator moderation dashboard.

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Routes](#application-routes)
- [Architecture](#architecture)
- [Data Model](#data-model)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Database Setup](#database-setup)
- [Google OAuth Setup](#google-oauth-setup)
- [API Reference](#api-reference)
- [Authentication and Authorization](#authentication-and-authorization)
- [Security](#security)
- [SEO and Discovery](#seo-and-discovery)
- [Available Commands](#available-commands)
- [Production Deployment](#production-deployment)
- [Project Structure](#project-structure)
- [Operational Notes](#operational-notes)

## Overview

SUMMATION provides:

- A public, searchable article catalog.
- Featured and latest-post discovery on the home page.
- Category and full-text filtering across titles, summaries, content, and author names.
- A server-rendered article reading experience.
- Markdown publishing with live, write-only, and split editor modes.
- Draft and published article states.
- Likes, bookmarks, comments, view counts, and related articles.
- Individual creator dashboards with publishing metrics.
- Role-based administrator metrics and moderation tools.

The application uses the Next.js App Router, React Server Components, client components, MongoDB, Prisma, and server-side Route Handlers.

## Key Features

### Publishing

- Create articles as drafts or publish them immediately.
- Edit titles, summaries, content, categories, cover image URLs, and publication state.
- Delete articles as the author or an administrator.
- Generate URL-safe slugs automatically.
- Calculate reading time at approximately 200 words per minute.
- Provide preset Unsplash cover images or a custom cover URL.
- Organize content under Technology, AI, Coding, College Life, Design, and Career.

### Authoring

- Write and preview Markdown.
- Insert headings, bold text, italics, code, lists, and blockquotes.
- Render fenced code blocks with language labels and copy controls.
- Switch between write, preview, and split modes.
- See live word count and estimated reading time.

### Reading and Community

- Browse a paginated article directory.
- Search by title, summary, article content, or author name.
- Sort by latest, oldest, or most viewed.
- Filter by category.
- Increment and display article view counts.
- Toggle likes and bookmarks.
- Post and delete comments.
- Display confetti when a user likes an article.
- Copy article URLs and view reading progress.
- Show related articles from the same category.

Unauthenticated users receive a 14-line preview of article content; authenticated users receive the complete article body.

### Creator Dashboard

- View published articles and drafts.
- View saved bookmarks.
- Update name, headline/title, avatar URL, and biography.
- Track published post count, draft count, views, and likes.
- Open, edit, or delete owned posts.

### Administration

- Restrict the admin section to users with the `ADMIN` role.
- View platform totals for users, posts, views, likes, and comments.
- Review the latest registered users.
- View and delete all articles.

## Technology Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16.2.6 using the App Router |
| UI | React 19.2.4 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 and application CSS |
| Database | MongoDB |
| ORM | Prisma 6.19.3 |
| Authentication | Bcrypt password hashing, Google OAuth 2.0, Jose JWT cookies |
| Icons | Lucide React |
| Interactions | Canvas Confetti |
| Validation | Server-side request and field validation |

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Home page with featured article, latest posts, categories, and platform overview |
| `/blog` | Searchable, filterable, paginated article directory |
| `/blog/[slug]` | Individual article, comments, interactions, and related posts |
| `/login` | Credential and Google sign-in |
| `/register` | Credential and Google registration |
| `/create` | Markdown authoring studio |
| `/edit/[id]` | Article editing for authors and administrators |
| `/dashboard` | Creator posts, drafts, bookmarks, analytics, and profile settings |
| `/admin` | Administrator metrics and moderation panel |
| `/sitemap.xml` | Dynamically generated article sitemap |
| `/robots.txt` | Search crawler rules |

## Architecture

```text
Browser / Next.js Client Components
              |
              v
App Router Pages and Layout
              |
              v
Route Handlers under app/api
              |
              v
Authentication Helpers + Prisma Client
              |
              v
MongoDB
```

Server Components are used for public article pages and public data reads. Interactive areas use client components that call JSON Route Handlers. Sessions are validated by signed JWT cookies, and protected operations retrieve the current user from the session before changing data.

## Data Model

The Prisma schema is in `prisma/schema.prisma`.

### `User`

- Object ID primary key
- Unique email
- Name, optional password hash, image, biography, title, and role
- Authentication provider (`credentials` or `google`)
- Creation and update timestamps
- Related posts, comments, likes, and bookmarks

### `Post`

- Object ID primary key
- Unique slug
- Title, summary, Markdown content, cover image, category, tags, and reading time
- Featured and published flags
- View count
- Creation and update timestamps
- Author relation
- Related comments, likes, and bookmarks

### `Comment`

- Object ID primary key
- Comment content
- Post and author relations
- Creation and update timestamps

### `Like`

- Post and user relations
- Unique constraint on the post/user pair
- Creation timestamp

### `Bookmark`

- Post and user relations
- Unique constraint on the post/user pair
- Creation timestamp

Deleting a user or post cascades to dependent comments, likes, and bookmarks according to the Prisma schema.

## Environment Variables

Copy `.env.example` to `.env` before local development:

```powershell
Copy-Item .env.example .env
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MongoDB connection string |
| `NEXT_PUBLIC_APP_URL` | Recommended | Public origin used for the sitemap and robots metadata |
| `JWT_SECRET` | Yes | Secret used to sign and verify 30-day session JWTs |
| `GOOGLE_CLIENT_ID` | For Google OAuth | Google OAuth application client ID |
| `GOOGLE_CLIENT_SECRET` | For Google OAuth | Google OAuth application client secret |

Development defaults exist for MongoDB and the JWT secret, but production mode requires `DATABASE_URL` and rejects missing or insecure JWT secrets. Generate a production secret of at least 32 characters:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
[Convert]::ToBase64String($bytes)
```


## Local Development

### Prerequisites

- Node.js 20.9 or newer
- npm
- A local MongoDB server or MongoDB Atlas cluster

### Installation

```powershell
npm install
Copy-Item .env.example .env
```

Update `.env` with your MongoDB URI and application secret.

### Generate Prisma Client and Push the Schema

```powershell
npx prisma generate
npx prisma db push
```

`prisma db push` applies the MongoDB schema shape without migrations.

### Start the Development Server

```powershell
npm run dev
```

Open `http://localhost:3000`.

## Database Setup

### Local MongoDB

Use the default local connection:

```text
mongodb://127.0.0.1:27017/summation
```

Ensure MongoDB is running before starting Next.js or running Prisma commands.

### MongoDB Atlas

Use a connection string in this form:

```text
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/summation
```

Allow the application host address in the Atlas network access configuration, then run:

```powershell
npx prisma generate
npx prisma db push
```

## Google OAuth Setup

1. Open Google Cloud Console.
2. Create or select a project.
3. Open **APIs & Services > Credentials**.
4. Create an OAuth 2.0 Client ID.
5. Add the exact callback URL for each deployment origin:

```text
http://localhost:3000/api/auth/google/callback
https://your-domain.example/api/auth/google/callback
```

6. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`.

The callback URL is derived from the request origin. Scheme, hostname, port, and path must match the Google Cloud configuration exactly. Do not add a trailing slash or register an alias that differs from the origin used by the application.

## API Reference

All mutating API routes expect an authenticated session unless explicitly documented otherwise.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a credential account |
| `POST` | `/api/auth/login` | Sign in with email and password |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/me` | Return the current session user |
| `GET` | `/api/auth/google` | Start Google OAuth |
| `GET` | `/api/auth/google/callback` | Complete Google OAuth |
| `GET` | `/api/posts` | List published posts with search, category, sorting, and pagination |
| `POST` | `/api/posts` | Create a post or draft |
| `GET` | `/api/posts/[id]` | Read a post by ID or slug |
| `PUT` | `/api/posts/[id]` | Update an owned or administratively accessible post |
| `DELETE` | `/api/posts/[id]` | Delete an owned or administratively accessible post |
| `POST` | `/api/posts/[id]/like` | Toggle a like |
| `POST` | `/api/posts/[id]/bookmark` | Toggle a bookmark |
| `POST` | `/api/posts/[id]/comments` | Add a comment |
| `DELETE` | `/api/comments/[id]` | Delete an owned or administratively accessible comment |
| `GET` | `/api/user/dashboard` | Return dashboard user, posts, drafts, bookmarks, and metrics |
| `PUT` | `/api/user/profile` | Update the current user's profile |
| `GET` | `/api/admin` | Return administrator metrics and moderation data |

Common HTTP status codes include `400` for invalid input, `401` for unauthenticated actions, `403` for authorization failures, `404` for missing resources, `409` for duplicate accounts, `429` for rate limits, and `500` for server failures.

## Authentication and Authorization

- Credential passwords are hashed with Bcrypt using 10 salt rounds.
- Registration requires a name of at least 2 characters and an 8-character minimum password.
- Login and registration are limited per client IP.
- Successful credential and Google authentication create a JWT stored in an HttpOnly, `SameSite=Lax` cookie.
- Sessions expire after 30 days.
- The JWT contains user ID, email, role, and name.
- User data is reloaded from MongoDB for protected operations.
- Cookies are marked `Secure` in production.
- Post updates and deletes are allowed for the author or an `ADMIN`.
- Comment deletes are allowed for the comment author or an `ADMIN`.
- The admin API verifies both authentication and the `ADMIN` role.

To create an administrator, update the `role` field for an existing user from `USER` to `ADMIN` through an authorized MongoDB/Prisma workflow.

## Security

The application includes:

- HttpOnly JWT session cookies.
- Bcrypt password hashing.
- Production-only secure cookies.
- Open redirect protection for login and OAuth return paths.
- Server-side input length and format checks.
- Unique database constraints for likes and bookmarks.
- Relative search and post limits to reduce abuse.
- Per-IP login and registration limits.
- Per-user post creation and comment limits.
- Security headers for frame protection, MIME sniffing, referrer policy, DNS prefetch control, permissions policy, and HSTS.
- Hidden API, dashboard, editor, and administrator routes from robots directives.

The in-memory rate limiter is process-local. It is suitable for a single Next.js instance or development, but a distributed deployment should replace it with a shared store such as Redis.

## SEO and Discovery

- The root layout supplies application title, description, and keywords metadata.
- Article pages generate dynamic titles, descriptions, and Open Graph article data.
- `/sitemap.xml` includes the home page, article directory, and up to 500 recent published posts.
- `/robots.txt` allows public articles and disallows APIs and private application areas.
- Public article routes use canonical-looking slugs rather than database IDs.

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npx prisma generate` | Generate the Prisma MongoDB client |
| `npx prisma db push` | Push the Prisma schema shape to MongoDB |
| `npx prisma studio` | Open Prisma Studio for database inspection |

There is currently no test script or test directory configured in `package.json`.

## Production Deployment

1. Provision MongoDB or MongoDB Atlas.
2. Set all required environment variables on the hosting platform.
3. Set `NEXT_PUBLIC_APP_URL` to the exact public origin, for example `https://summation.example`.
4. Set a production `JWT_SECRET` of at least 32 characters.
5. Register the production OAuth callback in Google Cloud Console.
6. Install dependencies and build:

```powershell
npm install
npx prisma generate
npx prisma db push
npm run build
```

7. Start the application:

```powershell
npm run start
```

The application can be deployed to platforms that support Next.js server-side rendering and Route Handlers. Ensure HTTPS is enabled because production sessions use secure cookies.

For multi-instance hosting, externalize the rate limiter, manage MongoDB connection pool settings through `DATABASE_URL`, and configure file/image origins appropriately.

## Project Structure

```text
app/
  page.tsx                 Public home page
  blog/
    page.tsx               Article directory
    [slug]/page.tsx        Article detail
  create/                  Article authoring
  edit/[id]/               Article editing
  dashboard/               Creator dashboard
  admin/                   Administrator dashboard
  login/                   Credential login
  register/                Account registration
  api/                     Authentication, post, comment, and dashboard APIs
components/
  ArticleCard.tsx          Article summary card
  ArticleInteractions.tsx  Likes, bookmarks, sharing, and comments
  MarkdownRenderer.tsx     Markdown display and code copying
  Navbar.tsx               Responsive navigation and session menu
  ReadingProgressBar.tsx   Article scroll indicator
lib/
  auth.ts                  JWT and password helpers
  env.ts                   Typed environment configuration
  google-oauth.ts          OAuth callback URL helper
  prisma.ts                Prisma client singleton
  rate-limit.ts            In-memory rate limiter
prisma/
  schema.prisma            MongoDB data model
public/                    Static public assets
```

## Operational Notes

- Article comments are submitted as plain text and displayed in the discussion UI.
- Cover images, avatar images, and Google profile images are loaded by URL.
- External image hostnames allowed by `next.config.ts` include Unsplash and Google profile images.
- The application has no built-in image upload or storage provider.
- The application has no email verification or password reset flow.
- The application does not expose user registration or role management from the administrator UI.
- The rate limiter resets with each application process and should not be treated as durable distributed protection.
