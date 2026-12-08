import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  requireAuthenticatedAdminSession,
} from "@/lib/auth/admin-session";

export async function GET() {
  const session = await requireAuthenticatedAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      sub: session.sub,
      email: session.email,
      name: session.name,
      role: session.role,
    },
  });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
