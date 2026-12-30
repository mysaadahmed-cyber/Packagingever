import crypto from "crypto";

const SCRYPT_KEYLEN = 64;
const SCRYPT_COST = 16384;
const SCRYPT_BLOCK_SIZE = 8;
const SCRYPT_PARALLELIZATION = 1;

/**
 * Hash a plaintext password using Node's built-in scrypt KDF.
 * Pure standard library: zero native binary build issues on shared hosting.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_COST,
    r: SCRYPT_BLOCK_SIZE,
    p: SCRYPT_PARALLELIZATION,
  });
  return `scrypt$${SCRYPT_COST}$${SCRYPT_BLOCK_SIZE}$${SCRYPT_PARALLELIZATION}$${salt}$${derived.toString("hex")}`;
}

/**
 * Verify a plaintext password against a stored scrypt hash using timing-safe comparison.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") {
    return false;
  }

  const [, costStr, blockStr, parallelStr, salt, expectedHex] = parts;
  const cost = Number(costStr);
  const blockSize = Number(blockStr);
  const parallel = Number(parallelStr);

  if (!salt || !expectedHex || !Number.isFinite(cost)) {
    return false;
  }

  try {
    const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
      N: cost,
      r: blockSize,
      p: parallel,
    });
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
