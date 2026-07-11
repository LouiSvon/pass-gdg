import Link from "next/link";
import { getDb } from "@/lib/db";
import { signPass } from "@/lib/hmac";

export const dynamic = "force-dynamic";

export default function Home() {
  const db = getDb();
  const sample = db
    .prepare(
      `SELECT m.id, m.first_name, m.last_name, m.valid_until, s.label
       FROM members m JOIN statuses s ON s.id = m.status_id
       ORDER BY m.created_at DESC LIMIT 6`
    )
    .all() as any[];

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="mb-12 text-center">
        <div className="mb-4 flex justify-center gap-1">
          <span className="h-3 w-3 rounded-full bg-gdg-blue"></span>
          <span className="h-3 w-3 rounded-full bg-gdg-red"></span>
          <span className="h-3 w-3 rounded-full bg-gdg-yellow"></span>
          <span className="h-3 w-3 rounded-full bg-gdg-green"></span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">GDG Marseille</h1>
        <p className="mt-2 text-lg text-slate-600">Pass Digital — MVP</p>
      </div>

      {sample.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-600">
            Aucun membre en base. Lance :{" "}
            <code className="rounded bg-slate-100 px-2 py-1 text-sm">pnpm seed</code>
          </p>
        </div>
      ) : (
        <>
          <h2 className="mb-4 text-xl font-semibold">Aperçu — cartes de démo</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sample.map(m => {
              const sig = signPass(m.id, m.valid_until);
              return (
                <Link
                  key={m.id}
                  href={`/pass/${m.id}?sig=${encodeURIComponent(sig)}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="text-xs uppercase tracking-wider text-slate-500">
                    {m.label}
                  </div>
                  <div className="mt-1 text-lg font-semibold">
                    {m.first_name} {m.last_name}
                  </div>
                  <div className="mt-2 text-sm text-slate-500">
                    Valide jusqu&apos;au {m.valid_until}
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}

      <div className="mt-12 text-center">
        <Link
          href="/admin"
          className="text-sm text-slate-500 underline hover:text-gdg-blue"
        >
          Accès administrateur →
        </Link>
      </div>
    </main>
  );
}
