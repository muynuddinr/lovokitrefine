import crypto from "node:crypto";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

function assertServer() {
  if (typeof window !== "undefined") {
    throw new Error("Razorpay server utilities cannot run in browser code.");
  }
}

export function getRazorpayConfig() {
  assertServer();
  const keyId =
    process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  const apiBase = (
    process.env.RAZORPAY_API_BASE || "https://api.razorpay.com"
  ).replace(/\/+$/, "");

  if (!keyId || !keySecret) {
    throw new Error(
      "Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET server configuration."
    );
  }
  return { keyId, keySecret, webhookSecret, apiBase };
}

function timingSafeHexEqual(expectedHex: string, receivedHex: string): boolean {
  try {
    const a = Buffer.from(expectedHex.trim().toLowerCase(), "utf8");
    const b = Buffer.from(receivedHex.trim().toLowerCase(), "utf8");
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyRazorpayPaymentSignature(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const { keySecret } = getRazorpayConfig();
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");
  return timingSafeHexEqual(expected, input.razorpaySignature);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string
): boolean {
  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret || !signatureHeader) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return timingSafeHexEqual(expected, signatureHeader);
}

export interface RazorpayCreatedOrder {
  id: string;
  entity: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export class RazorpayGatewayError extends Error {
  status: number;
  code: string;
  description: string;

  constructor(input: { status: number; code?: string; description: string }) {
    super(input.description);
    this.name = "RazorpayGatewayError";
    this.status = input.status;
    this.code = input.code || "BAD_REQUEST_ERROR";
    this.description = input.description;
  }
}

export async function createRazorpayGatewayOrder(input: {
  amountPaise: number;
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayCreatedOrder> {
  const { keyId, keySecret, apiBase } = getRazorpayConfig();
  const authHeader =
    "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const normalizedPaise = Math.round(input.amountPaise);
  if (!Number.isSafeInteger(normalizedPaise) || normalizedPaise < 100) {
    throw new RazorpayGatewayError({
      status: 400,
      code: "INVALID_AMOUNT",
      description: "Order amount must be at least 100 paise (₹1.00).",
    });
  }

  const res = await fetch(`${apiBase}/v1/orders`, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: normalizedPaise,
      currency: input.currency || "INR",
      receipt: input.receipt.slice(0, 40),
      payment_capture: 1,
      notes: input.notes || {},
    }),
  });

  const data = (await res.json()) as RazorpayCreatedOrder & {
    error?: { code?: string; description?: string };
  };
  if (!res.ok || !data.id) {
    throw new RazorpayGatewayError({
      status: res.status || 400,
      code: data.error?.code,
      description:
        data.error?.description ||
        `Razorpay order creation failed (${res.status}).`,
    });
  }
  return data;
}

export interface RazorpayPaymentEntity {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  captured?: boolean;
  error_description?: string | null;
}

export async function fetchRazorpayPayment(
  paymentId: string
): Promise<RazorpayPaymentEntity> {
  const { keyId, keySecret, apiBase } = getRazorpayConfig();
  const authHeader =
    "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch(
    `${apiBase}/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      method: "GET",
      headers: { Authorization: authHeader },
      cache: "no-store",
    }
  );
  const data = (await res.json()) as RazorpayPaymentEntity & {
    error?: { description?: string };
  };
  if (!res.ok || !data.id) {
    throw new Error(
      data.error?.description ||
        `Could not fetch payment from Razorpay (${res.status}).`
    );
  }
  return data;
}

export async function nextSequentialNumber(
  admin: ReturnType<typeof getSupabaseAdminClient>,
  table: "orders" | "deliveries",
  col: "order_number" | "delivery_number",
  prefix: string
): Promise<string> {
  const { data } = await admin
    .from(table)
    .select(col)
    .order("created_at", { ascending: false })
    .limit(20);
  let maxNum = 0;
  for (const row of data || []) {
    const val = String((row as Record<string, unknown>)[col] || "");
    const m = val.match(/(\d+)$/);
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(4, "0")}`;
}

export interface RazorpaySnapshotPayload {
  lineItems?: Record<string, unknown>[];
  shippingAddress?: Record<string, unknown>;
  subtotalAmount?: number;
  taxAmount?: number;
  totalAmount?: number;
  isBusinessPurchase?: boolean;
  idempotencyKey?: string;
  existingOrderId?: string;
}

export function extractSnapshot(rawItems: unknown): {
  lineItems: Record<string, unknown>[];
  shippingAddress: Record<string, unknown>;
  subtotalAmount: number;
  taxAmount: number;
  totalAmount: number;
  isBusinessPurchase: boolean;
  existingOrderId?: string;
} {
  if (Array.isArray(rawItems)) {
    const subtotal = rawItems.reduce(
      (s, it) => s + Number(it?.price || 0) * Number(it?.quantity || 1),
      0
    );
    const tax = Math.round(subtotal * 0.18);
    return {
      lineItems: rawItems as Record<string, unknown>[],
      shippingAddress: {},
      subtotalAmount: subtotal,
      taxAmount: tax,
      totalAmount: subtotal + tax,
      isBusinessPurchase: false,
    };
  }
  const obj = (
    rawItems && typeof rawItems === "object" ? rawItems : {}
  ) as RazorpaySnapshotPayload;
  const lineItems = Array.isArray(obj.lineItems) ? obj.lineItems : [];
  const subtotal =
    typeof obj.subtotalAmount === "number"
      ? obj.subtotalAmount
      : lineItems.reduce(
          (s, it) => s + Number(it?.price || 0) * Number(it?.quantity || 1),
          0
        );
  const tax =
    typeof obj.taxAmount === "number" ? obj.taxAmount : Math.round(subtotal * 0.18);
  const total =
    typeof obj.totalAmount === "number" ? obj.totalAmount : subtotal + tax;
  return {
    lineItems,
    shippingAddress: obj.shippingAddress || {},
    subtotalAmount: subtotal,
    taxAmount: tax,
    totalAmount: total,
    isBusinessPurchase: Boolean(obj.isBusinessPurchase),
    existingOrderId:
      typeof obj.existingOrderId === "string" ? obj.existingOrderId : undefined,
  };
}

export async function finalizePaidRazorpayOrder(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  customerId?: string;
}): Promise<{
  alreadyProcessed: boolean;
  order: Record<string, unknown>;
  delivery: Record<string, unknown> | null;
}> {
  const admin = getSupabaseAdminClient();
  const now = new Date().toISOString();

  const { data: existingOrderByRzp } = await admin
    .from("orders")
    .select("*")
    .eq("razorpay_order_id", input.razorpayOrderId)
    .limit(1)
    .maybeSingle();

  const { data: rzpRow } = await admin
    .from("razorpay_orders")
    .select("*")
    .eq("razorpay_order_id", input.razorpayOrderId)
    .limit(1)
    .maybeSingle();

  const snap = extractSnapshot(rzpRow?.items);
  const resolvedCustomerId =
    input.customerId ||
    (rzpRow?.customer_id ? String(rzpRow.customer_id) : "") ||
    (existingOrderByRzp?.customer_id
      ? String(existingOrderByRzp.customer_id)
      : "");

  let existingOrder = existingOrderByRzp;
  if (!existingOrder && snap.existingOrderId) {
    const { data: retriedOrder } = await admin
      .from("orders")
      .select("*")
      .eq("id", snap.existingOrderId)
      .limit(1)
      .maybeSingle();
    if (retriedOrder) existingOrder = retriedOrder;
  }

  if (
    existingOrder &&
    String(existingOrder.payment_status).toLowerCase() === "paid"
  ) {
    const { data: existingDel } = await admin
      .from("deliveries")
      .select("*")
      .eq("order_ref_id", existingOrder.id)
      .limit(1)
      .maybeSingle();
    return {
      alreadyProcessed: true,
      order: existingOrder as Record<string, unknown>,
      delivery: (existingDel as Record<string, unknown> | null) || null,
    };
  }

  let savedOrder: Record<string, unknown>;
  if (existingOrder) {
    const currStatus = String(existingOrder.status || "").toLowerCase();
    const nextOrderStatus =
      currStatus === "delivered" || currStatus === "dispatched"
        ? currStatus
        : "processing";
    const { data: updatedOrder, error: updErr } = await admin
      .from("orders")
      .update({
        payment_method: "razorpay",
        payment_status: "paid",
        status: nextOrderStatus,
        razorpay_order_id: input.razorpayOrderId,
        razorpay_payment_id: input.razorpayPaymentId,
        cancellation_reason: null,
        updated_at: now,
      })
      .eq("id", existingOrder.id)
      .select("*")
      .single();
    if (updErr || !updatedOrder) {
      throw new Error(updErr?.message || "Failed to update verified order.");
    }
    savedOrder = updatedOrder as Record<string, unknown>;
  } else {
    const orderNumber = await nextSequentialNumber(
      admin,
      "orders",
      "order_number",
      "LKO"
    );
    const orderRefCode = `LKO${Date.now().toString(36).toUpperCase().slice(-8)}`;
    const addr = snap.shippingAddress;
    const companyName = addr.companyName ? String(addr.companyName) : null;
    const gstNumber = addr.gstNumber ? String(addr.gstNumber) : null;

    const { data: insertedOrder, error: insErr } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        order_id: orderRefCode,
        customer_id: resolvedCustomerId || null,
        payment_method: "razorpay",
        status: "processing",
        payment_status: "paid",
        subtotal_amount: snap.subtotalAmount,
        tax_amount: snap.taxAmount,
        shipping_amount: 0,
        discount_amount: 0,
        total_amount: snap.totalAmount,
        shipping_address: addr,
        items: snap.lineItems,
        is_business_purchase:
          snap.isBusinessPurchase || Boolean(companyName || gstNumber),
        gst_number: gstNumber,
        company_name: companyName,
        razorpay_order_id: input.razorpayOrderId,
        razorpay_payment_id: input.razorpayPaymentId,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();

    if (insErr || !insertedOrder) {
      throw new Error(insErr?.message || "Failed to create verified order.");
    }
    savedOrder = insertedOrder as Record<string, unknown>;
  }

  let savedDelivery: Record<string, unknown> | null = null;
  const { data: existingDel } = await admin
    .from("deliveries")
    .select("*")
    .eq("order_ref_id", String(savedOrder.id))
    .limit(1)
    .maybeSingle();

  if (existingDel) {
    savedDelivery = existingDel as Record<string, unknown>;
  } else {
    const deliveryNumber = await nextSequentialNumber(
      admin,
      "deliveries",
      "delivery_number",
      "LKD"
    );
    const { data: insertedDel } = await admin
      .from("deliveries")
      .insert({
        delivery_number: deliveryNumber,
        order_ref_id: savedOrder.id,
        order_id: savedOrder.order_id,
        customer_id: savedOrder.customer_id,
        status: "preparing",
        items: savedOrder.items || snap.lineItems,
        shipping_address: savedOrder.shipping_address || snap.shippingAddress,
        subtotal_amount: savedOrder.subtotal_amount || snap.subtotalAmount,
        tax_amount: savedOrder.tax_amount || snap.taxAmount,
        shipping_amount: 0,
        discount_amount: 0,
        total_amount: savedOrder.total_amount || snap.totalAmount,
        refund_status: "none",
        return_status: "none",
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();
    if (insertedDel) savedDelivery = insertedDel as Record<string, unknown>;
  }

  if (rzpRow?.id) {
    await admin
      .from("razorpay_orders")
      .update({
        status: "paid",
        razorpay_payment_id: input.razorpayPaymentId,
        consumed_at: now,
        updated_at: now,
      })
      .eq("id", rzpRow.id);
  }

  if (resolvedCustomerId) {
    await admin.from("cart").delete().eq("customer_id", resolvedCustomerId);
  }

  return {
    alreadyProcessed: false,
    order: savedOrder,
    delivery: savedDelivery,
  };
}
