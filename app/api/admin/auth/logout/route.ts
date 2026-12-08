import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  requireAuthenticatedAdminSession,
} from "@/lib/auth/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function POST() {
  try {
    const session = await requireAuthenticatedAdminSession();
    if (session) {
      const admin = getSupabaseAdminClient();
      await admin.from("security_audit_logs").insert({
        customer_id: session.sub === "admin-env-1" ? null : session.sub,
        actor_email: session.email,
        event_type: "ADMIN_LOGOUT",
        details: { portal: "admin" },
        created_at: new Date().toISOString(),
      });
    }
  } catch {
    // Non-blocking audit log on logout
  }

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
