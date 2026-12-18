import { drizzle, type SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import type { SQLInputValue } from "node:sqlite";
import * as schema from "./schema";

export interface SyncStatementLike {
  setReturnArrays(enabled: boolean): void;
  all(...params: SQLInputValue[]): unknown[];
  get(...params: SQLInputValue[]): unknown;
  run(...params: SQLInputValue[]): unknown;
}

export interface SyncDatabaseLike {
  exec(sql: string): void;
  prepare(sql: string): SyncStatementLike;
}

function normalizeParams(params: unknown[]): SQLInputValue[] {
  return params.map((value) => {
    if (value === undefined) return null;
    if (typeof value === "boolean") return value ? 1 : 0;
    if (value instanceof Date) return value.toISOString();
    return value as SQLInputValue;
  });
}

/**
 * Wraps a synchronous `node:sqlite` DatabaseSync instance in Drizzle's
 * async `sqlite-proxy` driver so Cloudflare D1 and Node SQLite share one query API.
 */
export function createSqliteProxyDb(
  sqlite: SyncDatabaseLike,
): SqliteRemoteDatabase<typeof schema> {
  return drizzle(
    async (sql, params, method) => {
      const stmt = sqlite.prepare(sql);
      const bound = normalizeParams(params);
      if (method === "run") {
        stmt.run(...bound);
        return { rows: [] };
      }
      stmt.setReturnArrays(true);
      if (method === "get") {
        const row = stmt.get(...bound) as unknown[] | undefined;
        return { rows: (row ?? undefined) as unknown as unknown[] };
      }
      const rows = stmt.all(...bound) as unknown[][];
      return { rows };
    },
    { schema },
  );
}
