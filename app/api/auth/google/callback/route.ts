import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

function sanitizeRedirect(path: string | null): string {
  if (!path) return "/dashboard";
  const trimmed = path.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\") &&
    !trimmed.includes("://")
  ) {
    return trimmed;
  }
  return "/dashboard";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = sanitizeRedirect(searchParams.get("state"));

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=GoogleAuthFailed", request.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/login?error=GoogleAuthNotConfigured", request.url));
  }
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error("Google token error:", tokenData);
      return NextResponse.redirect(new URL("/login?error=TokenExchangeFailed", request.url));
    }

    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await userInfoRes.json();
    if (!profile.email) {
      return NextResponse.redirect(new URL("/login?error=NoEmailProvided", request.url));
    }

    let user = await prisma.user.findUnique({
      where: { email: profile.email.toLowerCase() },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: profile.name || profile.email.split("@")[0],
          email: profile.email.toLowerCase(),
          image: profile.picture || null,
          role: "USER",
          provider: "google",
        },
      });
    } else if (profile.picture && !user.image) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { image: profile.picture },
      });
    }

    await createSession(user);

    return NextResponse.redirect(new URL(state, request.url));
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(new URL("/login?error=GoogleCallbackError", request.url));
  }
}
