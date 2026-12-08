import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import {
  createRazorpayGatewayOrder,
  extractSnapshot,
  RazorpayGatewayError,
} from "@/lib/razorpay/server";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await verifyCustomerSessionToken(token);
  if (!session) {
    return NextResponse.json(
      { error: "Sign in required to initiate payment." },
      { status: 401 }
    );
  }

  let body: {
    items?: { productId: string; quantity: number }[];
    shippingAddress?: Record<string, unknown>;
    isBusinessPurchase?: boolean;
    idempotencyKey?: string;
    retryOrderId?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Invalid payment initialization request." },
      { status: 400 }
    );
  }

  const admin = getSupabaseAdminClient();
  const keyId =
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    process.env.RAZORPAY_KEY_ID ||
    "";
  if (!keyId) {
    return NextResponse.json(
      { error: "Razorpay public key is not configured." },
      { status: 500 }
    );
  }

  try {
    let lineItems: Record<string, unknown>[] = [];
    let normalizedAddr: Record<string, unknown> = {};
    let subtotal = 0;
    let taxAmount = 0;
    let totalAmount = 0;
    let isBusinessPurchase = false;
    let existingOrderId: string | undefined;

    if (body.retryOrderId && UUID_RE.test(body.retryOrderId)) {
      const { data: retryOrder, error: retryErr } = await admin
        .from("orders")
        .select("*")
        .eq("id", body.retryOrderId)
        .eq("customer_id", session.sub)
        .limit(1)
        .maybeSingle();

      if (retryErr || !retryOrder) {
        return NextResponse.json(
          { error: "Order not found for payment retry." },
          { status: 404 }
        );
      }
      if (String(retryOrder.payment_status).toLowerCase() === "paid") {
        return NextResponse.json(
          { error: "This order has already been paid." },
          { status: 409 }
        );
      }

      lineItems = Array.isArray(retryOrder.items) ? retryOrder.items : [];
      normalizedAddr = (retryOrder.shipping_address || {}) as Record<
        string,
        unknown
      >;
      subtotal = Number(
        retryOrder.subtotal_amount || retryOrder.total_amount || 0
      );
      taxAmount = Number(retryOrder.tax_amount || 0);
      totalAmount = Number(retryOrder.total_amount || 0);
      isBusinessPurchase = Boolean(retryOrder.is_business_purchase);
      existingOrderId = String(retryOrder.id);
    } else {
      const requestedItems = Array.isArray(body.items) ? body.items : [];
      const validLines = requestedItems
        .filter(
          (line) =>
            UUID_RE.test(String(line.productId || "")) &&
            Number(line.quantity) > 0
        )
        .map((line) => ({
          productId: String(line.productId),
          quantity: Math.min(999, Math.floor(Number(line.quantity))),
        }));

      if (validLines.length === 0) {
        return NextResponse.json(
          { error: "Cart has no valid products for checkout." },
          { status: 400 }
        );
      }

      const addr = body.shippingAddress || {};
      const fullName = String(addr.fullName || "").trim();
      const phone = String(addr.phone || "").trim();
      const addressLine1 = String(addr.addressLine1 || "").trim();
      const city = String(addr.city || "").trim();
      const state = String(addr.state || "").trim();
      const pincode = String(addr.pincode || "").trim();
      const companyName = String(addr.companyName || "").trim();
      const gstNumber = String(addr.gstNumber || "").trim();

      if (!fullName || !addressLine1 || !city || !pincode) {
        return NextResponse.json(
          {
            error:
              "Complete recipient name, delivery street address, city, and pincode.",
          },
          { status: 400 }
        );
      }

      const productIds = validLines.map((l) => l.productId);
      const { data: dbProducts, error: prodErr } = await admin
        .from("products")
        .select("id,name,slug,price,mrp,main_image_url,status")
        .in("id", productIds);

      if (prodErr || !dbProducts || dbProducts.length === 0) {
        return NextResponse.json(
          { error: "Could not verify product pricing from catalogue." },
          { status: 400 }
        );
      }

      const byId = new Map(dbProducts.map((p) => [String(p.id), p]));
      for (const line of validLines) {
        const p = byId.get(line.productId);
        if (!p || Number(p.price || 0) <= 0) continue;
        const unitPrice = Number(p.price);
        subtotal += unitPrice * line.quantity;
        lineItems.push({
          productId: p.id,
          product_id: p.id,
          name: p.name,
          slug: p.slug,
          price: unitPrice,
          mrp: Number(p.mrp || unitPrice),
          quantity: line.quantity,
          image: p.main_image_url || "",
        });
      }

      if (lineItems.length === 0 || subtotal <= 0) {
        return NextResponse.json(
          { error: "Order total must be greater than zero." },
          { status: 400 }
        );
      }

      taxAmount = Math.round(subtotal * 0.18);
      totalAmount = subtotal + taxAmount;
      isBusinessPurchase = Boolean(
        body.isBusinessPurchase || companyName || gstNumber
      );
      normalizedAddr = {
        fullName,
        phone,
        companyName,
        gstNumber,
        addressLine1,
        addressLine2: String(addr.addressLine2 || "").trim(),
        city,
        state,
        pincode,
      };
    }

    const amountPaise = Math.round(totalAmount * 100);
    if (amountPaise < 100) {
      return NextResponse.json(
        { error: "Minimum payable amount is ₹1." },
        { status: 400 }
      );
    }

    const idempotencyKey =
      typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim() : "";
    if (idempotencyKey) {
      const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const { data: recentOrders } = await admin
        .from("razorpay_orders")
        .select("*")
        .eq("customer_id", session.sub)
        .eq("status", "created")
        .eq("amount_paise", amountPaise)
        .is("consumed_at", null)
        .gte("created_at", tenMinsAgo)
        .order("created_at", { ascending: false })
        .limit(5);

      const match = (recentOrders || []).find((row) => {
        const raw = row.items as Record<string, unknown> | null;
        return raw && !Array.isArray(raw) && raw.idempotencyKey === idempotencyKey;
      });
      if (match) {
        const snap = extractSnapshot(match.items);
        return NextResponse.json({
          reused: true,
          keyId,
          razorpayOrderId: match.razorpay_order_id,
          amountPaise: match.amount_paise,
          currency: match.currency || "INR",
          totalAmount: snap.totalAmount,
          shippingAddress: snap.shippingAddress,
          customerPrefill: {
            name: String(snap.shippingAddress.fullName || session.email),
            email: session.email,
            contact: String(snap.shippingAddress.phone || ""),
          },
        });
      }
    }

    const receipt = `lk_${Date.now().toString(36)}_${session.customerNumber || session.sub.slice(0, 6)}`;
    let rzpOrder;
    try {
      rzpOrder = await createRazorpayGatewayOrder({
        amountPaise,
        currency: "INR",
        receipt,
        notes: {
          customer_id: session.sub,
          customer_email: session.email,
          total_inr: String(totalAmount),
          ...(existingOrderId ? { existing_order_id: existingOrderId } : {}),
        },
      });
    } catch (gwErr) {
      if (gwErr instanceof RazorpayGatewayError) {
        const isLimitError = /maximum amount|exceeds.*amount/i.test(
          gwErr.description
        );
        if (isLimitError) {
          return NextResponse.json(
            {
              code: "AMOUNT_EXCEEDS_GATEWAY_LIMIT",
              gatewayError: gwErr.description,
              totalAmount,
              amountPaise,
              currency: "INR",
              error: `Online Razorpay payment failed: "${gwErr.description}" (₹${totalAmount.toLocaleString("en-IN")} exceeds merchant per-transaction limit). Please use Institutional PO / Bank Transfer instead.`,
            },
            { status: 422 }
          );
        }
        return NextResponse.json(
          { code: gwErr.code, error: gwErr.description },
          {
            status:
              gwErr.status >= 400 && gwErr.status < 500 ? gwErr.status : 502,
          }
        );
      }
      throw gwErr;
    }

    const now = new Date().toISOString();
    const { error: insErr } = await admin.from("razorpay_orders").insert({
      customer_id: session.sub,
      razorpay_order_id: rzpOrder.id,
      amount_paise: rzpOrder.amount,
      currency: rzpOrder.currency || "INR",
      status: rzpOrder.status || "created",
      items: {
        lineItems,
        shippingAddress: normalizedAddr,
        subtotalAmount: subtotal,
        taxAmount,
        totalAmount,
        isBusinessPurchase,
        ...(idempotencyKey ? { idempotencyKey } : {}),
        ...(existingOrderId ? { existingOrderId } : {}),
      },
      created_at: now,
      updated_at: now,
    });

    if (insErr) {
      return NextResponse.json({ error: insErr.message }, { status: 500 });
    }

    return NextResponse.json(
      {
        keyId,
        razorpayOrderId: rzpOrder.id,
        amountPaise: rzpOrder.amount,
        currency: rzpOrder.currency || "INR",
        totalAmount,
        shippingAddress: normalizedAddr,
        customerPrefill: {
          name: String(normalizedAddr.fullName || session.email),
          email: session.email,
          contact: String(normalizedAddr.phone || ""),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to create Razorpay payment order.",
      },
      { status: 500 }
    );
  }
}
