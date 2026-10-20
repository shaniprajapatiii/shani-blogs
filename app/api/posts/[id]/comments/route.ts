import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to publish a response." }, { status: 401 });
    }

    // Rate limit: Max 10 comments every 2 minutes per user
    const rl = rateLimit(`comment:${user.id}`, { limit: 10, windowMs: 120000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "You are posting responses too quickly. Please pause for a moment." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON request payload." }, { status: 400 });
    }

    const { content } = body;
    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "Comment content cannot be empty." }, { status: 400 });
    }

    const cleanContent = content.trim();
    if (cleanContent.length > 2000) {
      return NextResponse.json({ error: "Comment exceeds maximum allowable length of 2,000 characters." }, { status: 400 });
    }

    // Verify post exists and is published
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, published: true },
    });

    if (!post || !post.published) {
      return NextResponse.json({ error: "Target article not found." }, { status: 404 });
    }

    const comment = await prisma.comment.create({
      data: {
        content: cleanContent,
        postId,
        authorId: user.id,
      },
      include: {
        author: {
          select: { id: true, name: true, image: true, title: true },
        },
      },
    });

    return NextResponse.json(
      { success: true, comment },
      {
        status: 201,
        headers: {
          "X-RateLimit-Limit": rl.limit.toString(),
          "X-RateLimit-Remaining": rl.remaining.toString(),
        },
      }
    );
  } catch (error) {
    console.error("Comment creation error:", error);
    return NextResponse.json({ error: "Failed to post comment." }, { status: 500 });
  }
}
