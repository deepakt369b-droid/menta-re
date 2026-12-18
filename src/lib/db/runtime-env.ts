import { AsyncLocalStorage } from "node:async_hooks";

export interface D1DatabaseLike {
  prepare(query: string): unknown;
  batch(statements: unknown[]): Promise<unknown[]>;
  exec(query: string): Promise<unknown>;
  dump(): Promise<ArrayBuffer>;
}

export interface R2BucketLike {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array | ReadableStream | string,
    options?: { httpMetadata?: { contentType?: string } },
  ): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
  head?(key: string): Promise<unknown | null>;
}

export type RuntimeBindings = {
  DB?: D1DatabaseLike;
  MEDIA_BUCKET?: R2BucketLike;
  [key: string]: unknown;
};

const envStorage = new AsyncLocalStorage<RuntimeBindings>();

/** Runs a request handler with Cloudflare Worker bindings bound to async context. */
export function runWithRuntimeEnv<T>(env: RuntimeBindings | undefined, fn: () => T): T {
  if (!env) return fn();
  return envStorage.run(env, fn);
}

/** Reads the active Cloudflare Worker env bindings if present. */
export function getRuntimeBindings(): RuntimeBindings | undefined {
  const fromAls = envStorage.getStore();
  if (fromAls) return fromAls;
  const g = globalThis as { __env__?: RuntimeBindings };
  return g.__env__;
}

/** Reads a string env var across Cloudflare Worker bindings and Node process.env. */
export function getEnvVar(name: string): string | undefined {
  const bindings = getRuntimeBindings();
  const bound = bindings?.[name];
  if (typeof bound === "string" && bound.length > 0) return bound;
  if (typeof process !== "undefined" && process.env) {
    const val = process.env[name];
    if (typeof val === "string" && val.length > 0) return val;
  }
  return undefined;
}
