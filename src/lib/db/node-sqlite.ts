import type { SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import { INITIAL_SQLITE_STATEMENTS } from "./migrate-sql";
import { createSqliteProxyDb, type SyncDatabaseLike } from "./sqlite-proxy-adapter";
import * as schema from "./schema";

const dbByPath = new Map<string, SqliteRemoteDatabase<typeof schema>>();

export async function getNodeSqliteDb(
  dbPath: string,
): Promise<SqliteRemoteDatabase<typeof schema>> {
  const existing = dbByPath.get(dbPath);
  if (existing) return existing;

  const isWorkers =
    typeof globalThis !== "undefined" &&
    "WebSocketPair" in globalThis &&
    typeof process === "undefined";
  if (isWorkers) {
    throw new Error("D1 database binding (DB) is not configured in Cloudflare Worker environment.");
  }

  const sqliteSpec = "node:" + "sqlite";
  const fsSpec = "node:" + "fs";
  const pathSpec = "node:" + "path";

  const [{ DatabaseSync }, fs, path] = await Promise.all([
    import(/* @vite-ignore */ sqliteSpec) as Promise<{
      DatabaseSync: new (location: string) => SyncDatabaseLike;
    }>,
    import(/* @vite-ignore */ fsSpec) as Promise<typeof import("node:fs")>,
    import(/* @vite-ignore */ pathSpec) as Promise<typeof import("node:path")>,
  ]);

  if (dbPath !== ":memory:") {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const statement of INITIAL_SQLITE_STATEMENTS) {
    sqlite.exec(statement);
  }

  const wrapped = createSqliteProxyDb(sqlite);
  if (dbPath !== ":memory:") {
    dbByPath.set(dbPath, wrapped);
  }
  return wrapped;
}

export function clearNodeSqliteCache(): void {
  dbByPath.clear();
}
