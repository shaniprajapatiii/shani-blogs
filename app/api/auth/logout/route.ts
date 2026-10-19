import { NextResponse } from "next/server";
import { clearSession, getCurrentUser } from "@/lib/auth";

export async function POST() {
  await clearSession();
  return NextResponse.json({ success: true, message: "Logged out successfully" });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}
