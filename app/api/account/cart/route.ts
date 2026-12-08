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

async function readBagMap(
  customerId: string
): Promise<Record<string, number>> {
  const admin = getSupabaseAdminClient();
  const { data } = await admin
    .from("cart")
    .select("product_id,quantity,saved_for_later")
    .eq("customer_id", customerId);

  const bag: Record<string, number> = {};
  for (const row of data || []) {
    if (row.saved_for_later) continue;
    const pid = String(row.product_id || "");
    const qty = Number(row.quantity || 0);
    if (pid && qty > 0) {
      bag[pid] = Math.min(999, (bag[pid] || 0) + qty);
    }
  }
  return bag;
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const bag = await readBagMap(session.sub);
    return NextResponse.json({ bag });
  } catch {
    return NextResponse.json(
      { error: "Unable to load cart." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      productId?: string;
      quantity?: number;
    };
    const productId =
      typeof body.productId === "string" ? body.productId.trim() : "";
    const qty = Number(body.quantity ?? 0);
    if (!UUID_RE.test(productId) || !Number.isFinite(qty)) {
      return NextResponse.json(
        { error: "Invalid productId or quantity." },
        { status: 400 }
      );
    }

    const admin = getSupabaseAdminClient();
    const { data: existing } = await admin
      .from("cart")
      .select("id")
      .eq("customer_id", session.sub)
      .eq("product_id", productId)
      .limit(1)
      .maybeSingle();

    const now = new Date().toISOString();
    if (qty <= 0) {
      if (existing?.id) {
        await admin.from("cart").delete().eq("id", existing.id);
      }
    } else if (existing?.id) {
      await admin
        .from("cart")
        .update({
          quantity: Math.min(999, Math.floor(qty)),
          saved_for_later: false,
          updated_at: now,
        })
        .eq("id", existing.id);
    } else {
      await admin.from("cart").insert({
        customer_id: session.sub,
        product_id: productId,
        quantity: Math.min(999, Math.floor(qty)),
        saved_for_later: false,
        created_at: now,
        updated_at: now,
      });
    }

    const bag = await readBagMap(session.sub);
    return NextResponse.json({ bag });
  } catch {
    return NextResponse.json(
      { error: "Unable to update cart." },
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
    const body = (await request.json()) as { bag?: Record<string, number> };
    const guestBag =
      body.bag && typeof body.bag === "object" ? body.bag : {};
    const admin = getSupabaseAdminClient();
    const current = await readBagMap(session.sub);
    const now = new Date().toISOString();

    for (const [productId, rawQty] of Object.entries(guestBag)) {
      const qty = Number(rawQty);
      if (!UUID_RE.test(productId) || !Number.isSafeInteger(qty) || qty <= 0)
        continue;
      if (current[productId]) {
        const mergedQty = Math.min(999, Math.max(current[productId], qty));
        await admin
          .from("cart")
          .update({ quantity: mergedQty, updated_at: now })
          .eq("customer_id", session.sub)
          .eq("product_id", productId);
      } else {
        await admin.from("cart").insert({
          customer_id: session.sub,
          product_id: productId,
          quantity: Math.min(999, qty),
          saved_for_later: false,
          created_at: now,
          updated_at: now,
        });
      }
    }

    const bag = await readBagMap(session.sub);
    return NextResponse.json({ bag });
  } catch {
    return NextResponse.json(
      { error: "Unable to merge guest cart." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const admin = getSupabaseAdminClient();
    await admin.from("cart").delete().eq("customer_id", session.sub);
    return NextResponse.json({ bag: {} });
  } catch {
    return NextResponse.json(
      { error: "Unable to clear cart." },
      { status: 500 }
    );
  }
}
