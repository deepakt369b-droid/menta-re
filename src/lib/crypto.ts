import { getEnvVar } from "./db/runtime-env";

export const SECRET_MASK = "••••••••";

export const SECRET_CONFIG_FIELDS = new Set([
  "apiKey",
  "apiSecret",
  "privateKey",
  "secretAccessKey",
  "sendMailToken",
  "serverToken",
  "bearerSecret",
]);

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): Uint8Array {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function importAesKey(secretOverride?: string): Promise<CryptoKey> {
  const rawSecret = secretOverride ?? getEnvVar("SETTINGS_ENCRYPTION_KEY");
  if (!rawSecret) {
    throw new Error("Server encryption key (SETTINGS_ENCRYPTION_KEY) is not configured.");
  }
  const hashed = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawSecret));
  return crypto.subtle.importKey("raw", hashed, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

/** Encrypts a JSON-serializable object using Web Crypto AES-256-GCM. */
export async function encryptJson(
  payload: Record<string, string>,
  secretOverride?: string,
): Promise<string> {
  const key = await importAesKey(secretOverride);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
  return `v1.${toBase64Url(iv)}.${toBase64Url(new Uint8Array(ciphertext))}`;
}

/** Decrypts a payload previously encrypted by `encryptJson`. */
export async function decryptJson(
  token: string | null | undefined,
  secretOverride?: string,
): Promise<Record<string, string>> {
  if (!token) return {};
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted configuration format.");
  }
  const key = await importAesKey(secretOverride);
  const iv = fromBase64Url(parts[1]!);
  const data = fromBase64Url(parts[2]!);
  const plainBuf = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    data as BufferSource,
  );
  const parsed = JSON.parse(new TextDecoder().decode(plainBuf)) as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(parsed)) {
    if (typeof v === "string") out[k] = v;
  }
  return out;
}

/** Replaces secret fields with a fixed mask before returning config to the browser. */
export function maskProviderConfig(config: Record<string, string>): Record<string, string> {
  const masked: Record<string, string> = {};
  for (const [k, v] of Object.entries(config)) {
    if (SECRET_CONFIG_FIELDS.has(k)) {
      masked[k] = v ? SECRET_MASK : "";
    } else {
      masked[k] = v;
    }
  }
  return masked;
}

/** Preserves existing secret values when the admin leaves masked fields untouched. */
export function mergeProviderConfig(
  existing: Record<string, string>,
  incoming: Record<string, string>,
): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const [k, raw] of Object.entries(incoming)) {
    const val = raw.trim();
    if (SECRET_CONFIG_FIELDS.has(k)) {
      if (val === SECRET_MASK) {
        if (existing[k]) merged[k] = existing[k]!;
      } else if (val.length > 0) {
        merged[k] = val;
      }
    } else if (val.length > 0) {
      merged[k] = val;
    }
  }
  return merged;
}
