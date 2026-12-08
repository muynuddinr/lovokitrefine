import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import {
  fetchRazorpayPayment,
  finalizePaidRazorpayOrder,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay/server";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await verifyCustomerSessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Invalid verification payload." },
      { status: 400 }
    );
  }

  const razorpayOrderId = String(body.razorpay_order_id || "").trim();
  const razorpayPaymentId = String(body.razorpay_payment_id || "").trim();
  const razorpaySignature = String(body.razorpay_signature || "").trim();

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return NextResponse.json(
      { error: "Missing Razorpay payment confirmation fields." },
      { status: 400 }
    );
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data: rzpRow } = await admin
      .from("razorpay_orders")
      .select("*")
      .eq("razorpay_order_id", razorpayOrderId)
      .limit(1)
      .maybeSingle();

    if (!rzpRow) {
      return NextResponse.json(
        { error: "Payment order record not found." },
        { status: 404 }
      );
    }
    if (String(rzpRow.customer_id) !== session.sub) {
      return NextResponse.json(
        { error: "Forbidden payment verification request." },
        { status: 403 }
      );
    }

    const signatureValid = verifyRazorpayPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
    if (!signatureValid) {
      return NextResponse.json(
        { error: "Invalid Razorpay payment signature." },
        { status: 400 }
      );
    }

    const payment = await fetchRazorpayPayment(razorpayPaymentId);
    const paymentStatus = String(payment.status || "").toLowerCase();
    const expectedPaise = Number(rzpRow.amount_paise || 0);
    const amountMatches = Number(payment.amount) === expectedPaise;
    const orderMatches =
      !payment.order_id || payment.order_id === razorpayOrderId;

    if (!orderMatches || !amountMatches) {
      return NextResponse.json(
        { error: "Payment amount or order mismatch detected." },
        { status: 400 }
      );
    }

    if (paymentStatus !== "captured" && paymentStatus !== "authorized") {
      await admin
        .from("razorpay_orders")
        .update({
          status: paymentStatus || "failed",
          razorpay_payment_id: razorpayPaymentId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", rzpRow.id);

      return NextResponse.json(
        {
          error:
            payment.error_description ||
            `Payment status is "${paymentStatus}", not captured.`,
        },
        { status: 402 }
      );
    }

    const result = await finalizePaidRazorpayOrder({
      razorpayOrderId,
      razorpayPaymentId,
      customerId: session.sub,
    });

    return NextResponse.json({
      verified: true,
      alreadyProcessed: result.alreadyProcessed,
      order: result.order,
      delivery: result.delivery,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unable to verify payment.",
      },
      { status: 500 }
    );
  }
}
