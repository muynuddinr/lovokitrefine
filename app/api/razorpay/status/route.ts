import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import { extractSnapshot, nextSequentialNumber } from "@/lib/razorpay/server";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await verifyCustomerSessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    status?: "failed" | "cancelled";
    reason?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const razorpayOrderId = String(body.razorpayOrderId || "").trim();
  const razorpayPaymentId = body.razorpayPaymentId
    ? String(body.razorpayPaymentId).trim()
    : null;
  const status = body.status === "cancelled" ? "cancelled" : "failed";
  const reason = body.reason
    ? String(body.reason).slice(0, 400)
    : "Payment not completed";

  if (!razorpayOrderId) {
    return NextResponse.json(
      { error: "Missing razorpayOrderId." },
      { status: 400 }
    );
  }

  try {
    const admin = getSupabaseAdminClient();
    const now = new Date().toISOString();
    const { data: rzpRow } = await admin
      .from("razorpay_orders")
      .select("*")
      .eq("razorpay_order_id", razorpayOrderId)
      .eq("customer_id", session.sub)
      .limit(1)
      .maybeSingle();

    if (!rzpRow) {
      return NextResponse.json(
        { error: "Razorpay order not found." },
        { status: 404 }
      );
    }

    if (String(rzpRow.status).toLowerCase() === "paid" || rzpRow.consumed_at) {
      return NextResponse.json({ ok: true, preservedPaid: true });
    }

    await admin
      .from("razorpay_orders")
      .update({
        status,
        ...(razorpayPaymentId ? { razorpay_payment_id: razorpayPaymentId } : {}),
        updated_at: now,
      })
      .eq("id", rzpRow.id);

    let orderId: string | null = null;
    if (status === "failed") {
      const snap = extractSnapshot(rzpRow.items);
      const { data: existingOrder } = await admin
        .from("orders")
        .select("*")
        .eq("razorpay_order_id", razorpayOrderId)
        .limit(1)
        .maybeSingle();

      let targetOrder = existingOrder;
      if (!targetOrder && snap.existingOrderId) {
        const { data: retried } = await admin
          .from("orders")
          .select("*")
          .eq("id", snap.existingOrderId)
          .limit(1)
          .maybeSingle();
        if (retried) targetOrder = retried;
      }

      if (targetOrder) {
        if (String(targetOrder.payment_status).toLowerCase() !== "paid") {
          await admin
            .from("orders")
            .update({
              payment_method: "razorpay",
              payment_status: "failed",
              razorpay_order_id: razorpayOrderId,
              ...(razorpayPaymentId
                ? { razorpay_payment_id: razorpayPaymentId }
                : {}),
              cancellation_reason: reason,
              updated_at: now,
            })
            .eq("id", targetOrder.id);
        }
        orderId = String(targetOrder.id);
      } else {
        const orderNumber = await nextSequentialNumber(
          admin,
          "orders",
          "order_number",
          "LKO"
        );
        const orderRefCode = `LKO${Date.now().toString(36).toUpperCase().slice(-8)}`;
        const addr = snap.shippingAddress;
        const { data: insertedOrder } = await admin
          .from("orders")
          .insert({
            order_number: orderNumber,
            order_id: orderRefCode,
            customer_id: session.sub,
            payment_method: "razorpay",
            status: "pending",
            payment_status: "failed",
            subtotal_amount: snap.subtotalAmount,
            tax_amount: snap.taxAmount,
            shipping_amount: 0,
            discount_amount: 0,
            total_amount: snap.totalAmount,
            shipping_address: addr,
            items: snap.lineItems,
            is_business_purchase: snap.isBusinessPurchase,
            gst_number: addr.gstNumber ? String(addr.gstNumber) : null,
            company_name: addr.companyName ? String(addr.companyName) : null,
            razorpay_order_id: razorpayOrderId,
            razorpay_payment_id: razorpayPaymentId,
            cancellation_reason: reason,
            created_at: now,
            updated_at: now,
          })
          .select("id")
          .single();
        orderId = insertedOrder?.id ? String(insertedOrder.id) : null;
      }
    }

    return NextResponse.json({ ok: true, status, orderId });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not record payment status.",
      },
      { status: 500 }
    );
  }
}
