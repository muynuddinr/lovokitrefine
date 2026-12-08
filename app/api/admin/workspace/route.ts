import { NextResponse } from "next/server";
import { requireAuthenticatedAdminSession } from "@/lib/auth/admin-session";
import { fetchLiveAdminWorkspace } from "@/lib/supabase/admin-server";

export async function GET() {
  const session = await requireAuthenticatedAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const workspace = await fetchLiveAdminWorkspace();
    return NextResponse.json(workspace);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to load live Supabase workspace.",
      },
      { status: 503 }
    );
  }
}
