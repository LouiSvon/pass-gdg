import { NextRequest, NextResponse } from "next/server";
import { listMembers } from "@/lib/db";
import { signPass } from "@/lib/hmac";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const search = req.nextUrl.searchParams.get("q") || "";
  const rows = listMembers(search);
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return NextResponse.json({
    members: rows.map(m => ({
      id: m.id,
      firstName: m.first_name,
      lastName: m.last_name,
      email: m.email,
      status: m.status_label,
      color: m.status_color,
      validUntil: m.valid_until,
      revoked: !!m.revoked_at,
      passUrl: `${base}/pass/${m.id}?sig=${signPass(m.id, m.valid_until)}`
    }))
  });
}
