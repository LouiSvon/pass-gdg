import { NextRequest, NextResponse } from "next/server";
import { getMemberById } from "@/lib/db";
import { verifyPass } from "@/lib/hmac";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sig = req.nextUrl.searchParams.get("sig") || "";
  const member = getMemberById(params.id);
  if (!member) {
    return NextResponse.json({ valid: false, reason: "not_found" });
  }
  if (member.revoked_at) {
    return NextResponse.json({ valid: false, reason: "revoked" });
  }
  const ok = verifyPass(member.id, member.valid_until, sig);
  if (!ok) {
    return NextResponse.json({ valid: false, reason: "invalid_signature" });
  }
  if (!member.rgpd_consent) {
    return NextResponse.json({ valid: true, member: null });
  }
  return NextResponse.json({
    valid: true,
    member: {
      id: member.id,
      firstName: member.first_name,
      lastName: member.last_name,
      linkedinUrl: member.linkedin_url,
      status: {
        name: member.status_name,
        label: member.status_label,
        color: member.status_color
      },
      validUntil: member.valid_until
    }
  });
}
