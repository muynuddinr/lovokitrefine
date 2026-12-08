import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

function sanitizeLine(value: unknown, max = 200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function generateNextContactNumber(
  admin: ReturnType<typeof getSupabaseAdminClient>
): Promise<string> {
  try {
    const { data } = await admin
      .from("contact_messages")
      .select("contact_number")
      .order("created_at", { ascending: false })
      .limit(20);
    let maxNum = 0;
    for (const row of data || []) {
      const match = String(row.contact_number || "").match(/(\d+)$/);
      if (match) {
        const n = Number(match[1]);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    }
    return `LKC${String(maxNum + 1).padStart(4, "0")}`;
  } catch {
    return `LKC${String(Date.now()).slice(-4)}`;
  }
}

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

  const fullName = sanitizeLine(body.name ?? body.full_name, 120);
  const email = sanitizeLine(body.email, 160).toLowerCase();
  const phone = sanitizeLine(body.phone ?? body.phone_number, 24);
  const company = sanitizeLine(body.company ?? body.company_name, 160);
  const type = sanitizeLine(body.type, 100);
  const subject =
    sanitizeLine(body.subject, 200) || type || "Product & Lab Enquiry";
  const rawMessage =
    typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";

  if (!fullName) {
    return NextResponse.json(
      { error: "Full name is required." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }
  if (phone && !/^[+0-9\s()-]{7,20}$/.test(phone)) {
    return NextResponse.json(
      {
        error:
          "Phone number must be 7 to 20 digits or valid telephone punctuation.",
      },
      { status: 400 }
    );
  }
  if (rawMessage.length < 5) {
    return NextResponse.json(
      { error: "Please include at least 5 characters in your message." },
      { status: 400 }
    );
  }

  const metaLines: string[] = [];
  if (type) metaLines.push(`Enquiry Type: ${type}`);
  if (company) metaLines.push(`Company / Organization: ${company}`);
  const formattedMessage =
    metaLines.length > 0 ? `${metaLines.join("\n")}\n\n${rawMessage}` : rawMessage;

  try {
    const admin = getSupabaseAdminClient();
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    const { data: recentDup } = await admin
      .from("contact_messages")
      .select("id,contact_number,created_at")
      .eq("email", email)
      .eq("subject", subject)
      .gte("created_at", fiveMinutesAgo)
      .limit(1)
      .maybeSingle();

    if (recentDup) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        reference: recentDup.contact_number || recentDup.id,
        createdAt: recentDup.created_at,
        message:
          "Your enquiry has already been recorded. Our engineering team will respond shortly.",
      });
    }

    const contactNumber = await generateNextContactNumber(admin);
    const { data: inserted, error } = await admin
      .from("contact_messages")
      .insert({
        contact_number: contactNumber,
        full_name: fullName,
        email,
        phone_number: phone || null,
        subject,
        message: formattedMessage,
        status: "new",
      })
      .select(
        "id,contact_number,full_name,email,phone_number,subject,status,created_at"
      )
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Could not save your enquiry." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        reference: inserted.contact_number || inserted.id,
        inquiry: inserted,
        message:
          "Thank you. Your enquiry has been saved and routed to the LOVOKIT sales team.",
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to submit enquiry.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
