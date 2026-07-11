import { randomUUID } from "node:crypto";
import { getDb, createMember, recordScan } from "../lib/db";

const db = getDb();
db.prepare("DELETE FROM xp_events").run();
db.prepare("DELETE FROM scans").run();
db.prepare("DELETE FROM members").run();

const seed = [
  { firstName: "Louis", lastName: "Avon", email: "louis@example.com", status: "organizer", li: "https://linkedin.com/in/louis" },
  { firstName: "Mathias", lastName: "Cyber", email: "mathias@example.com", status: "organizer", li: "https://linkedin.com/in/mathias" },
  { firstName: "Moussandou", lastName: "Dev", email: "moussandou@example.com", status: "organizer", li: null },
  { firstName: "Sophie", lastName: "Martin", email: "sophie@example.com", status: "speaker", li: "https://linkedin.com/in/sophie" },
  { firstName: "Marc", lastName: "Dupont", email: "marc@example.com", status: "speaker", li: null },
  { firstName: "Julie", lastName: "Bernard", email: "julie@example.com", status: "member", li: "https://linkedin.com/in/julie" },
  { firstName: "Antoine", lastName: "Petit", email: "antoine@example.com", status: "member", li: null },
  { firstName: "Camille", lastName: "Robert", email: "camille@example.com", status: "member", li: null },
  { firstName: "JetBrains", lastName: "SAS", email: "partner@jetbrains.com", status: "partner", li: null },
  { firstName: "Pierre", lastName: "Ancien", email: "pierre@example.com", status: "alumni", li: null }
];

for (const s of seed) {
  const id = randomUUID();
  createMember({
    id,
    email: s.email,
    firstName: s.firstName,
    lastName: s.lastName,
    linkedinUrl: s.li,
    statusName: s.status,
    rgpdConsent: true
  });
  // Ajoute quelques scans aléatoires pour les 3 premiers
  if (Math.random() > 0.5) {
    recordScan(id, "Meetup Kickoff 2026", "seed");
  }
}

const stats = db.prepare("SELECT COUNT(*) as n FROM members").get() as { n: number };
console.log(`Seed OK: ${stats.n} membres créés.`);
