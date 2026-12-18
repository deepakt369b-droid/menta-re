// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  buildSessionCookieHeader,
  createAdminSession,
  getSessionUser,
  hashPassword,
  revokeSession,
  verifyPassword,
} from "./auth";
import { adminUsers, setTestDb, type AppDatabase } from "./db";
import { INITIAL_SQLITE_STATEMENTS } from "./db/migrate-sql";
import { createSqliteProxyDb } from "./db/sqlite-proxy-adapter";

function makeInMemoryDb(): AppDatabase {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const stmt of INITIAL_SQLITE_STATEMENTS) {
    sqlite.exec(stmt);
  }
  return createSqliteProxyDb(sqlite);
}

describe("Worker-native admin authentication", () => {
  let db: AppDatabase;

  beforeEach(() => {
    db = makeInMemoryDb();
    setTestDb(db);
  });

  afterEach(() => {
    setTestDb(null);
  });

  it("hashes and verifies passwords with PBKDF2-SHA256", async () => {
    const hash = await hashPassword("correct-horse-battery-staple");
    expect(hash.startsWith("pbkdf2_sha256$100000$")).toBe(true);
    expect(await verifyPassword("correct-horse-battery-staple", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("creates, authenticates, and revokes HttpOnly cookie sessions while rejecting unauthenticated requests", async () => {
    const userId = crypto.randomUUID();
    await db.insert(adminUsers).values({
      id: userId,
      email: "admin@mentamark.com",
      passwordHash: await hashPassword("SuperSecret1234!"),
      role: "super_admin",
      createdAt: new Date().toISOString(),
    });

    const token = await createAdminSession(db, userId);
    const cookieHeader = buildSessionCookieHeader(token, "https://mentamark.com/auth");
    expect(cookieHeader).toContain("HttpOnly");
    expect(cookieHeader).toContain("SameSite=Lax");
    expect(cookieHeader).toContain("Secure");

    const cookiePair = cookieHeader.split(";")[0]!;
    const authedReq = new Request("https://mentamark.com/admin", {
      headers: { cookie: cookiePair },
    });
    const sessionUser = await getSessionUser(db, authedReq);
    expect(sessionUser).toEqual({
      id: userId,
      email: "admin@mentamark.com",
      role: "super_admin",
    });

    // Unauthenticated or tampered requests must return null
    expect(await getSessionUser(db, new Request("https://mentamark.com/admin"))).toBeNull();
    expect(
      await getSessionUser(
        db,
        new Request("https://mentamark.com/admin", {
          headers: { cookie: "mentamark_session=tampered" },
        }),
      ),
    ).toBeNull();

    await revokeSession(db, authedReq);
    expect(await getSessionUser(db, authedReq)).toBeNull();
  });

  it("has zero public sign-up UI or Supabase client in /auth", () => {
    const authSource = fs.readFileSync(path.resolve("src/routes/auth.tsx"), "utf8");
    expect(authSource).not.toMatch(/Create account|signUp|Need an account|supabase/i);
  });
});
