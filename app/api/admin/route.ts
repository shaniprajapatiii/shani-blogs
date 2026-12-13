import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    // Fetching admin stats in parallel
    const [totalUsers, totalPosts, totalComments, totalLikes, recentUsers, allPosts] =
      await Promise.all([
        prisma.user.count(),
        prisma.post.count(),
        prisma.comment.count(),
        prisma.like.count(),
        prisma.user.findMany({
          take: 10,
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true, email: true, role: true, image: true, createdAt: true },
        }),
        prisma.post.findMany({
          orderBy: { createdAt: "desc" },
          include: {
            author: { select: { name: true, email: true } },
            _count: { select: { comments: true, likes: true } },
          },
        }),
      ]);

    const totalViews = allPosts.reduce((acc, p) => acc + p.views, 0);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalPosts,
        totalComments,
        totalLikes,
        totalViews,
      },
      recentUsers,
      allPosts,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch admin stats" }, { status: 500 });
  }
}
