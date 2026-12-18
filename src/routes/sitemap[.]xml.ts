import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { SITE_URL, services } from "@/lib/content";
import { getDb, posts } from "@/lib/db";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const origin = SITE_URL;
        const staticPaths = [
          "/",
          "/about",
          "/services",
          "/uae-regulators",
          "/insights",
          "/gallery",
          "/contact",
          "/privacy",
          "/terms",
          ...services.map((s) => `/services/${s.slug}`),
        ];
        let cmsPosts: { slug: string; updatedAt: string }[] = [];
        try {
          const db = await getDb();
          cmsPosts = await db
            .select({ slug: posts.slug, updatedAt: posts.updatedAt })
            .from(posts)
            .where(eq(posts.published, true));
        } catch (err) {
          console.error("[sitemap] Failed to load published posts:", err);
        }
        const urls = [
          ...staticPaths.map((p) => `<url><loc>${origin}${p}</loc></url>`),
          ...cmsPosts.map(
            (p) =>
              `<url><loc>${origin}/insights/${encodeURIComponent(p.slug)}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod></url>`,
          ),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
