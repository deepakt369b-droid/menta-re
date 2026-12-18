import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { withTtlCache } from "@/lib/cache";
import { galleryItems, getDb, posts, siteSettings, teamMembers } from "@/lib/db";
import { extractClientIp, persistAndDispatchEnquiry } from "@/lib/enquiries.server";
import { inquirySchema } from "./validation";

export type PublicSettings = {
  id: number;
  site_title: string;
  site_description: string;
  gtm_id: string | null;
  ga4_id: string | null;
  meta_pixel_id: string | null;
  bing_verification: string | null;
  google_verification: string | null;
  google_maps_embed_url: string | null;
  social_linkedin: string | null;
  social_x: string | null;
  social_instagram: string | null;
  social_youtube: string | null;
  updated_at: string;
};

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:site_settings", 5 * 60 * 1000, async (): Promise<PublicSettings | null> => {
    try {
      const db = await getDb();
      const rows = await db
        .select({
          id: siteSettings.id,
          site_title: siteSettings.siteTitle,
          site_description: siteSettings.siteDescription,
          gtm_id: siteSettings.gtmId,
          ga4_id: siteSettings.ga4Id,
          meta_pixel_id: siteSettings.metaPixelId,
          bing_verification: siteSettings.bingVerification,
          google_verification: siteSettings.googleVerification,
          google_maps_embed_url: siteSettings.mapEmbedUrl,
          social_linkedin: siteSettings.socialLinkedin,
          social_x: siteSettings.socialX,
          social_instagram: siteSettings.socialInstagram,
          social_youtube: siteSettings.socialYoutube,
          updated_at: siteSettings.updatedAt,
        })
        .from(siteSettings)
        .where(eq(siteSettings.id, 1))
        .limit(1);
      return rows[0] ?? null;
    } catch (err) {
      console.error("[public] getSiteSettings failed:", err);
      return null;
    }
  });
});

export const listPublishedPosts = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:published_posts", 60 * 1000, async () => {
    try {
      const db = await getDb();
      const rows = await db
        .select({
          id: posts.id,
          slug: posts.slug,
          title: posts.title,
          excerpt: posts.excerpt,
          category: posts.category,
          cover_url: posts.coverUrl,
          cover_alt: posts.coverAlt,
          cover_ratio: posts.coverRatio,
          author: posts.author,
          reading_time: posts.readingTime,
          published_at: posts.publishedAt,
          updated_at: posts.updatedAt,
          body: posts.body,
        })
        .from(posts)
        .where(eq(posts.published, true))
        .orderBy(desc(posts.publishedAt))
        .limit(100);

      return rows.map(({ body: text, reading_time, ...post }) => ({
        ...post,
        reading_minutes:
          reading_time ??
          (text.trim() ? Math.max(1, Math.round(text.split(/\s+/).length / 200)) : null),
      }));
    } catch (err) {
      console.error("[public] listPublishedPosts failed:", err);
      return [];
    }
  });
});

export const getPublishedPost = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => {
    try {
      const db = await getDb();
      const rows = await db
        .select({
          id: posts.id,
          slug: posts.slug,
          title: posts.title,
          excerpt: posts.excerpt,
          body: posts.body,
          category: posts.category,
          cover_url: posts.coverUrl,
          cover_alt: posts.coverAlt,
          cover_ratio: posts.coverRatio,
          author: posts.author,
          reading_time: posts.readingTime,
          seo_title: posts.seoTitle,
          seo_description: posts.seoDescription,
          published: posts.published,
          published_at: posts.publishedAt,
          updated_at: posts.updatedAt,
          created_at: posts.createdAt,
        })
        .from(posts)
        .where(and(eq(posts.slug, data.slug), eq(posts.published, true)))
        .limit(1);
      return rows[0] ?? null;
    } catch (err) {
      console.error("[public] getPublishedPost failed:", err);
      return null;
    }
  });

export const listGallery = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:gallery", 5 * 60 * 1000, async () => {
    try {
      const db = await getDb();
      const rows = await db
        .select({
          id: galleryItems.id,
          title: galleryItems.title,
          category: galleryItems.category,
          caption: galleryItems.caption,
          format: galleryItems.format,
          image_url: galleryItems.imageUrl,
          alt: galleryItems.imageAlt,
          event_date: galleryItems.eventDate,
          location: galleryItems.location,
          published: galleryItems.published,
          sort_order: galleryItems.sortOrder,
          created_at: galleryItems.createdAt,
        })
        .from(galleryItems)
        .where(eq(galleryItems.published, true))
        .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.createdAt));
      return rows;
    } catch (err) {
      console.error("[public] listGallery failed:", err);
      return [];
    }
  });
});

export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => inquirySchema.parse(d))
  .handler(async ({ data }) => {
    const req = getRequest();
    const clientIp = extractClientIp(req);
    let db;
    try {
      db = await getDb();
    } catch (err) {
      console.error("[enquiry] Failed to acquire DB:", err);
      setResponseStatus(503);
      return {
        ok: false as const,
        code: "not_configured" as const,
        error: "Online enquiries are unavailable right now. Please use the email or phone number below.",
      };
    }

    const res = await persistAndDispatchEnquiry({ db, data, clientIp });
    if (!res.ok) {
      setResponseStatus(res.status);
      return {
        ok: false as const,
        code: res.code,
        error: res.error,
      };
    }
    return { ok: true as const };
  });

export const listTeam = createServerFn({ method: "GET" }).handler(async () => {
  return withTtlCache("public:team", 5 * 60 * 1000, async () => {
    try {
      const db = await getDb();
      const rows = await db
        .select({
          id: teamMembers.id,
          slug: teamMembers.slug,
          name: teamMembers.name,
          role: teamMembers.title,
          title: teamMembers.title,
          credentials_json: teamMembers.credentialsJson,
          bio: teamMembers.bio,
          focus_areas_json: teamMembers.focusAreasJson,
          tier: teamMembers.tier,
          photo_url: teamMembers.portraitUrl,
          portrait_alt: teamMembers.portraitAlt,
          sort_order: teamMembers.sortOrder,
          published: teamMembers.published,
        })
        .from(teamMembers)
        .where(eq(teamMembers.published, true))
        .orderBy(asc(teamMembers.sortOrder));
      return rows;
    } catch (err) {
      console.error("[public] listTeam failed:", err);
      return [];
    }
  });
});
