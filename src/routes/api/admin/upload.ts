import { createFileRoute } from "@tanstack/react-router";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getActiveStorageSettings, uploadToStorageProvider } from "@/lib/storage/providers";
import { validateUploadedImage } from "@/lib/storage/validate";

function isSameOriginRequest(request: Request): boolean {
  const expectedOrigin = new URL(request.url).origin;
  const origin = request.headers.get("origin");
  if (origin) return origin === expectedOrigin;
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }
  return false;
}

function jsonError(status: number, error: string) {
  return new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export const Route = createFileRoute("/api/admin/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return jsonError(403, "Cross-origin upload rejected.");
        }

        try {
          const db = await getDb();
          const user = await getSessionUser(db, request);
          if (!user) {
            return jsonError(401, "Authentication required.");
          }

          const form = await request.formData();
          const file = form.get("file");
          const folder = String(form.get("folder") ?? "gallery");

          if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
            return jsonError(400, "Choose an image file to upload.");
          }

          const validated = await validateUploadedImage(file);
          const { provider, config } = await getActiveStorageSettings();
          const uploaded = await uploadToStorageProvider(provider, config, validated, folder);

          return new Response(JSON.stringify({ ok: true, ...uploaded }), {
            status: 200,
            headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
          });
        } catch (err) {
          console.error("[upload] Upload error:", err);
          const message =
            err instanceof Error &&
            (err.message.includes("Image") ||
              err.message.includes("Unsupported") ||
              err.message.includes("Invalid") ||
              err.message.includes("Local Disk") ||
              err.message.includes("requires"))
              ? err.message
              : "Could not upload image.";
          return jsonError(400, message);
        }
      },
    },
  },
});
