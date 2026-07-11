import { getMemberById } from "@/lib/db";
import { verifyPass } from "@/lib/hmac";

export const dynamic = "force-dynamic";

export default function VerifyPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { sig?: string };
}) {
  const member = getMemberById(params.id);
  const sig = searchParams.sig || "";
  const validSig = member ? verifyPass(member.id, member.valid_until, sig) : false;
  const ok = !!member && validSig && !member.revoked_at && member.rgpd_consent;

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-12">
      <div className="w-full">
        {ok ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-lg">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <svg
                className="h-8 w-8 text-emerald-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="mt-4 text-xl font-bold text-emerald-800">
              Membre authentifié
            </h1>
            <p className="mt-1 text-sm text-emerald-700">
              Signature vérifiée · GDG Marseille
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left">
              <div className="text-lg font-semibold">
                {member!.first_name} {member!.last_name}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: member!.status_color }}
                ></span>
                <span className="text-sm text-slate-700">
                  {member!.status_label}
                </span>
              </div>
              <div className="mt-3 text-xs text-slate-500">
                Valide jusqu&apos;au {member!.valid_until}
              </div>
              {member!.linkedin_url && (
                <a
                  href={member!.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm font-medium text-gdg-blue hover:underline"
                >
                  Voir le profil LinkedIn ↗
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-lg">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <svg
                className="h-8 w-8 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="mt-4 text-xl font-bold text-red-800">
              Vérification échouée
            </h1>
            <p className="mt-2 text-sm text-red-700">
              {!member
                ? "Aucun membre correspondant."
                : member.revoked_at
                ? "Cette carte a été révoquée."
                : !member.rgpd_consent
                ? "Ce membre n'a pas donné son consentement RGPD."
                : "La signature de vérification est invalide."}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
