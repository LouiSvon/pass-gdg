import { describe, it, expect } from "vitest";
import { signPass, verifyPass } from "../lib/hmac";

const SECRET = "test-secret-do-not-use-in-prod-32bytes";

describe("HMAC pass signature", () => {
  it("signs and verifies a valid pass", () => {
    const sig = signPass("abc-123", "2026-12-31", SECRET);
    expect(verifyPass("abc-123", "2026-12-31", sig, SECRET)).toBe(true);
  });

  it("rejects a tampered signature", () => {
    const sig = signPass("abc-123", "2026-12-31", SECRET);
    const tampered = sig.slice(0, -1) + "X";
    expect(verifyPass("abc-123", "2026-12-31", tampered, SECRET)).toBe(false);
  });

  it("rejects a signature for a different member", () => {
    const sig = signPass("abc-123", "2026-12-31", SECRET);
    expect(verifyPass("xyz-999", "2026-12-31", sig, SECRET)).toBe(false);
  });

  it("rejects a signature for a different validity date", () => {
    const sig = signPass("abc-123", "2026-12-31", SECRET);
    expect(verifyPass("abc-123", "2027-12-31", sig, SECRET)).toBe(false);
  });

  it("rejects an empty signature", () => {
    expect(verifyPass("abc-123", "2026-12-31", "", SECRET)).toBe(false);
  });

  it("produces the same signature for identical inputs (deterministic)", () => {
    const a = signPass("id", "2026-12-31", SECRET);
    const b = signPass("id", "2026-12-31", SECRET);
    expect(a).toBe(b);
  });

  it("produces different signatures with different secrets", () => {
    const a = signPass("id", "2026-12-31", "secret-A");
    const b = signPass("id", "2026-12-31", "secret-B");
    expect(a).not.toBe(b);
  });

  it("rejects a valid signature made with another secret", () => {
    const sig = signPass("id", "2026-12-31", "secret-A");
    expect(verifyPass("id", "2026-12-31", sig, "secret-B")).toBe(false);
  });
});
