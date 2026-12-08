import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  sanitizeCustomerRow,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await verifyCustomerSessionToken(token);
  if (!session) {
    return NextResponse.json({ user: null });
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data, error } = await admin
      .from("customers")
      .select("*")
      .eq("id", session.sub)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ user: null });
    }
    if (Number(data.token_version ?? 1) !== session.tokenVersion) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({
      user: sanitizeCustomerRow(
        data as Record<string, unknown>,
        session.avatarUrl ?? null
      ),
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
