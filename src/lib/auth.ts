import { and, eq, gt, lt } from "drizzle-orm";
import { adminSessions, adminUsers, type AppDatabase } from "./db";
import { getEnvVar } from "./db/runtime-env";
import { sha256Hex, timingSafeEqual } from "./crypto";

export const SESSION_COOKIE_NAME = "mentamark_session";
const PBKDF2_ITERATIONS = 100_000;
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type AdminRole = "super_admin" | "editor";

export type SessionUser = {
  id: string;
  email: string;
  role: AdminRole;
};

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/** Hashes a password using Web Crypto PBKDF2-SHA256 with a 16-byte random salt. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256,
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

/** Verifies a password against a stored PBKDF2-SHA256 hash in constant time. */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10_000) return false;
  const saltHex = parts[2]!;
  const expectedHex = parts[3]!;
  if (saltHex.length !== 32 || expectedHex.length !== 64) return false;

  const salt = fromHex(saltHex);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    key,
    256,
  );
  const actualHex = toHex(new Uint8Array(bits));
  return timingSafeEqual(actualHex, expectedHex);
}

export function parseSessionCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const name = trimmed.slice(0, eqIdx).trim();
    if (name === SESSION_COOKIE_NAME) {
      return decodeURIComponent(trimmed.slice(eqIdx + 1).trim());
    }
  }
  return null;
}

export function shouldUseSecureCookie(requestUrl: string): boolean {
  try {
    const url = new URL(requestUrl);
    if (url.protocol === "https:") return true;
    const allowLocal =
      getEnvVar("NODE_ENV") === "development" ||
      getEnvVar("ALLOW_INSECURE_LOCAL_COOKIE") === "true";
    return !allowLocal;
  } catch {
    return true;
  }
}

export function buildSessionCookieHeader(token: string, requestUrl: string): string {
  const secure = shouldUseSecureCookie(requestUrl) ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

export function buildClearSessionCookieHeader(requestUrl: string): string {
  const secure = shouldUseSecureCookie(requestUrl) ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

/** Creates a persistent admin session and returns the raw cookie token. */
export async function createAdminSession(db: AppDatabase, userId: string): Promise<string> {
  const rawBytes = crypto.getRandomValues(new Uint8Array(32));
  const rawToken = toHex(rawBytes);
  const tokenHash = await sha256Hex(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();

  // Prune expired sessions for hygiene
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, now.toISOString()));

  await db.insert(adminSessions).values({
    id: crypto.randomUUID(),
    userId,
    tokenHash,
    expiresAt,
    createdAt: now.toISOString(),
  });

  return rawToken;
}

/** Resolves the authenticated admin user from an incoming HTTP Request's cookie. */
export async function getSessionUser(
  db: AppDatabase,
  request: Request,
): Promise<SessionUser | null> {
  const token = parseSessionCookie(request.headers.get("cookie"));
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const nowIso = new Date().toISOString();

  const rows = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      role: adminUsers.role,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
    .where(and(eq(adminSessions.tokenHash, tokenHash), gt(adminSessions.expiresAt, nowIso)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  const role: AdminRole = row.role === "super_admin" ? "super_admin" : "editor";
  return { id: row.id, email: row.email, role };
}

/** Revokes the session matching the request cookie if present. */
export async function revokeSession(db: AppDatabase, request: Request): Promise<void> {
  const token = parseSessionCookie(request.headers.get("cookie"));
  if (!token) return;
  const tokenHash = await sha256Hex(token);
  await db.delete(adminSessions).where(eq(adminSessions.tokenHash, tokenHash));
}
