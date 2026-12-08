import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await verifyCustomerSessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = getSupabaseAdminClient();
  const [ordersRes, deliveriesRes] = await Promise.all([
    admin
      .from("orders")
      .select("*")
      .eq("customer_id", session.sub)
      .order("created_at", { ascending: false }),
    admin
      .from("deliveries")
      .select("*")
      .eq("customer_id", session.sub)
      .order("created_at", { ascending: false }),
  ]);

  if (ordersRes.error) {
    return NextResponse.json(
      { error: "Unable to load customer orders." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    orders: ordersRes.data || [],
    deliveries: deliveriesRes.data || [],
  });
}

async function nextSequence(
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

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await verifyCustomerSessionToken(token);
  if (!session) {
    return NextResponse.json(
      { error: "Sign in required to place an order." },
      { status: 401 }
    );
  }

  let body: {
    items?: { productId: string; quantity: number }[];
    shippingAddress?: Record<string, unknown>;
    paymentMethod?: string;
    isBusinessPurchase?: boolean;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Invalid order request." },
      { status: 400 }
    );
  }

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
      { error: "Add at least one instrument before placing an order." },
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

  try {
    const admin = getSupabaseAdminClient();
    const productIds = validLines.map((l) => l.productId);
    const { data: dbProducts, error: prodErr } = await admin
      .from("products")
      .select("id,name,slug,price,mrp,main_image_url")
      .in("id", productIds);

    if (prodErr || !dbProducts || dbProducts.length === 0) {
      return NextResponse.json(
        { error: "Selected products could not be verified." },
        { status: 400 }
      );
    }

    const byId = new Map(dbProducts.map((p) => [String(p.id), p]));
    const orderItems: Record<string, unknown>[] = [];
    let subtotal = 0;

    for (const line of validLines) {
      const p = byId.get(line.productId);
      if (!p) continue;
      const unitPrice = Number(p.price || 0);
      subtotal += unitPrice * line.quantity;
      orderItems.push({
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

    if (orderItems.length === 0) {
      return NextResponse.json(
        { error: "No valid products found in order." },
        { status: 400 }
      );
    }

    const taxAmount = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + taxAmount;
    const now = new Date().toISOString();
    const orderNumber = await nextSequence(admin, "orders", "order_number", "LKO");
    const orderRefCode = `LKO${Date.now().toString(36).toUpperCase().slice(-8)}`;
    const deliveryNumber = await nextSequence(
      admin,
      "deliveries",
      "delivery_number",
      "LKD"
    );
    const normalizedAddr = {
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

    const { data: order, error: orderErr } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        order_id: orderRefCode,
        customer_id: session.sub,
        payment_method:
          body.paymentMethod === "bank_transfer"
            ? "bank_transfer"
            : "quotation",
        status: "pending",
        payment_status: "pending",
        subtotal_amount: subtotal,
        tax_amount: taxAmount,
        shipping_amount: 0,
        discount_amount: 0,
        total_amount: totalAmount,
        shipping_address: normalizedAddr,
        items: orderItems,
        is_business_purchase: Boolean(
          body.isBusinessPurchase || companyName || gstNumber
        ),
        gst_number: gstNumber || null,
        company_name: companyName || null,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();

    if (orderErr || !order) {
      return NextResponse.json(
        { error: orderErr?.message || "Failed to place order." },
        { status: 500 }
      );
    }

    const { data: delivery } = await admin
      .from("deliveries")
      .insert({
        delivery_number: deliveryNumber,
        order_ref_id: order.id,
        order_id: orderRefCode,
        customer_id: session.sub,
        status: "preparing",
        items: orderItems,
        shipping_address: normalizedAddr,
        subtotal_amount: subtotal,
        tax_amount: taxAmount,
        shipping_amount: 0,
        discount_amount: 0,
        total_amount: totalAmount,
        refund_status: "none",
        return_status: "none",
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();

    await admin.from("cart").delete().eq("customer_id", session.sub);

    return NextResponse.json(
      { order, delivery: delivery || null },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Could not process order.",
      },
      { status: 500 }
    );
  }
}
