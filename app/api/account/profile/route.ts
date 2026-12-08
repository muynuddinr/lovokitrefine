import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  sanitizeCustomerRow,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await verifyCustomerSessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const safePatch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    const allowedKeys = [
      "full_name",
      "company_name",
      "phone_number",
      "gst_number",
      "address_line_1",
      "address_line_2",
      "address_line_3",
      "city",
      "state",
      "country",
      "pincode",
    ] as const;

    for (const k of allowedKeys) {
      if (k in body && (typeof body[k] === "string" || body[k] === null)) {
        safePatch[k] = typeof body[k] === "string" ? body[k].trim() : null;
      }
    }

    if ("full_name" in safePatch && !safePatch.full_name) {
      return NextResponse.json(
        { error: "Full name cannot be empty." },
        { status: 400 }
      );
    }
    if (
      typeof safePatch.phone_number === "string" &&
      safePatch.phone_number.length > 0 &&
      !/^[+0-9\s()-]{7,20}$/.test(safePatch.phone_number)
    ) {
      return NextResponse.json(
        { error: "Enter a valid phone number (7-20 digits)." },
        { status: 400 }
      );
    }

    const admin = getSupabaseAdminClient();
    const { data, error } = await admin
      .from("customers")
      .update(safePatch)
      .eq("id", session.sub)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Could not update profile." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      user: sanitizeCustomerRow(
        data as Record<string, unknown>,
        session.avatarUrl ?? null
      ),
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid profile payload." },
      { status: 400 }
    );
  }
}
