import { and, count, eq, gte } from "drizzle-orm";
import { sha256Hex } from "./crypto";
import { enquiries, type AppDatabase } from "./db";
import { getEnvVar } from "./db/runtime-env";
import { sendEnquiryNotification } from "./email/providers";
import { verifyTurnstileToken } from "./turnstile";
import type { InquiryInput } from "./validation";

export type SubmitEnquiryResponse =
  | { ok: true }
  | { ok: false; code?: "not_configured" | "rate_limited" | "turnstile_failed" | "db_error"; error: string; status: number };

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

export function extractClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return "local";
}

/**
 * Persists an enquiry to SQLite/D1 FIRST, then dispatches via the configured email
 * provider and updates `email_status`. Fails closed if rate-limit DB lookup fails.
 */
export async function persistAndDispatchEnquiry(opts: {
  db: AppDatabase;
  data: InquiryInput;
  clientIp: string;
}): Promise<SubmitEnquiryResponse> {
  const { db, data, clientIp } = opts;
  if (data.website) {
    return { ok: true };
  }

  const turnstile = await verifyTurnstileToken(data.turnstile_token, clientIp);
  if (!turnstile.ok) {
    return {
      ok: false,
      code: "turnstile_failed",
      error: turnstile.error,
      status: 400,
    };
  }

  const salt = getEnvVar("IP_HASH_SALT") ?? "mentamark-local-salt";
  const ipHash = await sha256Hex(`${salt}:${clientIp}`);
  const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();

  // Fail closed if the rate-limit query itself errors.
  try {
    const counts = await db
      .select({ n: count() })
      .from(enquiries)
      .where(and(eq(enquiries.ipHash, ipHash), gte(enquiries.createdAt, since)));
    if ((counts[0]?.n ?? 0) >= RATE_LIMIT_MAX) {
      return {
        ok: false,
        code: "rate_limited",
        error: "Too many submissions. Please try again in a few minutes.",
        status: 429,
      };
    }
  } catch (err) {
    console.error("[enquiry] Rate-limit query failed (failing closed):", err);
    return {
      ok: false,
      code: "db_error",
      error: "Online enquiries are temporarily unavailable. Please use the email or phone number below.",
      status: 503,
    };
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const source = data.source ?? "contact";

  try {
    await db.insert(enquiries).values({
      id,
      source,
      name: data.full_name,
      email: data.email,
      phone: data.phone || null,
      organisation: data.company_name || null,
      entityType: data.entity_type || null,
      jurisdiction: data.jurisdiction || null,
      service: data.service || null,
      message: data.message,
      ipHash,
      emailStatus: "pending",
      emailError: null,
      createdAt,
    });
  } catch (err) {
    console.error("[enquiry] Failed to persist enquiry:", err);
    return {
      ok: false,
      code: "db_error",
      error: "We could not save your enquiry. Please email info@mentamark.com.",
      status: 503,
    };
  }

  const dispatch = await sendEnquiryNotification({
    id,
    source,
    name: data.full_name,
    email: data.email,
    phone: data.phone || null,
    organisation: data.company_name || null,
    entityType: data.entity_type || null,
    jurisdiction: data.jurisdiction || null,
    service: data.service || null,
    message: data.message,
  });

  try {
    await db
      .update(enquiries)
      .set({
        emailStatus: dispatch.status,
        emailError: dispatch.error,
      })
      .where(eq(enquiries.id, id));
  } catch (err) {
    console.error("[enquiry] Failed to update email delivery status:", err);
  }

  return { ok: true };
}
