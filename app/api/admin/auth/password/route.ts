import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  requireAuthenticatedAdminSession,
  signAdminToken,
} from "@/lib/auth/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function POST(request: Request) {
  const session = await requireAuthenticatedAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.sub === "admin-env-1") {
    return NextResponse.json(
      {
        error:
          "Password rotation is disabled for environment-configured admin accounts. Update credentials in Supabase customers table or environment variables.",
      },
      { status: 400 }
    );
  }

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    if (!currentPassword || newPassword.length < 8) {
      return NextResponse.json(
        {
          error:
            "Provide your current password and a new password of at least 8 characters.",
        },
        { status: 400 }
      );
    }

    const admin = getSupabaseAdminClient();
    const { data: user, error } = await admin
      .from("customers")
      .select("id, email, full_name, role, password_hash, token_version")
      .eq("id", session.sub)
      .maybeSingle();

    if (error || !user || String(user.role || "").toLowerCase() !== "admin") {
      return NextResponse.json(
        { error: "Administrator record not found." },
        { status: 404 }
      );
    }

    const hash = typeof user.password_hash === "string" ? user.password_hash : "";
    const validCurrent = hash ? await bcrypt.compare(currentPassword, hash) : false;
    if (!validCurrent) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 403 }
      );
    }

    const nextHash = await bcrypt.hash(newPassword, 12);
    const nextTokenVersion = Number(user.token_version || 1) + 1;
    const nowIso = new Date().toISOString();

    const { error: updateErr } = await admin
      .from("customers")
      .update({
        password_hash: nextHash,
        token_version: nextTokenVersion,
        last_password_change_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", user.id);

    if (updateErr) {
      return NextResponse.json(
        { error: updateErr.message || "Failed to update password." },
        { status: 500 }
      );
    }

    await admin.from("security_audit_logs").insert({
      customer_id: String(user.id),
      actor_email: String(user.email),
      event_type: "ADMIN_PASSWORD_CHANGED",
      details: { portal: "admin" },
      created_at: nowIso,
    });

    const refreshedToken = await signAdminToken({
      sub: String(user.id),
      email: String(user.email),
      name: String(user.full_name || "LOVOKIT Administrator"),
      role: session.role,
      tokenVersion: nextTokenVersion,
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, refreshedToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process password update." },
      { status: 500 }
    );
  }
}
