"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Member = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  statusLabel: string;
  color: string;
  validUntil: string;
  revoked: boolean;
  passUrl: string;
};

export default function AdminUI({
  kpis,
  members,
  scans
}: {
  kpis: { total: number; active: number; scans7d: number };
  members: Member[];
  scans: any[];
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const statuses = useMemo(
    () => Array.from(new Set(members.map(m => m.statusLabel))),
    [members]
  );

  const filtered = members.filter(m => {
    const matchQ =
      !q ||
      `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(q.toLowerCase());
    const matchS = status === "all" || m.statusLabel === status;
    return matchQ && matchS;
  });

  async function checkin(id: string) {
    const name = prompt("Nom de l'événement pour ce check-in :", "Meetup " + new Date().toLocaleDateString("fr-FR"));
    if (!name) return;
    setBusy(id);
    const r = await fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId: id, eventName: name })
    });
    setBusy(null);
    if (r.ok) setMsg("Check-in enregistré ✓");
    else setMsg("Erreur : " + (await r.text()));
    setTimeout(() => setMsg(null), 2500);
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.href = "/";
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard admin</h1>
          <p className="text-sm text-slate-500">GDG Marseille — Pass Digital</p>
        </div>
        <button
          onClick={logout}
          className="text-sm text-slate-500 underline hover:text-red-600"
        >
          Se déconnecter
        </button>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Kpi label="Total membres" value={kpis.total} color="#4285F4" />
        <Kpi label="Actifs" value={kpis.active} color="#34A853" />
        <Kpi label="Scans (7j)" value={kpis.scans7d} color="#FBBC04" />
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Rechercher nom ou email…"
          className="flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">Tous les statuts</option>
          {statuses.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {msg && (
        <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {msg}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Membre</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Validité</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <div className="font-medium">{m.firstName} {m.lastName}</div>
                  <div className="text-xs text-slate-500">{m.email}</div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium text-white"
                    style={{ background: m.color }}
                  >
                    {m.statusLabel}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">{m.validUntil}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={m.passUrl.replace(/^https?:\/\/[^/]+/, "")}
                    className="mr-3 text-gdg-blue hover:underline"
                  >
                    Carte
                  </Link>
                  <button
                    onClick={() => checkin(m.id)}
                    disabled={busy === m.id}
                    className="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-50"
                  >
                    {busy === m.id ? "…" : "Check-in"}
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  Aucun membre trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 mb-3 text-lg font-semibold">Scans récents</h2>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-2">Membre</th>
              <th className="px-4 py-2">Événement</th>
              <th className="px-4 py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {scans.map((s: any) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="px-4 py-2">{s.first_name} {s.last_name}</td>
                <td className="px-4 py-2 text-slate-600">{s.event_name}</td>
                <td className="px-4 py-2 text-slate-500">{s.scanned_at}</td>
              </tr>
            ))}
            {scans.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                  Aucun scan pour l&apos;instant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function Kpi({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="text-xs uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="text-3xl font-bold" style={{ color }}>{value}</div>
      </div>
    </div>
  );
}
