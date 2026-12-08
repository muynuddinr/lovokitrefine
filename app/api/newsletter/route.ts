import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const email =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase().slice(0, 160)
      : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data: existing } = await admin
      .from("newsletter")
      .select("id,email,active")
      .ilike("email", email)
      .limit(1)
      .maybeSingle();

    if (existing) {
      if (existing.active === false) {
        const { error: reactivateError } = await admin
          .from("newsletter")
          .update({ active: true, updated_at: new Date().toISOString() })
          .eq("id", existing.id);
        if (reactivateError) {
          return NextResponse.json(
            { error: reactivateError.message },
            { status: 500 }
          );
        }
        return NextResponse.json({
          ok: true,
          subscribed: true,
          message: "Your subscription to LOVOKIT Bench Notes has been reactivated.",
        });
      }
      return NextResponse.json({
        ok: true,
        subscribed: true,
        alreadySubscribed: true,
        message: "This email address is already subscribed to LOVOKIT Bench Notes.",
      });
    }

    const refCode = `LKN${String(Date.now()).slice(-6)}`;
    const { error: insertError } = await admin.from("newsletter").insert({
      newsletter_ref: refCode,
      email,
      active: true,
    });

    if (insertError) {
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        subscribed: true,
        message: "Thanks for subscribing to LOVOKIT Bench Notes.",
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not process newsletter subscription.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
