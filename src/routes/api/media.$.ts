import { createFileRoute } from "@tanstack/react-router";
import { getLocalUploadDir } from "@/lib/storage/providers";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;

export const Route = createFileRoute("/api/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const splat = (params as { _splat?: string })._splat ?? "";
        const segments = splat.split("/").filter(Boolean);
        if (
          segments.length !== 2 ||
          !["team", "gallery", "posts"].includes(segments[0]!) ||
          !SAFE_SEGMENT_RE.test(segments[1]!) ||
          segments[1]!.includes("..")
        ) {
          return new Response("Not found", { status: 404 });
        }

        const ext = segments[1]!.split(".").pop()?.toLowerCase() ?? "";
        const contentType = MIME_BY_EXT[ext];
        if (!contentType) {
          return new Response("Not found", { status: 404 });
        }

        try {
          const isWorkers =
            typeof globalThis !== "undefined" &&
            "WebSocketPair" in globalThis &&
            typeof process === "undefined";
          if (isWorkers) {
            return new Response("Not found", { status: 404 });
          }

          const fsSpec = "node:" + "fs/promises";
          const pathSpec = "node:" + "path";
          const [fs, path] = await Promise.all([
            import(/* @vite-ignore */ fsSpec) as Promise<typeof import("node:fs/promises")>,
            import(/* @vite-ignore */ pathSpec) as Promise<typeof import("node:path")>,
          ]);

          const baseDir = path.resolve(getLocalUploadDir());
          const filePath = path.resolve(baseDir, segments[0]!, segments[1]!);
          if (!filePath.startsWith(baseDir + path.sep)) {
            return new Response("Not found", { status: 404 });
          }

          const bytes = await fs.readFile(filePath);
          return new Response(bytes, {
            status: 200,
            headers: {
              "Content-Type": contentType,
              "X-Content-Type-Options": "nosniff",
              "Cache-Control": "public, max-age=31536000, immutable",
            },
          });
        } catch {
          return new Response("Not found", { status: 404 });
        }
      },
    },
  },
});
