"use client";

import { useState } from "react";

type Props = {
  member: {
    id: string;
    firstName: string;
    lastName: string;
    linkedinUrl: string | null;
    statusLabel: string;
    statusName: string;
    color: string;
    validUntil: string;
  };
  qr: string;
  verifyUrl: string;
};

export default function PassCard({ member, qr, verifyUrl }: Props) {
  const [flipped, setFlipped] = useState(false);
  const shortId = member.id.slice(0, 8).toUpperCase();

  return (
    <div className="w-full">
      <div
        className={`card-flip mx-auto aspect-[1.586/1] w-full max-w-sm cursor-pointer ${
          flipped ? "is-flipped" : ""
        }`}
        onClick={() => setFlipped(f => !f)}
      >
        <div className="card-flip-inner">
          {/* FRONT */}
          <div
            className="card-face rounded-2xl p-5 text-white shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${member.color} 0%, ${member.color}CC 100%)`
            }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-white/90"></span>
                  <span className="h-2 w-2 rounded-full bg-white/70"></span>
                  <span className="h-2 w-2 rounded-full bg-white/50"></span>
                  <span className="h-2 w-2 rounded-full bg-white/30"></span>
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest">
                  GDG Marseille
                </div>
              </div>
              <div className="rounded-full bg-white/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
                {member.statusLabel}
              </div>
            </div>

            <div className="mt-6">
              <div className="text-[10px] uppercase tracking-widest opacity-70">
                Membre certifié
              </div>
              <div className="mt-1 text-xl font-bold leading-tight">
                {member.firstName} {member.lastName}
              </div>
            </div>

            <div className="mt-4 flex items-end justify-between text-[11px]">
              <div>
                <div className="opacity-70">ID</div>
                <div className="font-mono font-semibold">{shortId}</div>
              </div>
              <div className="text-right">
                <div className="opacity-70">Valide jusqu&apos;au</div>
                <div className="font-semibold">{member.validUntil}</div>
              </div>
            </div>
          </div>

          {/* BACK */}
          <div className="card-face card-face-back rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex h-full flex-col items-center justify-center">
              <img
                src={qr}
                alt="QR de vérification"
                className="h-40 w-40 rounded-lg"
              />
              <p className="mt-3 text-center text-xs text-slate-500">
                Scanner pour vérifier l&apos;authenticité
              </p>
              {member.linkedinUrl && (
                <a
                  href={member.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="mt-2 text-xs font-medium text-gdg-blue hover:underline"
                >
                  LinkedIn ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        Cliquez la carte pour la retourner · <a href={verifyUrl} className="underline">Page de vérification</a>
      </p>
    </div>
  );
}
