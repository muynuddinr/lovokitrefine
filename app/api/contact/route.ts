import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    // Ready to persist into Supabase contact_submissions once .env.local & schema are linked.
    return NextResponse.json({
      ok: true,
      reference: `ENQ-${Math.floor(10000 + Math.random() * 90000)}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process enquiry." },
      { status: 400 }
    );
  }
}
