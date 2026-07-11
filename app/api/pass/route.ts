import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { createMember } from "@/lib/db";
import { signPass, buildPassUrl } from "@/lib/hmac";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  linkedinUrl: z.string().url().nullable().optional(),
  statusName: z.enum(["member", "speaker", "organizer", "partner", "alumni"]),
  rgpdConsent: z.boolean()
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
  if (!parsed.data.rgpdConsent) {
    return NextResponse.json(
      { error: "RGPD consent required" },
      { status: 400 }
    );
  }

  const id = randomUUID();
  try {
    const member = createMember({
      id,
      email: parsed.data.email,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      linkedinUrl: parsed.data.linkedinUrl ?? null,
      statusName: parsed.data.statusName,
      rgpdConsent: parsed.data.rgpdConsent
    });
    const sig = signPass(member.id, member.valid_until);
    const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.json({
      id: member.id,
      passUrl: buildPassUrl(base, member.id, sig),
      sig
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
