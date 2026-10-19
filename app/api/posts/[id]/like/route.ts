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
      return NextResponse.json({ error: "Please sign in to like posts" }, { status: 401 });
    }

    const existing = await prisma.like.findUnique({
      where: {
        postId_userId: { postId, userId: user.id },
      },
    });

    let liked = false;
    if (existing) {
      await prisma.like.delete({
        where: { id: existing.id },
      });
      liked = false;
    } else {
      await prisma.like.create({
        data: { postId, userId: user.id },
      });
      liked = true;
    }

    const count = await prisma.like.count({ where: { postId } });

    return NextResponse.json({ success: true, liked, count });
  } catch (error) {
    console.error("Like error:", error);
    return NextResponse.json({ error: "Failed to toggle like" }, { status: 500 });
  }
}
