import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  finalizePaidRazorpayOrder,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay/server";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature") || "";
  const rawBody = await request.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON webhook payload." },
      { status: 400 }
    );
  }

  const eventType = String(payload.event || "");
  const headerEventId = request.headers.get("x-razorpay-event-id")?.trim();
  const fallbackHash = crypto
    .createHash("sha256")
    .update(rawBody)
    .digest("hex")
    .slice(0, 24);
  const eventId = headerEventId || `${eventType || "rzp"}_${fallbackHash}`;

  const admin = getSupabaseAdminClient();
  const now = new Date().toISOString();

  const { data: existingEvent } = await admin
    .from("razorpay_webhook_events")
    .select("id,processed")
    .eq("event_id", eventId)
    .limit(1)
    .maybeSingle();

  if (existingEvent?.processed) {
    return NextResponse.json({ ok: true, duplicate: true, eventId });
  }

  let webhookRowId = existingEvent?.id ? String(existingEvent.id) : "";
  if (!webhookRowId) {
    const { data: insertedEvent, error: insertErr } = await admin
      .from("razorpay_webhook_events")
      .insert({
        event_id: eventId,
        event_type: eventType,
        payload,
        processed: false,
        created_at: now,
      })
      .select("id")
      .single();
    if (insertErr) {
      return NextResponse.json({ ok: true, duplicate: true, eventId });
    }
    webhookRowId = String(insertedEvent.id);
  }

  try {
    const payloadObj = (payload.payload || {}) as Record<
      string,
      { entity?: Record<string, unknown> }
    >;
    const paymentEntity = payloadObj.payment?.entity || {};
    const orderEntity = payloadObj.order?.entity || {};
    const refundEntity = payloadObj.refund?.entity || {};

    if (eventType === "payment.captured" || eventType === "order.paid") {
      const rzpOrderId = String(
        paymentEntity.order_id || orderEntity.id || ""
      );
      const rzpPaymentId = String(paymentEntity.id || "");
      if (rzpOrderId && rzpPaymentId) {
        await finalizePaidRazorpayOrder({
          razorpayOrderId: rzpOrderId,
          razorpayPaymentId: rzpPaymentId,
        });
      }
    } else if (eventType === "payment.failed") {
      const rzpOrderId = String(paymentEntity.order_id || "");
      const rzpPaymentId = String(paymentEntity.id || "");
      const reason = String(
        paymentEntity.error_description || "Payment failed at gateway"
      );
      if (rzpOrderId) {
        await admin
          .from("razorpay_orders")
          .update({
            status: "failed",
            ...(rzpPaymentId ? { razorpay_payment_id: rzpPaymentId } : {}),
            updated_at: now,
          })
          .eq("razorpay_order_id", rzpOrderId)
          .neq("status", "paid");

        await admin
          .from("orders")
          .update({
            payment_status: "failed",
            ...(rzpPaymentId ? { razorpay_payment_id: rzpPaymentId } : {}),
            cancellation_reason: reason,
            updated_at: now,
          })
          .eq("razorpay_order_id", rzpOrderId)
          .neq("payment_status", "paid");
      }
    } else if (eventType === "refund.processed") {
      const rzpPaymentId = String(
        refundEntity.payment_id || paymentEntity.id || ""
      );
      const rzpOrderId = String(paymentEntity.order_id || "");
      const filterCol = rzpPaymentId
        ? "razorpay_payment_id"
        : rzpOrderId
          ? "razorpay_order_id"
          : "";
      const filterVal = rzpPaymentId || rzpOrderId;

      if (filterCol && filterVal) {
        const { data: matchedOrders } = await admin
          .from("orders")
          .update({
            payment_status: "refunded",
            updated_at: now,
          })
          .eq(filterCol, filterVal)
          .select("id");

        for (const ord of matchedOrders || []) {
          await admin
            .from("deliveries")
            .update({ refund_status: "refunded", updated_at: now })
            .eq("order_ref_id", ord.id);
        }
      }
    }

    await admin
      .from("razorpay_webhook_events")
      .update({ processed: true, processed_at: now })
      .eq("id", webhookRowId);

    return NextResponse.json({ ok: true, eventId, eventType });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Webhook processing failed.",
      },
      { status: 500 }
    );
  }
}
