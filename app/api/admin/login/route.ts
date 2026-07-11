import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Login admin ultra-simple pour MVP local :
 * on set un cookie avec l'email. En prod : Supabase Auth Google OAuth.
 */
export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({ email: "" }));
  if (!email || typeof email !== "string") {
    return NextResponse.json({ error: "email required" }, { status: 400 });
  }
  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  if (!allowed.includes(email.toLowerCase())) {
    return NextResponse.json({ error: "not whitelisted" }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_email", email, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_email", "", { path: "/", maxAge: 0 });
  return res;
}
