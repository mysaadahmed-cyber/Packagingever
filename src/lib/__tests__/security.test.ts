import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { validateUploadBuffer } from "@/lib/security/upload";

describe("Password hashing (scrypt)", () => {
  it("hashes and verifies a valid password and rejects wrong passwords", () => {
    const hash = hashPassword("SuperSecure!2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("SuperSecure!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPassword!2026", hash)).toBe(false);
    expect(verifyPassword("SuperSecure!2026", "corrupted-hash")).toBe(false);
  });
});

describe("Session token HMAC signing", () => {
  it("signs and verifies session payloads and rejects tampered or expired tokens", () => {
    const token = signSessionToken({
      userId: 1,
      email: "admin@packagingever.com",
      name: "Owner",
      role: "SUPER_ADMIN",
    });

    const verified = verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe("admin@packagingever.com");

    // Tamper signature
    const tampered = `${token.slice(0, -4)}AAAA`;
    expect(verifySessionToken(tampered)).toBeNull();

    // Expired token
    const expired = signSessionToken(
      { userId: 1, email: "a@b.com", name: "A", role: "SUPER_ADMIN" },
      -10
    );
    expect(verifySessionToken(expired)).toBeNull();
  });
});

describe("Upload magic-byte & extension security", () => {
  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  const validPdf = Buffer.from("%PDF-1.7\n%artwork content", "ascii");
  const phpPayload = Buffer.from("<?php system($_GET['cmd']); ?>", "utf8");
  const safeSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>', "utf8");
  const xssSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', "utf8");

  it("accepts genuine PNG for public product images and PDF/SVG for private artwork", () => {
    expect(validateUploadBuffer("box.png", validPng, "PUBLIC_IMAGE").ok).toBe(true);
    expect(validateUploadBuffer("dieline.pdf", validPdf, "PRIVATE_ARTWORK").ok).toBe(true);
    expect(validateUploadBuffer("logo.svg", safeSvg, "PRIVATE_ARTWORK").ok).toBe(true);
  });

  it("rejects PHP shells, spoofed extensions, XSS SVGs, and PDFs in public image slots", () => {
    expect(validateUploadBuffer("shell.php", phpPayload, "PRIVATE_ARTWORK").ok).toBe(false);
    expect(validateUploadBuffer("spoofed.png", phpPayload, "PUBLIC_IMAGE").ok).toBe(false);
    expect(validateUploadBuffer("bad.svg", xssSvg, "PRIVATE_ARTWORK").ok).toBe(false);
    expect(validateUploadBuffer("doc.pdf", validPdf, "PUBLIC_IMAGE").ok).toBe(false);
  });
});

describe("Rate limiter", () => {
  it("allows up to maxRequests then blocks until window resets", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const third = checkRateLimit(key, 2, 60_000);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });
});
