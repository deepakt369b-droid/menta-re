import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  resolve: {
    alias: {
      "@": resolve(process.cwd(), "src"),
    },
    tsconfigPaths: true,
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  server: {
    host: "::",
    port: 8080,
    allowedHosts: [".trycloudflare.com"],
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      importProtection: {
        behavior: "error",
        client: {
          files: ["**/server/**"],
          specifiers: ["server-only"],
        },
      },
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
    }),
    ...(command === "build"
      ? [
          nitro({
            // NITRO_PRESET=node-server for Homedroid local SSR; defaults to cloudflare-pages for production.
            preset: process.env["NITRO_PRESET"] || "cloudflare-pages",
            routeRules: {
              "/assets/**": {
                headers: {
                  "Cache-Control": "public, max-age=31536000, immutable",
                  "X-Content-Type-Options": "nosniff",
                  "X-Frame-Options": "DENY",
                },
              },
              "/fonts/**": {
                headers: {
                  "Cache-Control": "public, max-age=31536000, immutable",
                  "X-Content-Type-Options": "nosniff",
                },
              },
              "/images/**": {
                headers: {
                  "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
                  "X-Content-Type-Options": "nosniff",
                },
              },
              "/lottie/**": {
                headers: {
                  "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
                  "X-Content-Type-Options": "nosniff",
                },
              },
              "/favicon.svg": {
                headers: {
                  "Cache-Control": "public, max-age=604800",
                  "X-Content-Type-Options": "nosniff",
                },
              },
            },
          }),
        ]
      : []),
    viteReact(),
  ],
}));
