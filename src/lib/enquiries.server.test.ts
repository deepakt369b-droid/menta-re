// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import {
  SECRET_MASK,
  decryptJson,
  encryptJson,
  maskProviderConfig,
  mergeProviderConfig,
} from "./crypto";
import { enquiries, setTestDb, siteSettings, type AppDatabase } from "./db";
import { INITIAL_SQLITE_STATEMENTS } from "./db/migrate-sql";
import { createSqliteProxyDb } from "./db/sqlite-proxy-adapter";
import { persistAndDispatchEnquiry } from "./enquiries.server";

function makeInMemoryDb(): AppDatabase {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const stmt of INITIAL_SQLITE_STATEMENTS) {
    sqlite.exec(stmt);
  }
  return createSqliteProxyDb(sqlite);
}

describe("AES-GCM provider secret encryption and masking", () => {
  const prevKey = process.env["SETTINGS_ENCRYPTION_KEY"];
  beforeEach(() => {
    process.env["SETTINGS_ENCRYPTION_KEY"] = "test-encryption-key-32-chars-min";
  });
  afterEach(() => {
    if (prevKey === undefined) delete process.env["SETTINGS_ENCRYPTION_KEY"];
    else process.env["SETTINGS_ENCRYPTION_KEY"] = prevKey;
  });

  it("encrypts, decrypts, masks, and preserves masked secrets on partial save", async () => {
    const raw = { apiKey: "re_secret_123", fromEmail: "hello@mentamark.com" };
    const encrypted = await encryptJson(raw);
    expect(encrypted.startsWith("v1.")).toBe(true);
    expect(encrypted).not.toContain("re_secret_123");

    const decrypted = await decryptJson(encrypted);
    expect(decrypted).toEqual(raw);

    const masked = maskProviderConfig(decrypted);
    expect(masked).toEqual({ apiKey: SECRET_MASK, fromEmail: "hello@mentamark.com" });

    const merged = mergeProviderConfig(decrypted, {
      apiKey: SECRET_MASK,
      fromEmail: "advisory@mentamark.com",
    });
    expect(merged).toEqual({ apiKey: "re_secret_123", fromEmail: "advisory@mentamark.com" });
  });
});

describe("SQLite enquiry persistence, rate limiting & pluggable email providers", () => {
  let db: AppDatabase;
  const prevKey = process.env["SETTINGS_ENCRYPTION_KEY"];

  beforeEach(() => {
    process.env["SETTINGS_ENCRYPTION_KEY"] = "test-encryption-key-32-chars-min";
    db = makeInMemoryDb();
    setTestDb(db);
  });

  afterEach(() => {
    setTestDb(null);
    vi.restoreAllMocks();
    if (prevKey === undefined) delete process.env["SETTINGS_ENCRYPTION_KEY"];
    else process.env["SETTINGS_ENCRYPTION_KEY"] = prevKey;
  });

  const sampleInput = {
    source: "contact" as const,
    full_name: "Alya Mansouri",
    company_name: "DIFC Exchange",
    email: "alya@difc.ae",
    phone: "+971501234567",
    entity_type: "Financial Institution" as const,
    jurisdiction: "DIFC" as const,
    service: "Internal Audit",
    message: "We require an independent AML/CFT audit before Q3.",
    website: "",
    turnstile_token: "",
  };

  it("persists enquiry and marks unconfigured when email provider is disabled", async () => {
    const res = await persistAndDispatchEnquiry({ db, data: sampleInput, clientIp: "198.51.100.1" });
    expect(res).toEqual({ ok: true });

    const rows = await db.select().from(enquiries);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.emailStatus).toBe("unconfigured");
    expect(rows[0]?.name).toBe("Alya Mansouri");
  });

  it.each([
    ["resend", { apiKey: "re_123", fromEmail: "noreply@mentamark.com" }, "https://api.resend.com/emails"],
    ["brevo", { apiKey: "xkeysib-123", fromEmail: "noreply@mentamark.com" }, "https://api.brevo.com/v3/smtp/email"],
    ["zeptomail", { sendMailToken: "zoho-123", region: "eu", fromEmail: "noreply@mentamark.com" }, "https://api.zeptomail.eu/v1.1/email"],
    ["postmark", { serverToken: "pm-123", fromEmail: "noreply@mentamark.com" }, "https://api.postmarkapp.com/email"],
    ["mailgun", { apiKey: "mg-123", domain: "mg.mentamark.com", region: "eu", fromEmail: "noreply@mentamark.com" }, "https://api.eu.mailgun.net/v3/mg.mentamark.com/messages"],
    ["webhook", { webhookUrl: "https://hooks.mentamark.com/enquiry", bearerSecret: "tok-123" }, "https://hooks.mentamark.com/enquiry"],
  ] as const)(
    "dispatches via %s provider and marks email_status as sent",
    async (provider, cfg, expectedUrl) => {
      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));

      await db
        .update(siteSettings)
        .set({
          emailProvider: provider,
          emailConfigEncrypted: await encryptJson(cfg),
        })
        .where(eq(siteSettings.id, 1));

      const res = await persistAndDispatchEnquiry({
        db,
        data: sampleInput,
        clientIp: "198.51.100.2",
      });
      expect(res).toEqual({ ok: true });
      expect(fetchSpy).toHaveBeenCalledWith(expectedUrl, expect.objectContaining({ method: "POST" }));

      const rows = await db.select().from(enquiries);
      expect(rows[0]?.emailStatus).toBe("sent");
    },
  );

  it("enforces per-IP rate limit (max 5 per 10 minutes) and fails closed on DB error", async () => {
    for (let i = 0; i < 5; i++) {
      const r = await persistAndDispatchEnquiry({ db, data: sampleInput, clientIp: "203.0.113.9" });
      expect(r.ok).toBe(true);
    }
    const sixth = await persistAndDispatchEnquiry({ db, data: sampleInput, clientIp: "203.0.113.9" });
    expect(sixth).toMatchObject({ ok: false, code: "rate_limited", status: 429 });

    const brokenDb = {
      select: () => {
        throw new Error("DB connection failed");
      },
    } as unknown as AppDatabase;
    const failClosed = await persistAndDispatchEnquiry({
      db: brokenDb,
      data: sampleInput,
      clientIp: "203.0.113.10",
    });
    expect(failClosed).toMatchObject({ ok: false, code: "db_error", status: 503 });
  });
});
