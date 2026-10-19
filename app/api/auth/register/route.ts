import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, createSession } from "@/lib/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);

    // Rate limit: Max 3 registration attempts per minute per IP
    const rl = rateLimit(`register:${clientIp}`, { limit: 3, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please wait 60 seconds." },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil(rl.resetMs / 1000).toString(),
            "X-RateLimit-Limit": rl.limit.toString(),
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON request payload." }, { status: 400 });
    }

    const { name, email, password } = body;

    if (!name || typeof name !== "string" || !email || typeof email !== "string" || !password || typeof password !== "string") {
      return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
    }

    const cleanName = name.trim().slice(0, 80);
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return NextResponse.json({ error: "Full name must be at least 2 characters long." }, { status: 400 });
    }

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
    }

    if (password.length > 128) {
      return NextResponse.json({ error: "Password exceeds maximum allowed length." }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const avatarUrl = `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(cleanName)}`;

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        image: avatarUrl,
        role: "USER",
        provider: "credentials",
      },
    });

    await createSession(user);

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image,
        },
      },
      {
        status: 201,
        headers: {
          "X-RateLimit-Limit": rl.limit.toString(),
          "X-RateLimit-Remaining": rl.remaining.toString(),
        },
      }
    );
  } catch (error) {
    console.error("Registration route error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
