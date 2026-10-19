import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const redirectPath = searchParams.get("redirect") || "/dashboard";

  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  // Real Google OAuth 2.0 redirection
  if (googleClientId) {
    const scope = encodeURIComponent("openid email profile");
    const state = encodeURIComponent(redirectPath);
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${googleClientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=${scope}&state=${state}&access_type=offline&prompt=consent`;

    return NextResponse.redirect(googleAuthUrl);
  }

  // If no GOOGLE_CLIENT_ID is configured in .env, redirect to login with a clear message
  return NextResponse.redirect(
    new URL(
      `/login?error=${encodeURIComponent(
        "Google OAuth requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env. Please sign in or register with email."
      )}`,
      request.url
    )
  );
}
