import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    const post = await prisma.post.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        author: {
          select: { id: true, name: true, image: true, bio: true, title: true },
        },
        comments: {
          include: {
            author: { select: { id: true, name: true, image: true, title: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { likes: true, bookmarks: true, comments: true },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (!post.published && (!user || (post.authorId !== user.id && user.role !== "ADMIN"))) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Increment views safely
    await prisma.post.update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
    });

    // Check if current user liked/bookmarked
    let isLiked = false;
    let isBookmarked = false;

    if (user) {
      const [liked, bookmarked] = await Promise.all([
        prisma.like.findUnique({
          where: { postId_userId: { postId: post.id, userId: user.id } },
        }),
        prisma.bookmark.findUnique({
          where: { postId_userId: { postId: post.id, userId: user.id } },
        }),
      ]);
      isLiked = !!liked;
      isBookmarked = !!bookmarked;
    }

    return NextResponse.json({
      post,
      isLiked,
      isBookmarked,
    });
  } catch (error) {
    console.error("Error fetching single post:", error);
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.authorId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await request.json();
    const { title, summary, content, category, coverImage, tags, published } = data;

    const wordCount = (content || post.content).trim().split(/\s+/).length;
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

    const updated = await prisma.post.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(summary !== undefined && { summary }),
        ...(content && { content }),
        ...(category && { category }),
        ...(coverImage && { coverImage }),
        ...(tags !== undefined && { tags }),
        ...(published !== undefined && { published }),
        readingTime,
      },
    });

    return NextResponse.json({ success: true, post: updated });
  } catch (error) {
    console.error("Error updating post:", error);
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.authorId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.post.delete({ where: { id } });

    return NextResponse.json({ success: true, message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
