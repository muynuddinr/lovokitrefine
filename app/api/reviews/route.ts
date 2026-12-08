import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/auth/customerAuth";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
  const productId =
    request.nextUrl.searchParams.get("productId")?.trim() || "";
  if (!UUID_RE.test(productId)) {
    return NextResponse.json({ reviews: [] });
  }
  try {
    const admin = getSupabaseAdminClient();
    const { data: reviews, error } = await admin
      .from("reviews")
      .select("id,product_id,full_name,rating,message,status,created_at")
      .eq("product_id", productId)
      .in("status", ["published", "approved", "Published"])
      .order("created_at", { ascending: false })
      .limit(50);

    if (error || !reviews) {
      return NextResponse.json({ reviews: [] });
    }

    const reviewIds = reviews.map((r) => r.id);
    const repliesByReview = new Map<
      string,
      { id: string; reply: string; created_at: string }[]
    >();
    if (reviewIds.length > 0) {
      const { data: replies } = await admin
        .from("review_replies")
        .select("id,review_id,reply,created_at")
        .in("review_id", reviewIds);
      for (const rep of replies || []) {
        const list = repliesByReview.get(rep.review_id) || [];
        list.push({
          id: rep.id,
          reply: rep.reply,
          created_at: rep.created_at,
        });
        repliesByReview.set(rep.review_id, list);
      }
    }

    return NextResponse.json({
      reviews: reviews.map((r) => ({
        ...r,
        replies: repliesByReview.get(r.id) || [],
      })),
    });
  } catch {
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid review payload." },
      { status: 400 }
    );
  }

  const productId =
    typeof body.productId === "string" ? body.productId.trim() : "";
  const fullName =
    typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
  const email =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase().slice(0, 160)
      : "";
  const phone =
    typeof body.phone === "string" ? body.phone.trim().slice(0, 24) : "";
  const rating = Math.min(
    5,
    Math.max(1, Math.round(Number(body.rating || 5)))
  );
  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";

  if (!UUID_RE.test(productId)) {
    return NextResponse.json(
      { error: "Invalid product identifier." },
      { status: 400 }
    );
  }
  if (!fullName) {
    return NextResponse.json({ error: "Enter your name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }
  if (message.length < 6) {
    return NextResponse.json(
      { error: "Please write at least 6 characters for your review." },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const session = await verifyCustomerSessionToken(
    cookieStore.get(CUSTOMER_COOKIE_NAME)?.value
  );
  const now = new Date().toISOString();

  try {
    const admin = getSupabaseAdminClient();
    const { data, error } = await admin
      .from("reviews")
      .insert({
        product_id: productId,
        customer_id: session?.sub || null,
        full_name: fullName,
        email,
        phone_number: phone || "",
        rating,
        message,
        status: "pending",
        created_at: now,
        updated_at: now,
      })
      .select("id,rating,status,created_at")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Could not submit review." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        review: data,
        message:
          "Review saved. It will appear on the product page after moderation approval.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save review." },
      { status: 500 }
    );
  }
}
