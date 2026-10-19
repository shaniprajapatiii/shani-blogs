import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [publishedPosts, drafts, bookmarks] = await Promise.all([
      prisma.post.findMany({
        where: { authorId: user.id, published: true },
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { likes: true, comments: true, bookmarks: true } },
        },
      }),
      prisma.post.findMany({
        where: { authorId: user.id, published: false },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.bookmark.findMany({
        where: { userId: user.id },
        include: {
          post: {
            include: {
              author: { select: { name: true, image: true } },
              _count: { select: { likes: true, comments: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    // Calculate aggregated metrics
    const totalViews = publishedPosts.reduce((acc, p) => acc + p.views, 0);
    const totalLikes = publishedPosts.reduce((acc, p) => acc + p._count.likes, 0);
    const totalComments = publishedPosts.reduce((acc, p) => acc + p._count.comments, 0);

    return NextResponse.json({
      user,
      stats: {
        publishedCount: publishedPosts.length,
        draftsCount: drafts.length,
        bookmarksCount: bookmarks.length,
        totalViews,
        totalLikes,
        totalComments,
      },
      publishedPosts,
      drafts,
      bookmarks: bookmarks.map((b) => b.post),
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
