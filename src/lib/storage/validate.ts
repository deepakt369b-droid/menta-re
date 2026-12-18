export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export type AllowedImageMime = "image/jpeg" | "image/png" | "image/webp" | "image/avif";

const EXT_BY_MIME: Record<AllowedImageMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function matchesPrefix(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

function asciiAt(bytes: Uint8Array, start: number, len: number): string {
  if (bytes.length < start + len) return "";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += String.fromCharCode(bytes[start + i]!);
  }
  return out;
}

/** Sniffs image format strictly from magic bytes (rejects SVG, HTML, scripts, executables). */
export function detectImageMimeFromMagicBytes(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (matchesPrefix(bytes, [0xff, 0xd8, 0xff])) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (matchesPrefix(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }

  // WebP: "RIFF" .... "WEBP"
  if (asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WEBP") {
    return "image/webp";
  }

  // AVIF: ISO Base Media File Format with ftyp box and avif/avis brand
  if (asciiAt(bytes, 4, 4) === "ftyp") {
    const brandWindow = asciiAt(bytes, 8, Math.min(32, bytes.length - 8));
    if (brandWindow.includes("avif") || brandWindow.includes("avis")) {
      return "image/avif";
    }
  }

  return null;
}

export type ValidatedImage = {
  mime: AllowedImageMime;
  ext: string;
  bytes: Uint8Array;
};

/** Validates an uploaded image file by size, declared MIME (when present), and magic bytes. */
export async function validateUploadedImage(
  file: { type: string; size: number; arrayBuffer(): Promise<ArrayBuffer> },
): Promise<ValidatedImage> {
  if (file.size <= 0) {
    throw new Error("Image file is empty.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const declared = file.type.trim().toLowerCase();
  if (declared === "image/svg+xml" || declared === "text/html" || declared.includes("script")) {
    throw new Error("Unsupported image format. Only JPEG, PNG, WebP, and AVIF are allowed.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const detected = detectImageMimeFromMagicBytes(bytes);
  if (!detected) {
    throw new Error("Invalid image file. Only JPEG, PNG, WebP, and AVIF are allowed.");
  }

  if (declared && declared.startsWith("image/")) {
    const normalized = declared === "image/jpg" ? "image/jpeg" : declared;
    if (normalized !== detected) {
      throw new Error("Image file contents do not match its declared MIME type.");
    }
  }

  return {
    mime: detected,
    ext: EXT_BY_MIME[detected],
    bytes,
  };
}
