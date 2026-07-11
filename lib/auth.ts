import { cookies } from "next/headers";

/**
 * Auth admin ultra-simple pour le MVP :
 * un cookie "admin_email" avec un email whitelisté (ADMIN_EMAILS).
 * À remplacer par Google OAuth (Supabase Auth) en prod.
 */
export function isAdmin(): boolean {
  const cookie = cookies().get("admin_email");
  if (!cookie) return false;
  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(cookie.value.toLowerCase());
}

export function adminEmail(): string | null {
  return cookies().get("admin_email")?.value ?? null;
}
