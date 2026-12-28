const SALT = process.env.NEXT_PUBLIC_HASH_ID_SALT ?? "";
const SECRET_XOR = Number(process.env.NEXT_PUBLIC_HASH_ID_SECRET);

/**
 * Encodes a positive numeric ID into an opaque URL-safe hash string.
 */
export function encodeId(id: number): string {
  const obfuscated = (id ^ SECRET_XOR) >>> 0;
  const payload = `${SALT}:${obfuscated.toString(36)}`;
  if (typeof window !== "undefined" && typeof window.btoa === "function") {
    return window
      .btoa(payload)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }
  return Buffer.from(payload, "utf8").toString("base64url");
}

/**
 * Decodes an opaque URL-safe hash string back into a positive numeric ID.
 * Returns null if the hash is invalid.
 */
export function decodeId(hash: string): number | null {
  if (!hash) return null;

  // Fallback for direct numeric IDs if ever passed
  if (/^\d+$/.test(hash)) {
    const num = Number(hash);
    return Number.isInteger(num) && num > 0 ? num : null;
  }

  try {
    let decoded: string;
    if (typeof window !== "undefined" && typeof window.atob === "function") {
      const base64 = hash.replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
      decoded = window.atob(padded);
    } else {
      decoded = Buffer.from(hash, "base64url").toString("utf8");
    }

    const prefix = `${SALT}:`;
    if (!decoded.startsWith(prefix)) return null;
    const obfuscated = parseInt(decoded.slice(prefix.length), 36);
    if (Number.isNaN(obfuscated)) return null;

    const id = (obfuscated ^ SECRET_XOR) >>> 0;
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}
