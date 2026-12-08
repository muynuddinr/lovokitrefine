import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  authenticateAdminCredentials,
  signAdminToken,
} from "@/lib/auth/admin-session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email : "";
    const password = typeof body?.password === "string" ? body.password : "";

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0]?.trim() : null;
    const userAgent = request.headers.get("user-agent");

    const auth = await authenticateAdminCredentials(email, password, {
      ipAddress,
      userAgent,
    });

    if (!auth.ok || !auth.session) {
      return NextResponse.json(
        { error: auth.error || "Invalid administrator email or password." },
        { status: auth.status }
      );
    }

    const token = await signAdminToken(auth.session);
    const response = NextResponse.json({
      ok: true,
      user: {
        sub: auth.session.sub,
        email: auth.session.email,
        name: auth.session.name,
        role: auth.session.role,
      },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid login payload." },
      { status: 400 }
    );
  }
}
