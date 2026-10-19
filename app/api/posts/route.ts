import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

const ALLOWED_CATEGORIES = new Set([
  "Technology",
  "AI",
  "Coding",
  "College Life",
  "Design",
  "Career",
]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "latest";
    
    // Bounds check pagination to prevent DoS via massive limits
    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = parseInt(searchParams.get("limit") || "10", 10);
    const page = Math.max(1, isNaN(rawPage) ? 1 : rawPage);
    const limit = Math.min(50, Math.max(1, isNaN(rawLimit) ? 10 : rawLimit));
    const skip = (page - 1) * limit;

    const where: any = {
      published: true,
    };

    if (category && category !== "All" && ALLOWED_CATEGORIES.has(category)) {
      where.category = { equals: category };
    }

    if (search && search.trim() !== "") {
      const cleanSearch = search.trim().slice(0, 100);
      where.OR = [
        { title: { contains: cleanSearch } },
        { summary: { contains: cleanSearch } },
        { content: { contains: cleanSearch } },
        { author: { name: { contains: cleanSearch } } },
      ];
    }

    let orderBy: any = { createdAt: "desc" };
    if (sort === "popular") {
      orderBy = { views: "desc" };
    } else if (sort === "oldest") {
      orderBy = { createdAt: "asc" };
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          author: {
            select: { id: true, name: true, image: true, title: true },
          },
          _count: {
            select: { comments: true, likes: true, bookmarks: true },
          },
        },
      }),
      prisma.post.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json({ error: "Failed to fetch posts." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in to create an article." }, { status: 401 });
    }

    // Rate limit: Max 5 posts per 10 minutes per author
    const rl = rateLimit(`post_create:${user.id}`, { limit: 5, windowMs: 600000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "Post creation rate limit reached. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON request payload." }, { status: 400 });
    }

    const { title, summary, content, category, coverImage, tags, published } = body;

    if (!title || typeof title !== "string" || !content || typeof content !== "string" || !category || typeof category !== "string") {
      return NextResponse.json(
        { error: "Title, content, and category are required." },
        { status: 400 }
      );
    }

    const cleanTitle = title.trim().slice(0, 200);
    const cleanContent = content.trim();
    const cleanCategory = ALLOWED_CATEGORIES.has(category.trim()) ? category.trim() : "Technology";

    if (cleanTitle.length < 5) {
      return NextResponse.json({ error: "Title must be at least 5 characters long." }, { status: 400 });
    }

    if (cleanContent.length < 50) {
      return NextResponse.json({ error: "Article content must be at least 50 characters long." }, { status: 400 });
    }

    // Generate unique slug
    const baseSlug = cleanTitle
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    let slug = baseSlug || `post-${Date.now()}`;
    const existing = await prisma.post.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    // Estimate reading time (~200 words per minute)
    const wordCount = cleanContent.split(/\s+/).length;
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

    const post = await prisma.post.create({
      data: {
        title: cleanTitle,
        slug,
        summary: typeof summary === "string" && summary.trim() ? summary.trim().slice(0, 300) : cleanContent.slice(0, 160).replace(/[#*`_]/g, ""),
        content: cleanContent,
        category: cleanCategory,
        coverImage:
          typeof coverImage === "string" && coverImage.trim()
            ? coverImage.trim()
            : "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=675&fit=crop",
        tags: typeof tags === "string" && tags.trim() ? tags.trim().slice(0, 100) : cleanCategory.toLowerCase(),
        readingTime,
        published: published ?? true,
        authorId: user.id,
      },
      include: {
        author: {
          select: { id: true, name: true, image: true, title: true },
        },
      },
    });

    return NextResponse.json(
      { success: true, post },
      {
        status: 201,
        headers: {
          "X-RateLimit-Limit": rl.limit.toString(),
          "X-RateLimit-Remaining": rl.remaining.toString(),
        },
      }
    );
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json({ error: "Failed to create post." }, { status: 500 });
  }
}
