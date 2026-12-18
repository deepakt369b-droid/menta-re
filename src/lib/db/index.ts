import { drizzle as drizzleD1, type DrizzleD1Database } from "drizzle-orm/d1";
import type { SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import { getEnvVar, getRuntimeBindings } from "./runtime-env";
import * as schema from "./schema";

export type AppDatabase = SqliteRemoteDatabase<typeof schema>;

let testOverrideDb: AppDatabase | null = null;

/** Test-only hook to inject an in-memory SQLite database. */
export function setTestDb(db: AppDatabase | null): void {
  testOverrideDb = db;
}

/**
 * Dual-runtime database factory:
 * - Uses Cloudflare D1 when `env.DB` binding is present (Cloudflare Workers/Pages)
 * - Uses local SQLite via `node:sqlite` (`DATABASE_PATH` or `./data/mentamark.db`) on Homedroid / Node
 */
export async function getDb(): Promise<AppDatabase> {
  if (testOverrideDb) return testOverrideDb;

  const bindings = getRuntimeBindings();
  if (bindings?.DB) {
    const d1: DrizzleD1Database<typeof schema> = drizzleD1(
      bindings.DB as Parameters<typeof drizzleD1>[0],
      { schema },
    );
    return d1 as unknown as AppDatabase;
  }

  const dbPath = getEnvVar("DATABASE_PATH") ?? "./data/mentamark.db";
  const { getNodeSqliteDb } = await import("./node-sqlite");
  return getNodeSqliteDb(dbPath);
}

export * from "./schema";
