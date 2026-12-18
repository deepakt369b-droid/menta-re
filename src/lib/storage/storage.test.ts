// @vitest-environment node
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runWithRuntimeEnv } from "../db/runtime-env";
import { uploadToStorageProvider } from "./providers";
import { MAX_IMAGE_BYTES, validateUploadedImage } from "./validate";

function makeFileLike(bytes: number[], type: string): { type: string; size: number; arrayBuffer(): Promise<ArrayBuffer> } {
  const buf = new Uint8Array(bytes);
  return {
    type,
    size: buf.byteLength,
    arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
  };
}

const PNG_BYTES = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d];
const JPEG_BYTES = [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01];
const WEBP_BYTES = [0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50];
const AVIF_BYTES = [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66];

describe("Server-side image magic-byte validation", () => {
  it("accepts JPEG, PNG, WebP, and AVIF within 5 MB", async () => {
    expect((await validateUploadedImage(makeFileLike(JPEG_BYTES, "image/jpeg"))).mime).toBe("image/jpeg");
    expect((await validateUploadedImage(makeFileLike(PNG_BYTES, "image/png"))).mime).toBe("image/png");
    expect((await validateUploadedImage(makeFileLike(WEBP_BYTES, "image/webp"))).mime).toBe("image/webp");
    expect((await validateUploadedImage(makeFileLike(AVIF_BYTES, "image/avif"))).mime).toBe("image/avif");
  });

  it("rejects SVG, HTML, mismatched MIME, empty, and >5 MB uploads", async () => {
    const svg = Array.from(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'));
    await expect(validateUploadedImage(makeFileLike(svg, "image/svg+xml"))).rejects.toThrow(/Unsupported/);

    const html = Array.from(new TextEncoder().encode("<html><script>alert(1)</script></html>"));
    await expect(validateUploadedImage(makeFileLike(html, "image/png"))).rejects.toThrow(/Invalid image/);

    await expect(validateUploadedImage(makeFileLike(PNG_BYTES, "image/jpeg"))).rejects.toThrow(/match/);
    await expect(validateUploadedImage(makeFileLike([], "image/png"))).rejects.toThrow(/empty/);
    await expect(
      validateUploadedImage({
        type: "image/png",
        size: MAX_IMAGE_BYTES + 1,
        arrayBuffer: async () => new ArrayBuffer(0),
      }),
    ).rejects.toThrow(/5 MB/);
  });
});

describe("Unified cloud storage providers", () => {
  const prevDir = process.env["LOCAL_UPLOAD_DIR"];

  afterEach(async () => {
    vi.restoreAllMocks();
    if (prevDir === undefined) delete process.env["LOCAL_UPLOAD_DIR"];
    else process.env["LOCAL_UPLOAD_DIR"] = prevDir;
  });

  it("uploads to Cloudinary, ImageKit, S3-Compatible, and R2 S3 API over fetch", async () => {
    const img = await validateUploadedImage(makeFileLike(PNG_BYTES, "image/png"));

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("api.cloudinary.com")) {
        return new Response(
          JSON.stringify({ public_id: "mentamark/team/abc", secure_url: "https://res.cloudinary.com/demo/image/upload/v1/mentamark/team/abc.png" }),
          { status: 200 },
        );
      }
      if (url.includes("upload.imagekit.io")) {
        return new Response(
          JSON.stringify({ fileId: "ik_123", url: "https://ik.imagekit.io/demo/mentamark/team/abc.png" }),
          { status: 200 },
        );
      }
      return new Response(null, { status: 200 });
    });

    const cloud = await uploadToStorageProvider(
      "cloudinary",
      { cloudName: "demo", apiKey: "k", apiSecret: "s", folder: "mentamark" },
      img,
      "team",
    );
    expect(cloud.key).toBe("cloudinary:mentamark/team/abc");
    expect(cloud.url).toContain("res.cloudinary.com");

    const ik = await uploadToStorageProvider(
      "imagekit",
      { publicKey: "pk", privateKey: "sk", urlEndpoint: "https://ik.imagekit.io/demo" },
      img,
      "team",
    );
    expect(ik.key).toBe("imagekit:ik_123");

    const s3 = await uploadToStorageProvider(
      "s3",
      {
        endpointUrl: "https://s3.us-west-004.backblazeb2.com",
        region: "us-west-004",
        bucket: "mentamark",
        accessKeyId: "AKIA123",
        secretAccessKey: "SECRET123",
        publicBaseUrl: "https://cdn.mentamark.com",
      },
      img,
      "gallery",
    );
    expect(s3.key.startsWith("s3:gallery/")).toBe(true);
    expect(s3.url.startsWith("https://cdn.mentamark.com/gallery/")).toBe(true);

    const r2S3 = await uploadToStorageProvider(
      "r2",
      {
        accountId: "acc123",
        bucketName: "media",
        accessKeyId: "R2AK",
        secretAccessKey: "R2SK",
        publicBaseUrl: "https://media.mentamark.com",
      },
      img,
      "posts",
    );
    expect(r2S3.key.startsWith("r2:posts/")).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("uploads to native R2Bucket binding when bound in Worker runtime", async () => {
    const img = await validateUploadedImage(makeFileLike(PNG_BYTES, "image/png"));
    const put = vi.fn().mockResolvedValue(undefined);
    const res = await runWithRuntimeEnv(
      { MEDIA_BUCKET: { put, delete: vi.fn() } },
      () =>
        uploadToStorageProvider("r2", { publicBaseUrl: "https://media.mentamark.com" }, img, "team"),
    );
    expect(put).toHaveBeenCalledTimes(1);
    expect(res.url.startsWith("https://media.mentamark.com/team/")).toBe(true);
  });

  it("writes and verifies local disk uploads for Homedroid self-hosting", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "mentamark-upload-"));
    process.env["LOCAL_UPLOAD_DIR"] = tmpDir;
    const img = await validateUploadedImage(makeFileLike(WEBP_BYTES, "image/webp"));
    const res = await uploadToStorageProvider("local", {}, img, "gallery");
    expect(res.url.startsWith("/api/media/gallery/")).toBe(true);
    const rel = res.key.replace(/^local:/, "");
    const written = await fs.readFile(path.join(tmpDir, rel));
    expect(written.byteLength).toBe(WEBP_BYTES.length);
    await fs.rm(tmpDir, { recursive: true, force: true });
  });
});
