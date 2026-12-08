import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getSession() {
  const cookieStore = await cookies();
  return verifyCustomerSessionToken(cookieStore.get(CUSTOMER_COOKIE_NAME)?.value);
}

async function readWishlist(customerId: string): Promise<string[]> {
  const admin = getSupabaseAdminClient();
  const { data } = await admin
    .from("wishlist")
    .select("product_id")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  return [
    ...new Set(
      (data || []).map((row) => String(row.product_id || "")).filter(Boolean)
    ),
  ];
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const saved = await readWishlist(session.sub);
    return NextResponse.json({ saved });
  } catch {
    return NextResponse.json(
      { error: "Unable to load wishlist." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      productId?: string;
      productIds?: string[];
    };
    const admin = getSupabaseAdminClient();
    const now = new Date().toISOString();

    if (Array.isArray(body.productIds)) {
      const existing = new Set(await readWishlist(session.sub));
      const toAdd = [
        ...new Set(
          body.productIds.filter((id) => UUID_RE.test(id) && !existing.has(id))
        ),
      ];
      if (toAdd.length > 0) {
        await admin.from("wishlist").insert(
          toAdd.map((productId) => ({
            customer_id: session.sub,
            product_id: productId,
            created_at: now,
            updated_at: now,
          }))
        );
      }
      const saved = await readWishlist(session.sub);
      return NextResponse.json({ saved });
    }

    const productId =
      typeof body.productId === "string" ? body.productId.trim() : "";
    if (!UUID_RE.test(productId)) {
      return NextResponse.json(
        { error: "Invalid productId." },
        { status: 400 }
      );
    }

    const { data: existing } = await admin
      .from("wishlist")
      .select("id")
      .eq("customer_id", session.sub)
      .eq("product_id", productId)
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      await admin.from("wishlist").delete().eq("id", existing.id);
    } else {
      await admin.from("wishlist").insert({
        customer_id: session.sub,
        product_id: productId,
        created_at: now,
        updated_at: now,
      });
    }

    const saved = await readWishlist(session.sub);
    return NextResponse.json({ saved });
  } catch {
    return NextResponse.json(
      { error: "Unable to update wishlist." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { productId?: string };
    const productId =
      typeof body.productId === "string" ? body.productId.trim() : "";
    if (!UUID_RE.test(productId)) {
      return NextResponse.json(
        { error: "Invalid productId." },
        { status: 400 }
      );
    }
    const admin = getSupabaseAdminClient();
    await admin
      .from("wishlist")
      .delete()
      .eq("customer_id", session.sub)
      .eq("product_id", productId);
    const saved = await readWishlist(session.sub);
    return NextResponse.json({ saved });
  } catch {
    return NextResponse.json(
      { error: "Unable to remove from wishlist." },
      { status: 500 }
    );
  }
}
