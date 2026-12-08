import { NextResponse } from "next/server";
import {
  createCustomerSessionToken,
  CUSTOMER_COOKIE_NAME,
  sanitizeCustomerRow,
} from "@/lib/auth/customerAuth";
import { verifyFirebaseIdToken } from "@/lib/firebase/admin";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

async function getNextCustomerNumber(): Promise<string> {
  const admin = getSupabaseAdminClient();
  const { data } = await admin.from("customers").select("customer_number");
  let maxNum = 0;
  for (const row of data || []) {
    const match = String(row.customer_number || "").match(/LKCN(\d+)/i);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `LKCN${String(maxNum + 1).padStart(4, "0")}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      idToken?: string;
      remember?: boolean;
    };
    const idToken = body.idToken?.trim();
    if (!idToken) {
      return NextResponse.json(
        { error: "Missing Firebase ID token." },
        { status: 400 }
      );
    }

    const decoded = await verifyFirebaseIdToken(idToken);
    const email = decoded.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { error: "Google account has no verified email address." },
        { status: 401 }
      );
    }

    const admin = getSupabaseAdminClient();
    const now = new Date().toISOString();

    const { data: existing, error: findErr } = await admin
      .from("customers")
      .select("*")
      .ilike("email", email)
      .maybeSingle();

    if (findErr) {
      return NextResponse.json(
        { error: "Unable to query customer record." },
        { status: 500 }
      );
    }

    let customer = existing as Record<string, unknown> | null;

    if (customer) {
      // Preserve existing customer data; only refresh last_login_at and missing verified metadata
      const patch: Record<string, unknown> = {
        last_login_at: now,
        updated_at: now,
      };
      if (!customer.full_name && decoded.name) {
        patch.full_name = decoded.name;
      }
      if (!customer.email_verified && decoded.email_verified) {
        patch.email_verified = true;
      }
      const { data: updated, error: updErr } = await admin
        .from("customers")
        .update(patch)
        .eq("id", String(customer.id))
        .select("*")
        .single();
      if (!updErr && updated) {
        customer = updated as Record<string, unknown>;
      }
    } else {
      const nextNum = await getNextCustomerNumber();
      const { data: inserted, error: insErr } = await admin
        .from("customers")
        .insert({
          customer_number: nextNum,
          full_name: decoded.name || email.split("@")[0],
          email,
          password_hash: "",
          auth_provider: "google",
          role: "customer",
          email_verified: Boolean(decoded.email_verified),
          phone_verified: false,
          two_factor_enabled: false,
          two_factor_method: "none",
          recovery_codes: [],
          token_version: 1,
          failed_login_attempts: 0,
          last_login_at: now,
          created_at: now,
          updated_at: now,
        })
        .select("*")
        .single();

      if (insErr) {
        const { data: fallback } = await admin
          .from("customers")
          .select("*")
          .ilike("email", email)
          .maybeSingle();
        if (!fallback) {
          return NextResponse.json(
            { error: "Could not register customer account." },
            { status: 500 }
          );
        }
        customer = fallback as Record<string, unknown>;
      } else {
        customer = inserted as Record<string, unknown>;
      }
    }

    const avatarUrl =
      typeof decoded.picture === "string" ? decoded.picture : undefined;
    const sanitized = sanitizeCustomerRow(customer, avatarUrl);
    const token = await createCustomerSessionToken(
      {
        sub: sanitized.id,
        email: sanitized.email,
        role: sanitized.role,
        customerNumber: sanitized.customer_number,
        tokenVersion: Number(customer.token_version ?? 1),
        avatarUrl,
      },
      body.remember !== false
    );

    const response = NextResponse.json({ ok: true, user: sanitized });
    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: body.remember === false ? 60 * 60 * 24 : 60 * 60 * 24 * 14,
    });
    return response;
  } catch (err) {
    console.error("[LOVOKIT] Google login error:", err);
    return NextResponse.json(
      { error: "Google authentication failed." },
      { status: 401 }
    );
  }
}
