#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  }),
);

const email = (args.email || process.env.ADMIN_SEED_EMAIL || "").trim().toLowerCase();
const password = args.password || process.env.ADMIN_SEED_PASSWORD || "";
const dbPath = process.env.DATABASE_PATH || "./data/mentamark.db";

if (!email || !email.includes("@")) {
  console.error("Usage: ADMIN_SEED_EMAIL=... ADMIN_SEED_PASSWORD=... npm run admin:seed");
  process.exit(1);
}
if (password.length < 12) {
  console.error("Password must be at least 12 characters.");
  process.exit(1);
}

async function hashPassword(pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pw),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    key,
    256,
  );
  const toHex = (buf) => Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
  return `pbkdf2_sha256$100000$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

if (dbPath !== ":memory:") {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

const db = new DatabaseSync(dbPath);
const tableExists = db
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='admin_users'")
  .get();
if (!tableExists) {
  console.error("admin_users table missing. Run `npm run db:migrate` first.");
  process.exit(1);
}

const passwordHash = await hashPassword(password);
const now = new Date().toISOString();
const existing = db.prepare("SELECT id FROM admin_users WHERE email = ?").get(email);

if (existing) {
  db.prepare("UPDATE admin_users SET password_hash = ?, role = 'super_admin' WHERE email = ?").run(
    passwordHash,
    email,
  );
  console.log(`[admin:seed] Updated super_admin password for ${email}`);
} else {
  db.prepare(
    "INSERT INTO admin_users (id, email, password_hash, role, created_at) VALUES (?, ?, ?, 'super_admin', ?)",
  ).run(crypto.randomUUID(), email, passwordHash, now);
  console.log(`[admin:seed] Created super_admin ${email}`);
}
