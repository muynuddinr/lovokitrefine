import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function GET(request: NextRequest) {
  const ref = (request.nextUrl.searchParams.get("order")?.trim() || "").replace(
    /[^a-zA-Z0-9_-]/g,
    ""
  );
  if (!ref) {
    return NextResponse.json(
      { error: "Provide an order number to look up." },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const session = await verifyCustomerSessionToken(
    cookieStore.get(CUSTOMER_COOKIE_NAME)?.value
  );

  try {
    const admin = getSupabaseAdminClient();
    const { data: orders } = await admin
      .from("orders")
      .select("*")
      .or(`order_number.ilike.${ref},order_id.ilike.${ref}`)
      .limit(1);

    const order = (orders?.[0] as Record<string, unknown> | undefined) ?? null;

    if (!order) {
      return NextResponse.json({ found: false, order: null, delivery: null });
    }

    const { data: deliveries } = await admin
      .from("deliveries")
      .select("*")
      .eq("order_ref_id", String(order.id))
      .limit(1);

    const delivery =
      (deliveries?.[0] as Record<string, unknown> | undefined) ?? null;

    const isOwner = Boolean(
      session?.sub && String(order.customer_id || "") === session.sub
    );

    if (isOwner) {
      return NextResponse.json({
        found: true,
        authorized: true,
        order,
        delivery,
      });
    }

    // Sanitized non-PII status summary when viewed unauthenticated
    const addr = (order.shipping_address || {}) as Record<string, unknown>;
    return NextResponse.json({
      found: true,
      authorized: false,
      order: {
        order_number: order.order_number,
        order_id: order.order_id,
        status: order.status,
        payment_status: order.payment_status,
        payment_method: order.payment_method,
        total_amount: order.total_amount,
        created_at: order.created_at,
        tracking_number: order.tracking_number || delivery?.awb || null,
        partner: order.partner || delivery?.partner || null,
        destination: [addr.city, addr.state].filter(Boolean).join(", ") || "India",
      },
      delivery: delivery
        ? {
            delivery_number: delivery.delivery_number,
            status: delivery.status,
            partner: delivery.partner,
            awb: delivery.awb,
            updated_at: delivery.updated_at,
          }
        : null,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to query order status." },
      { status: 500 }
    );
  }
}
