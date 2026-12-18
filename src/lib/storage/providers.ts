import { eq } from "drizzle-orm";
import { decryptJson } from "../crypto";
import { getDb, siteSettings } from "../db";
import { getEnvVar, getRuntimeBindings } from "../db/runtime-env";
import { signAwsV4Headers } from "./sigv4";
import type { ValidatedImage } from "./validate";

export const STORAGE_PROVIDERS = [
  "cloudinary",
  "r2",
  "imagekit",
  "s3",
  "local",
] as const;

export type StorageProviderId = (typeof STORAGE_PROVIDERS)[number];
export type UploadFolder = "team" | "gallery" | "posts";

export type UploadResult = {
  key: string;
  url: string;
  provider: StorageProviderId;
};

function sanitizeFolder(folder: string): UploadFolder {
  if (folder === "team" || folder === "gallery" || folder === "posts") return folder;
  return "gallery";
}

function joinUrl(base: string, key: string): string {
  return `${base.replace(/\/+$/, "")}/${key.replace(/^\/+/, "")}`;
}

async function sha1Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary);
}

/* ------------------------------------------------------------------ */
/*  Provider 1: Cloudinary (Web Crypto SHA-1 signed HTTP API)         */
/* ------------------------------------------------------------------ */

async function cloudinaryUpload(
  img: ValidatedImage,
  folder: UploadFolder,
  cfg: Record<string, string>,
): Promise<UploadResult> {
  const cloudName = cfg["cloudName"]?.trim();
  const apiKey = cfg["apiKey"]?.trim();
  const apiSecret = cfg["apiSecret"]?.trim();
  const rootFolder = (cfg["folder"]?.trim() || "mentamark").replace(/^\/+|\/+$/g, "");
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary requires Cloud Name, API Key, and API Secret.");
  }

  const targetFolder = `${rootFolder}/${folder}`;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const publicId = crypto.randomUUID();
  const toSign = `folder=${targetFolder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = await sha1Hex(toSign);

  const form = new FormData();
  form.append(
    "file",
    new Blob([img.bytes as BlobPart], { type: img.mime }),
    `${publicId}.${img.ext}`,
  );
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", targetFolder);
  form.append("public_id", publicId);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Cloudinary upload failed (${res.status}).`);
  }
  const json = (await res.json()) as { public_id?: string; secure_url?: string };
  if (!json.public_id || !json.secure_url) {
    throw new Error("Cloudinary returned an unexpected response.");
  }
  return { key: `cloudinary:${json.public_id}`, url: json.secure_url, provider: "cloudinary" };
}

async function cloudinaryDelete(key: string, cfg: Record<string, string>): Promise<void> {
  const cloudName = cfg["cloudName"]?.trim();
  const apiKey = cfg["apiKey"]?.trim();
  const apiSecret = cfg["apiSecret"]?.trim();
  if (!cloudName || !apiKey || !apiSecret) return;
  const publicId = key.replace(/^cloudinary:/, "");
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = await sha1Hex(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`);
  const form = new FormData();
  form.append("public_id", publicId);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("signature", signature);
  await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`, {
    method: "POST",
    body: form,
  });
}

/* ------------------------------------------------------------------ */
/*  Provider 2: Cloudflare R2 (native R2Bucket binding OR SigV4 S3)   */
/* ------------------------------------------------------------------ */

async function r2Upload(
  img: ValidatedImage,
  folder: UploadFolder,
  cfg: Record<string, string>,
): Promise<UploadResult> {
  const objectKey = `${folder}/${crypto.randomUUID()}.${img.ext}`;
  const publicBaseUrl = cfg["publicBaseUrl"]?.trim();
  if (!publicBaseUrl) {
    throw new Error("Cloudflare R2 requires a Public Base URL.");
  }

  const bindings = getRuntimeBindings();
  if (bindings?.MEDIA_BUCKET && !cfg["accessKeyId"]) {
    await bindings.MEDIA_BUCKET.put(objectKey, img.bytes, {
      httpMetadata: { contentType: img.mime },
    });
    return {
      key: `r2:${objectKey}`,
      url: joinUrl(publicBaseUrl, objectKey),
      provider: "r2",
    };
  }

  const accountId = cfg["accountId"]?.trim();
  const bucketName = cfg["bucketName"]?.trim();
  const accessKeyId = cfg["accessKeyId"]?.trim();
  const secretAccessKey = cfg["secretAccessKey"]?.trim();
  if (!accountId || !bucketName || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "Cloudflare R2 requires either a Worker MEDIA_BUCKET binding or Account ID, Bucket Name, Access Key ID, and Secret Access Key.",
    );
  }

  const endpoint = `https://${encodeURIComponent(accountId)}.r2.cloudflarestorage.com/${encodeURIComponent(bucketName)}/${objectKey}`;
  const headers = await signAwsV4Headers({
    method: "PUT",
    url: endpoint,
    region: "auto",
    accessKeyId,
    secretAccessKey,
    body: img.bytes,
    contentType: img.mime,
  });
  const res = await fetch(endpoint, { method: "PUT", headers, body: img.bytes as BodyInit });
  if (!res.ok) throw new Error(`Cloudflare R2 upload failed (${res.status}).`);
  return { key: `r2:${objectKey}`, url: joinUrl(publicBaseUrl, objectKey), provider: "r2" };
}

async function r2Delete(key: string, cfg: Record<string, string>): Promise<void> {
  const objectKey = key.replace(/^r2:/, "");
  const bindings = getRuntimeBindings();
  if (bindings?.MEDIA_BUCKET && !cfg["accessKeyId"]) {
    await bindings.MEDIA_BUCKET.delete(objectKey);
    return;
  }
  const accountId = cfg["accountId"]?.trim();
  const bucketName = cfg["bucketName"]?.trim();
  const accessKeyId = cfg["accessKeyId"]?.trim();
  const secretAccessKey = cfg["secretAccessKey"]?.trim();
  if (!accountId || !bucketName || !accessKeyId || !secretAccessKey) return;
  const endpoint = `https://${encodeURIComponent(accountId)}.r2.cloudflarestorage.com/${encodeURIComponent(bucketName)}/${objectKey}`;
  const headers = await signAwsV4Headers({
    method: "DELETE",
    url: endpoint,
    region: "auto",
    accessKeyId,
    secretAccessKey,
  });
  await fetch(endpoint, { method: "DELETE", headers });
}

/* ------------------------------------------------------------------ */
/*  Provider 3: ImageKit                                              */
/* ------------------------------------------------------------------ */

async function imagekitUpload(
  img: ValidatedImage,
  folder: UploadFolder,
  cfg: Record<string, string>,
): Promise<UploadResult> {
  const privateKey = cfg["privateKey"]?.trim();
  const urlEndpoint = cfg["urlEndpoint"]?.trim();
  const rootFolder = (cfg["folder"]?.trim() || "/mentamark").replace(/\/+$/, "");
  if (!privateKey || !urlEndpoint) {
    throw new Error("ImageKit requires Private Key and URL Endpoint.");
  }

  const fileName = `${crypto.randomUUID()}.${img.ext}`;
  const form = new FormData();
  form.append("file", new Blob([img.bytes as BlobPart], { type: img.mime }), fileName);
  form.append("fileName", fileName);
  form.append("folder", `${rootFolder}/${folder}`);
  form.append("useUniqueFileName", "false");

  const auth = `Basic ${btoa(`${privateKey}:`)}`;
  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: auth },
    body: form,
  });
  if (!res.ok) throw new Error(`ImageKit upload failed (${res.status}).`);
  const json = (await res.json()) as { fileId?: string; url?: string; filePath?: string };
  const finalUrl = json.url || (json.filePath ? joinUrl(urlEndpoint, json.filePath) : "");
  if (!json.fileId || !finalUrl) throw new Error("ImageKit returned an unexpected response.");
  return { key: `imagekit:${json.fileId}`, url: finalUrl, provider: "imagekit" };
}

async function imagekitDelete(key: string, cfg: Record<string, string>): Promise<void> {
  const privateKey = cfg["privateKey"]?.trim();
  if (!privateKey) return;
  const fileId = key.replace(/^imagekit:/, "");
  await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
    method: "DELETE",
    headers: { Authorization: `Basic ${btoa(`${privateKey}:`)}` },
  });
}

/* ------------------------------------------------------------------ */
/*  Provider 4: S3-Compatible (Backblaze B2 / AWS S3 / MinIO)         */
/* ------------------------------------------------------------------ */

async function s3Upload(
  img: ValidatedImage,
  folder: UploadFolder,
  cfg: Record<string, string>,
): Promise<UploadResult> {
  const endpointUrl = cfg["endpointUrl"]?.trim().replace(/\/+$/, "");
  const region = cfg["region"]?.trim() || "us-east-1";
  const bucket = cfg["bucket"]?.trim();
  const accessKeyId = cfg["accessKeyId"]?.trim();
  const secretAccessKey = cfg["secretAccessKey"]?.trim();
  const publicBaseUrl = cfg["publicBaseUrl"]?.trim();

  if (!endpointUrl || !bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
    throw new Error(
      "S3-Compatible storage requires Endpoint URL, Bucket, Access Key ID, Secret Access Key, and Public Base URL.",
    );
  }

  const objectKey = `${folder}/${crypto.randomUUID()}.${img.ext}`;
  const targetUrl = `${endpointUrl}/${encodeURIComponent(bucket)}/${objectKey}`;
  const headers = await signAwsV4Headers({
    method: "PUT",
    url: targetUrl,
    region,
    accessKeyId,
    secretAccessKey,
    body: img.bytes,
    contentType: img.mime,
  });

  const res = await fetch(targetUrl, { method: "PUT", headers, body: img.bytes as BodyInit });
  if (!res.ok) throw new Error(`S3 upload failed (${res.status}).`);
  return { key: `s3:${objectKey}`, url: joinUrl(publicBaseUrl, objectKey), provider: "s3" };
}

async function s3Delete(key: string, cfg: Record<string, string>): Promise<void> {
  const endpointUrl = cfg["endpointUrl"]?.trim().replace(/\/+$/, "");
  const region = cfg["region"]?.trim() || "us-east-1";
  const bucket = cfg["bucket"]?.trim();
  const accessKeyId = cfg["accessKeyId"]?.trim();
  const secretAccessKey = cfg["secretAccessKey"]?.trim();
  if (!endpointUrl || !bucket || !accessKeyId || !secretAccessKey) return;
  const objectKey = key.replace(/^s3:/, "");
  const targetUrl = `${endpointUrl}/${encodeURIComponent(bucket)}/${objectKey}`;
  const headers = await signAwsV4Headers({
    method: "DELETE",
    url: targetUrl,
    region,
    accessKeyId,
    secretAccessKey,
  });
  await fetch(targetUrl, { method: "DELETE", headers });
}

/* ------------------------------------------------------------------ */
/*  Provider 5: Local Disk (Homedroid / Self-Hosted Only)             */
/* ------------------------------------------------------------------ */

export function getLocalUploadDir(): string {
  return getEnvVar("LOCAL_UPLOAD_DIR") ?? "./data/uploads";
}

function assertNodeRuntimeForLocalDisk() {
  const isWorkers =
    typeof globalThis !== "undefined" &&
    "WebSocketPair" in globalThis &&
    typeof process === "undefined";
  if (isWorkers) {
    throw new Error(
      "Local Disk storage only works on Homedroid / Node self-hosting. Select Cloudinary, Cloudflare R2, ImageKit, or S3-Compatible before deploying to Cloudflare Workers.",
    );
  }
}

async function localUpload(img: ValidatedImage, folder: UploadFolder): Promise<UploadResult> {
  assertNodeRuntimeForLocalDisk();
  const fsSpec = "node:" + "fs/promises";
  const pathSpec = "node:" + "path";
  const [fs, path] = await Promise.all([
    import(/* @vite-ignore */ fsSpec) as Promise<typeof import("node:fs/promises")>,
    import(/* @vite-ignore */ pathSpec) as Promise<typeof import("node:path")>,
  ]);

  const relKey = `${folder}/${crypto.randomUUID()}.${img.ext}`;
  const baseDir = path.resolve(getLocalUploadDir());
  const fullPath = path.resolve(baseDir, relKey);
  if (!fullPath.startsWith(baseDir + path.sep)) {
    throw new Error("Invalid upload path.");
  }
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, img.bytes);
  return {
    key: `local:${relKey}`,
    url: `/api/media/${relKey}`,
    provider: "local",
  };
}

async function localDelete(key: string): Promise<void> {
  assertNodeRuntimeForLocalDisk();
  const fsSpec = "node:" + "fs/promises";
  const pathSpec = "node:" + "path";
  const [fs, path] = await Promise.all([
    import(/* @vite-ignore */ fsSpec) as Promise<typeof import("node:fs/promises")>,
    import(/* @vite-ignore */ pathSpec) as Promise<typeof import("node:path")>,
  ]);
  const relKey = key.replace(/^local:/, "").replace(/^\/+/, "");
  const baseDir = path.resolve(getLocalUploadDir());
  const fullPath = path.resolve(baseDir, relKey);
  if (!fullPath.startsWith(baseDir + path.sep)) return;
  await fs.rm(fullPath, { force: true });
}

/* ------------------------------------------------------------------ */
/*  Unified Storage API                                               */
/* ------------------------------------------------------------------ */

export async function getActiveStorageSettings(): Promise<{
  provider: StorageProviderId;
  config: Record<string, string>;
}> {
  const db = await getDb();
  const rows = await db
    .select({
      storageProvider: siteSettings.storageProvider,
      storageConfigEncrypted: siteSettings.storageConfigEncrypted,
    })
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);

  const row = rows[0];
  const provider = STORAGE_PROVIDERS.includes(row?.storageProvider as StorageProviderId)
    ? (row!.storageProvider as StorageProviderId)
    : "local";

  const config = row?.storageConfigEncrypted
    ? await decryptJson(row.storageConfigEncrypted)
    : {};
  return { provider, config };
}

export async function uploadToStorageProvider(
  provider: StorageProviderId,
  config: Record<string, string>,
  image: ValidatedImage,
  folder: string,
): Promise<UploadResult> {
  const safeFolder = sanitizeFolder(folder);
  switch (provider) {
    case "cloudinary":
      return cloudinaryUpload(image, safeFolder, config);
    case "r2":
      return r2Upload(image, safeFolder, config);
    case "imagekit":
      return imagekitUpload(image, safeFolder, config);
    case "s3":
      return s3Upload(image, safeFolder, config);
    case "local":
      return localUpload(image, safeFolder);
  }
}

export async function deleteFromStorage(
  key: string | null | undefined,
  fallbackConfig?: { provider: StorageProviderId; config: Record<string, string> },
): Promise<void> {
  if (!key) return;
  const { provider, config } = fallbackConfig ?? (await getActiveStorageSettings());

  if (key.startsWith("cloudinary:")) {
    if (provider === "cloudinary") await cloudinaryDelete(key, config);
    return;
  }
  if (key.startsWith("r2:")) {
    if (provider === "r2") await r2Delete(key, config);
    return;
  }
  if (key.startsWith("imagekit:")) {
    if (provider === "imagekit") await imagekitDelete(key, config);
    return;
  }
  if (key.startsWith("s3:")) {
    if (provider === "s3") await s3Delete(key, config);
    return;
  }
  if (key.startsWith("local:")) {
    await localDelete(key);
  }
}

export async function testStorageProviderConnection(
  provider: StorageProviderId,
  cfg: Record<string, string>,
): Promise<{ ok: true; message: string } | { ok: false; error: string }> {
  try {
    switch (provider) {
      case "cloudinary": {
        const cloudName = cfg["cloudName"]?.trim();
        const apiKey = cfg["apiKey"]?.trim();
        const apiSecret = cfg["apiSecret"]?.trim();
        if (!cloudName || !apiKey || !apiSecret) {
          return { ok: false, error: "Enter Cloud Name, API Key, and API Secret." };
        }
        const auth = `Basic ${toBase64(new TextEncoder().encode(`${apiKey}:${apiSecret}`))}`;
        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/resources/image?max_results=1`,
          { headers: { Authorization: auth } },
        );
        if (!res.ok) return { ok: false, error: `Cloudinary check failed (${res.status}).` };
        return { ok: true, message: `Connected to Cloudinary (${cloudName}).` };
      }
      case "r2": {
        const publicBaseUrl = cfg["publicBaseUrl"]?.trim();
        if (!publicBaseUrl) return { ok: false, error: "Enter Public Base URL." };
        const bindings = getRuntimeBindings();
        if (bindings?.MEDIA_BUCKET && !cfg["accessKeyId"]) {
          await bindings.MEDIA_BUCKET.head?.("__healthcheck__");
          return { ok: true, message: "Connected to Worker R2 binding (MEDIA_BUCKET)." };
        }
        const accountId = cfg["accountId"]?.trim();
        const bucketName = cfg["bucketName"]?.trim();
        const accessKeyId = cfg["accessKeyId"]?.trim();
        const secretAccessKey = cfg["secretAccessKey"]?.trim();
        if (!accountId || !bucketName || !accessKeyId || !secretAccessKey) {
          return {
            ok: false,
            error: "Provide Account ID, Bucket Name, Access Key ID, and Secret Access Key.",
          };
        }
        const endpoint = `https://${encodeURIComponent(accountId)}.r2.cloudflarestorage.com/${encodeURIComponent(bucketName)}?list-type=2&max-keys=1`;
        const headers = await signAwsV4Headers({
          method: "GET",
          url: endpoint,
          region: "auto",
          accessKeyId,
          secretAccessKey,
        });
        const res = await fetch(endpoint, { headers });
        if (!res.ok) return { ok: false, error: `R2 connection failed (${res.status}).` };
        return { ok: true, message: `Connected to Cloudflare R2 bucket (${bucketName}).` };
      }
      case "imagekit": {
        const privateKey = cfg["privateKey"]?.trim();
        const urlEndpoint = cfg["urlEndpoint"]?.trim();
        if (!privateKey || !urlEndpoint) {
          return { ok: false, error: "Enter Private Key and URL Endpoint." };
        }
        const res = await fetch("https://api.imagekit.io/v1/files?limit=1", {
          headers: { Authorization: `Basic ${btoa(`${privateKey}:`)}` },
        });
        if (!res.ok) return { ok: false, error: `ImageKit check failed (${res.status}).` };
        return { ok: true, message: "Connected to ImageKit." };
      }
      case "s3": {
        const endpointUrl = cfg["endpointUrl"]?.trim().replace(/\/+$/, "");
        const region = cfg["region"]?.trim() || "us-east-1";
        const bucket = cfg["bucket"]?.trim();
        const accessKeyId = cfg["accessKeyId"]?.trim();
        const secretAccessKey = cfg["secretAccessKey"]?.trim();
        const publicBaseUrl = cfg["publicBaseUrl"]?.trim();
        if (!endpointUrl || !bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
          return { ok: false, error: "Fill all required S3-Compatible fields." };
        }
        const url = `${endpointUrl}/${encodeURIComponent(bucket)}?list-type=2&max-keys=1`;
        const headers = await signAwsV4Headers({
          method: "GET",
          url,
          region,
          accessKeyId,
          secretAccessKey,
        });
        const res = await fetch(url, { headers });
        if (!res.ok) return { ok: false, error: `S3 check failed (${res.status}).` };
        return { ok: true, message: `Connected to S3 bucket (${bucket}).` };
      }
      case "local": {
        assertNodeRuntimeForLocalDisk();
        const fsSpec = "node:" + "fs/promises";
        const pathSpec = "node:" + "path";
        const [fs, path] = await Promise.all([
          import(/* @vite-ignore */ fsSpec) as Promise<typeof import("node:fs/promises")>,
          import(/* @vite-ignore */ pathSpec) as Promise<typeof import("node:path")>,
        ]);
        const dir = path.resolve(getLocalUploadDir());
        await fs.mkdir(dir, { recursive: true });
        return { ok: true, message: `Local Disk upload directory ready (${dir}).` };
      }
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Storage connection test failed.",
    };
  }
}
