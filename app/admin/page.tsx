import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { listMembers, kpis, recentScans } from "@/lib/db";
import { signPass } from "@/lib/hmac";
import AdminUI from "./AdminUI";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (!isAdmin()) {
    return (
      <main className="mx-auto max-w-md px-6 py-24">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold">Accès administrateur</h1>
          <p className="mt-2 text-sm text-slate-600">
            Connecte-toi avec un email whitelisté (voir <code>ADMIN_EMAILS</code>
            dans <code>.env</code>).
          </p>
          <form
            className="mt-4 flex gap-2"
            action="/api/admin/login"
            method="post"
            id="login-form"
          >
            <input
              name="email"
              type="email"
              placeholder="votre@email.com"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
            <button
              type="submit"
              className="rounded-lg bg-gdg-blue px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Entrer
            </button>
          </form>
          <script
            dangerouslySetInnerHTML={{
              __html: `
                document.getElementById('login-form').addEventListener('submit', async (e) => {
                  e.preventDefault();
                  const email = e.target.email.value;
                  const r = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ email })
                  });
                  if (r.ok) window.location.reload();
                  else alert("Email non whitelisté");
                });
              `
            }}
          />
          <p className="mt-4 text-xs text-slate-400">
            ← <Link href="/">Retour à l&apos;accueil</Link>
          </p>
        </div>
      </main>
    );
  }

  const stats = kpis();
  const members = listMembers();
  const scans = recentScans(8);
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const enriched = members.map(m => ({
    id: m.id,
    firstName: m.first_name,
    lastName: m.last_name,
    email: m.email,
    statusLabel: m.status_label,
    color: m.status_color,
    validUntil: m.valid_until,
    revoked: !!m.revoked_at,
    passUrl: `${base}/pass/${m.id}?sig=${signPass(m.id, m.valid_until)}`
  }));

  return <AdminUI kpis={stats} members={enriched} scans={scans} />;
}
