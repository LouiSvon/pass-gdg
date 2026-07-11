import { notFound } from "next/navigation";
import { getMemberById } from "@/lib/db";
import { verifyPass, buildVerifyUrl } from "@/lib/hmac";
import { qrDataUrl } from "@/lib/qr";
import PassCard from "./PassCard";

export const dynamic = "force-dynamic";

export default async function PassPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { sig?: string };
}) {
  const member = getMemberById(params.id);
  if (!member) notFound();

  const sig = searchParams.sig || "";
  const valid = verifyPass(member.id, member.valid_until, sig);

  if (!valid || member.revoked_at || !member.rgpd_consent) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8">
          <h1 className="text-xl font-semibold text-red-800">
            Pass non valide
          </h1>
          <p className="mt-2 text-sm text-red-700">
            {member.revoked_at
              ? "Cette carte a été révoquée."
              : !member.rgpd_consent
              ? "Consentement RGPD manquant."
              : "La signature du lien est invalide ou expirée."}
          </p>
        </div>
      </main>
    );
  }

  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = buildVerifyUrl(base, member.id, sig);
  const qr = await qrDataUrl(verifyUrl);

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-12">
      <PassCard
        member={{
          id: member.id,
          firstName: member.first_name,
          lastName: member.last_name,
          linkedinUrl: member.linkedin_url,
          statusLabel: member.status_label,
          statusName: member.status_name,
          color: member.status_color,
          validUntil: member.valid_until
        }}
        qr={qr}
        verifyUrl={verifyUrl}
      />
    </main>
  );
}
