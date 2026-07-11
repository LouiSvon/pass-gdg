import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getMemberById, recordScan } from "@/lib/db";
import { isAdmin, adminEmail } from "@/lib/auth";

export const runtime = "nodejs";

const schema = z.object({
  memberId: z.string(),
  eventName: z.string().min(1)
});

export async function POST(req: NextRequest) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const member = getMemberById(parsed.data.memberId);
  if (!member) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }
  recordScan(parsed.data.memberId, parsed.data.eventName, adminEmail() ?? undefined);
  return NextResponse.json({ ok: true });
}
