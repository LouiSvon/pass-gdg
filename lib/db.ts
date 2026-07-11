import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

let _db: Database.Database | null = null;

export type Status = {
  id: number;
  name: string;
  label: string;
  color_hex: string;
};

export type Member = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  linkedin_url: string | null;
  status_id: number;
  bevy_verified: number;
  rgpd_consent: number;
  rgpd_consent_at: string | null;
  valid_until: string;
  created_at: string;
  revoked_at: string | null;
};

export type MemberWithStatus = Member & {
  status_name: string;
  status_label: string;
  status_color: string;
};

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS statuses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      label TEXT NOT NULL,
      color_hex TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS members (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      linkedin_url TEXT,
      status_id INTEGER NOT NULL REFERENCES statuses(id),
      bevy_verified INTEGER NOT NULL DEFAULT 0,
      rgpd_consent INTEGER NOT NULL DEFAULT 0,
      rgpd_consent_at TEXT,
      valid_until TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      revoked_at TEXT
    );

    CREATE TABLE IF NOT EXISTS scans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      event_name TEXT NOT NULL,
      scanned_at TEXT NOT NULL DEFAULT (datetime('now')),
      scanned_by TEXT
    );

    CREATE TABLE IF NOT EXISTS xp_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      amount INTEGER NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_scans_member ON scans(member_id);
    CREATE INDEX IF NOT EXISTS idx_members_email ON members(email);
  `);

  const count = db.prepare("SELECT COUNT(*) as n FROM statuses").get() as { n: number };
  if (count.n === 0) {
    const insert = db.prepare(
      "INSERT INTO statuses (name, label, color_hex) VALUES (?, ?, ?)"
    );
    insert.run("member", "Membre", "#4285F4");
    insert.run("speaker", "Speaker", "#34A853");
    insert.run("organizer", "Organizer", "#0B0B0F");
    insert.run("partner", "Partner", "#37474F");
    insert.run("alumni", "Alumni", "#FFB300");
  }
}

export function getDb(): Database.Database {
  if (_db) return _db;
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), "gdg-pass.db");
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  _db = new Database(dbPath);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");
  initSchema(_db);
  return _db;
}

export function getMemberById(id: string): MemberWithStatus | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT m.*, s.name as status_name, s.label as status_label, s.color_hex as status_color
       FROM members m JOIN statuses s ON s.id = m.status_id
       WHERE m.id = ?`
    )
    .get(id) as MemberWithStatus | undefined;
  return row ?? null;
}

export function getStatusByName(name: string): Status | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM statuses WHERE name = ?").get(name) as
    | Status
    | undefined;
  return row ?? null;
}

export function listMembers(search?: string): MemberWithStatus[] {
  const db = getDb();
  const q = `%${(search || "").toLowerCase()}%`;
  return db
    .prepare(
      `SELECT m.*, s.name as status_name, s.label as status_label, s.color_hex as status_color
       FROM members m JOIN statuses s ON s.id = m.status_id
       WHERE LOWER(m.first_name) LIKE ? OR LOWER(m.last_name) LIKE ? OR LOWER(m.email) LIKE ?
       ORDER BY m.created_at DESC`
    )
    .all(q, q, q) as MemberWithStatus[];
}

export function createMember(input: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  linkedinUrl: string | null;
  statusName: string;
  rgpdConsent: boolean;
}): MemberWithStatus {
  const db = getDb();
  const status = getStatusByName(input.statusName);
  if (!status) throw new Error(`Unknown status: ${input.statusName}`);
  const currentYear = new Date().getFullYear();
  const validUntil = `${currentYear}-12-31`;

  db.prepare(
    `INSERT INTO members
      (id, email, first_name, last_name, linkedin_url, status_id, rgpd_consent, rgpd_consent_at, valid_until)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    input.id,
    input.email,
    input.firstName,
    input.lastName,
    input.linkedinUrl,
    status.id,
    input.rgpdConsent ? 1 : 0,
    input.rgpdConsent ? new Date().toISOString() : null,
    validUntil
  );

  return getMemberById(input.id)!;
}

export function recordScan(memberId: string, eventName: string, scannedBy?: string) {
  const db = getDb();
  db.prepare(
    "INSERT INTO scans (member_id, event_name, scanned_by) VALUES (?, ?, ?)"
  ).run(memberId, eventName, scannedBy || null);
  db.prepare(
    "INSERT INTO xp_events (member_id, amount, reason) VALUES (?, ?, ?)"
  ).run(memberId, 50, `Check-in: ${eventName}`);
}

export function recentScans(limit = 10) {
  const db = getDb();
  return db
    .prepare(
      `SELECT s.*, m.first_name, m.last_name
       FROM scans s JOIN members m ON m.id = s.member_id
       ORDER BY s.scanned_at DESC LIMIT ?`
    )
    .all(limit) as any[];
}

export function kpis() {
  const db = getDb();
  const total = db.prepare("SELECT COUNT(*) as n FROM members").get() as { n: number };
  const active = db
    .prepare("SELECT COUNT(*) as n FROM members WHERE revoked_at IS NULL")
    .get() as { n: number };
  const scans7d = db
    .prepare(
      "SELECT COUNT(*) as n FROM scans WHERE scanned_at > datetime('now', '-7 days')"
    )
    .get() as { n: number };
  return { total: total.n, active: active.n, scans7d: scans7d.n };
}
