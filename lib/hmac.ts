import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signe un pass en concaténant l'ID membre et sa date d'expiration.
 * Le hash inclut valid_until pour qu'une révocation/expiration invalide le lien.
 */
export function signPass(memberId: string, validUntil: string, secret?: string): string {
  const key = secret ?? process.env.HMAC_SECRET;
  if (!key) throw new Error("HMAC_SECRET is not defined");
  const payload = `${memberId}:${validUntil}`;
  return createHmac("sha256", key).update(payload).digest("base64url");
}

/**
 * Vérifie une signature en timing-safe pour éviter les timing attacks.
 */
export function verifyPass(
  memberId: string,
  validUntil: string,
  signature: string,
  secret?: string
): boolean {
  if (!signature) return false;
  let expected: Buffer;
  let received: Buffer;
  try {
    expected = Buffer.from(signPass(memberId, validUntil, secret), "utf8");
    received = Buffer.from(signature, "utf8");
  } catch {
    return false;
  }
  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}

export function buildPassUrl(baseUrl: string, memberId: string, sig: string): string {
  return `${baseUrl}/pass/${memberId}?sig=${encodeURIComponent(sig)}`;
}

export function buildVerifyUrl(baseUrl: string, memberId: string, sig: string): string {
  return `${baseUrl}/verify/${memberId}?sig=${encodeURIComponent(sig)}`;
}
