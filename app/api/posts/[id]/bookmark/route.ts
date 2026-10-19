import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to bookmark posts" }, { status: 401 });
    }

    const existing = await prisma.bookmark.findUnique({
      where: {
        postId_userId: { postId, userId: user.id },
      },
    });

    let bookmarked = false;
    if (existing) {
      await prisma.bookmark.delete({
        where: { id: existing.id },
      });
      bookmarked = false;
    } else {
      await prisma.bookmark.create({
        data: { postId, userId: user.id },
      });
      bookmarked = true;
    }

    const count = await prisma.bookmark.count({ where: { postId } });

    return NextResponse.json({ success: true, bookmarked, count });
  } catch (error) {
    console.error("Bookmark error:", error);
    return NextResponse.json({ error: "Failed to toggle bookmark" }, { status: 500 });
  }
}
