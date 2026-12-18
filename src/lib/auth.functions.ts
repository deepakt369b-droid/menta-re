import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader, setResponseStatus } from "@tanstack/react-start/server";
import { count, eq } from "drizzle-orm";
import { z } from "zod";
import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  createAdminSession,
  getSessionUser,
  hashPassword,
  revokeSession,
  verifyPassword,
} from "./auth";
import { timingSafeEqual } from "./crypto";
import { adminUsers, getDb } from "./db";
import { getEnvVar } from "./db/runtime-env";

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(200),
});

const bootstrapSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(12, "Password must be at least 12 characters").max(200),
});

export const getCurrentAdmin = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const req = getRequest();
    const db = await getDb();
    const user = await getSessionUser(db, req);
    return { user };
  } catch (err) {
    console.error("[auth] Failed to inspect current session:", err);
    return { user: null };
  }
});

export const loginAdmin = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => loginSchema.parse(d))
  .handler(async ({ data }) => {
    try {
      const req = getRequest();
      const db = await getDb();
      const normalizedEmail = data.email.toLowerCase();
      const rows = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, normalizedEmail))
        .limit(1);
      const user = rows[0];
      if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
        setResponseStatus(401);
        return { ok: false as const, error: "Invalid email or password." };
      }

      const token = await createAdminSession(db, user.id);
      setResponseHeader("Set-Cookie", buildSessionCookieHeader(token, req.url));
      return {
        ok: true as const,
        user: {
          id: user.id,
          email: user.email,
          role: user.role === "super_admin" ? ("super_admin" as const) : ("editor" as const),
        },
      };
    } catch (err) {
      console.error("[auth] Login error:", err);
      setResponseStatus(500);
      return { ok: false as const, error: "Sign in failed. Please try again." };
    }
  });

export const logoutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const req = getRequest();
  try {
    const db = await getDb();
    await revokeSession(db, req);
  } catch (err) {
    console.error("[auth] Logout cleanup error:", err);
  }
  setResponseHeader("Set-Cookie", buildClearSessionCookieHeader(req.url));
  return { ok: true as const };
});

/**
 * One-time bootstrap strictly guarded by:
 * 1. Zero existing rows in `admin_users`
 * 2. Explicit `x-admin-bootstrap-token` header matching `ADMIN_BOOTSTRAP_TOKEN`
 */
export const bootstrapAdmin = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => bootstrapSchema.parse(d))
  .handler(async ({ data }) => {
    const req = getRequest();
    const expectedToken = getEnvVar("ADMIN_BOOTSTRAP_TOKEN");
    const providedToken = req.headers.get("x-admin-bootstrap-token") ?? "";
    if (!expectedToken || !timingSafeEqual(providedToken, expectedToken)) {
      setResponseStatus(403);
      return { ok: false as const, error: "Bootstrap is disabled." };
    }

    try {
      const db = await getDb();
      const total = await db.select({ n: count() }).from(adminUsers);
      if ((total[0]?.n ?? 0) > 0) {
        setResponseStatus(403);
        return { ok: false as const, error: "An administrator already exists." };
      }

      const passwordHash = await hashPassword(data.password);
      const id = crypto.randomUUID();
      await db.insert(adminUsers).values({
        id,
        email: data.email.toLowerCase(),
        passwordHash,
        role: "super_admin",
        createdAt: new Date().toISOString(),
      });
      return { ok: true as const, id };
    } catch (err) {
      console.error("[auth] Bootstrap error:", err);
      setResponseStatus(500);
      return { ok: false as const, error: "Bootstrap failed." };
    }
  });
