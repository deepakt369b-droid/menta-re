#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath = process.env.DATABASE_PATH || "./data/mentamark.db";
const migrationsDir = path.resolve("drizzle/migrations_sqlite");

if (dbPath !== ":memory:") {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");
db.exec(`
  CREATE TABLE IF NOT EXISTS _mentamark_migrations (
    name TEXT PRIMARY KEY NOT NULL,
    applied_at TEXT NOT NULL
  );
`);

const files = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

const applied = new Set(
  db
    .prepare("SELECT name FROM _mentamark_migrations")
    .all()
    .map((r) => String(r.name)),
);

for (const file of files) {
  if (applied.has(file)) continue;
  const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
  db.exec("BEGIN;");
  try {
    db.exec(sql);
    db.prepare("INSERT INTO _mentamark_migrations (name, applied_at) VALUES (?, ?)").run(
      file,
      new Date().toISOString(),
    );
    db.exec("COMMIT;");
    console.log(`[db:migrate] Applied ${file}`);
  } catch (err) {
    db.exec("ROLLBACK;");
    console.error(`[db:migrate] Failed on ${file}:`, err);
    process.exit(1);
  }
}

console.log(`[db:migrate] Database ready at ${dbPath}`);
