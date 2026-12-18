import { createServerFn } from "@tanstack/react-start";
import { asc, count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { requireAdminAuth, requireSuperAdmin } from "./auth-middleware";
import { invalidateCache } from "./cache";
import { decryptJson, encryptJson, maskProviderConfig, mergeProviderConfig } from "./crypto";
import { enquiries, galleryItems, posts, siteSettings, teamMembers } from "./db";
import {
  dispatchViaEmailProvider,
  sendEnquiryNotification,
  type EmailProviderId,
} from "./email/providers";
import { deleteFromStorage, testStorageProviderConnection, type StorageProviderId } from "./storage/providers";
import { getCanonicalTeamProfiles } from "./team";
import {
  EMAIL_PROVIDER_VALUES,
  STORAGE_PROVIDER_VALUES,
  siteSettingsSchema,
  slugify,
} from "./validation";

function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/*  Dashboard counts                                                   */
/* ------------------------------------------------------------------ */

export const getAdminDashboardCounts = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const [p, g, e, t] = await Promise.all([
      context.db.select({ n: count() }).from(posts),
      context.db.select({ n: count() }).from(galleryItems),
      context.db.select({ n: count() }).from(enquiries),
      context.db.select({ n: count() }).from(teamMembers),
    ]);
    return {
      posts: p[0]?.n ?? 0,
      gallery: g[0]?.n ?? 0,
      inquiries: e[0]?.n ?? 0,
      team: t[0]?.n ?? 0,
    };
  });

/* ------------------------------------------------------------------ */
/*  Posts CRUD                                                         */
/* ------------------------------------------------------------------ */

const adminPostInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .max(80),
  excerpt: z.string().trim().max(400),
  body: z.string().max(50000),
  category: z.string().trim().max(80).optional().default("AML/CFT"),
  cover_url: z.string().trim().max(500).nullable().optional(),
  cover_alt: z.string().trim().max(200).nullable().optional(),
  cover_ratio: z.enum(["4/5", "1/1", "3/2"]).optional().default("4/5"),
  author: z.string().trim().max(120).nullable().optional(),
  reading_time: z.coerce.number().int().min(1).max(120).nullable().optional(),
  seo_title: z.string().trim().max(70).nullable().optional(),
  seo_description: z.string().trim().max(170).nullable().optional(),
  status: z.enum(["draft", "published"]),
});

export const listAdminPosts = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const rows = await context.db.select().from(posts).orderBy(desc(posts.updatedAt));
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      body: r.body,
      category: r.category,
      cover_url: r.coverUrl,
      cover_alt: r.coverAlt,
      cover_ratio: r.coverRatio,
      author: r.author,
      reading_time: r.readingTime,
      seo_title: r.seoTitle,
      seo_description: r.seoDescription,
      status: r.published ? ("published" as const) : ("draft" as const),
      published_at: r.publishedAt,
      updated_at: r.updatedAt,
      created_at: r.createdAt,
    }));
  });

export const saveAdminPost = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) => adminPostInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    const now = new Date().toISOString();
    const isPublished = data.status === "published";
    const readingTime =
      data.reading_time ??
      (data.body.trim() ? Math.max(1, Math.round(data.body.split(/\s+/).length / 200)) : null);

    try {
      if (data.id) {
        const existing = await context.db
          .select({ publishedAt: posts.publishedAt })
          .from(posts)
          .where(eq(posts.id, data.id))
          .limit(1);
        await context.db
          .update(posts)
          .set({
            slug: data.slug,
            title: data.title,
            excerpt: data.excerpt,
            body: data.body,
            category: data.category,
            coverUrl: data.cover_url ?? null,
            coverAlt: data.cover_alt ?? null,
            coverRatio: data.cover_ratio,
            author: data.author ?? null,
            readingTime,
            seoTitle: data.seo_title || null,
            seoDescription: data.seo_description || null,
            published: isPublished,
            publishedAt: isPublished ? (existing[0]?.publishedAt ?? now) : (existing[0]?.publishedAt ?? null),
            updatedAt: now,
          })
          .where(eq(posts.id, data.id));
      } else {
        await context.db.insert(posts).values({
          id: crypto.randomUUID(),
          slug: data.slug,
          title: data.title,
          excerpt: data.excerpt,
          body: data.body,
          category: data.category,
          coverUrl: data.cover_url ?? null,
          coverAlt: data.cover_alt ?? null,
          coverRatio: data.cover_ratio,
          author: data.author ?? null,
          readingTime,
          seoTitle: data.seo_title || null,
          seoDescription: data.seo_description || null,
          published: isPublished,
          publishedAt: isPublished ? now : null,
          updatedAt: now,
          createdAt: now,
        });
      }
      invalidateCache("public:published_posts");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:posts] Save failed:", err);
      const msg = err instanceof Error && err.message.includes("UNIQUE")
        ? "That slug is already used."
        : "Could not save post.";
      return { ok: false as const, error: msg };
    }
  });

export const deleteAdminPost = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    try {
      await context.db.delete(posts).where(eq(posts.id, data.id));
      invalidateCache("public:published_posts");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:posts] Delete failed:", err);
      return { ok: false as const, error: "Could not delete post." };
    }
  });

/* ------------------------------------------------------------------ */
/*  Gallery CRUD                                                       */
/* ------------------------------------------------------------------ */

const adminGalleryCreateSchema = z.object({
  title: z.string().trim().max(160).optional().default(""),
  category: z.string().trim().max(80).optional().default(""),
  caption: z.string().trim().max(200).optional().default(""),
  format: z.string().trim().max(80).optional().default(""),
  image_url: z.string().trim().min(1).max(500),
  alt: z.string().trim().max(200).optional().default(""),
  storage_key: z.string().trim().max(300).nullable().optional(),
  event_date: z.string().trim().max(40).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  published: z.boolean().optional().default(true),
  sort_order: z.coerce.number().int().optional().default(0),
});

export const listAdminGallery = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const rows = await context.db
      .select()
      .from(galleryItems)
      .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.createdAt));
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      caption: r.caption,
      format: r.format,
      image_url: r.imageUrl,
      alt: r.imageAlt,
      storage_key: r.storageKey,
      event_date: r.eventDate,
      location: r.location,
      published: r.published,
      sort_order: r.sortOrder,
      created_at: r.createdAt,
    }));
  });

export const createAdminGalleryItem = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) => adminGalleryCreateSchema.parse(d))
  .handler(async ({ data, context }) => {
    try {
      await context.db.insert(galleryItems).values({
        id: crypto.randomUUID(),
        title: data.title,
        category: data.category,
        caption: data.caption,
        format: data.format,
        imageUrl: data.image_url,
        imageAlt: data.alt,
        storageKey: data.storage_key ?? null,
        eventDate: data.event_date ?? null,
        location: data.location ?? null,
        published: data.published,
        sortOrder: data.sort_order,
        createdAt: new Date().toISOString(),
      });
      invalidateCache("public:gallery");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:gallery] Create failed:", err);
      return { ok: false as const, error: "Could not add gallery image." };
    }
  });

export const updateAdminGalleryItem = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) =>
    adminGalleryCreateSchema.extend({ id: z.string().min(1) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    try {
      const existing = await context.db
        .select({ storageKey: galleryItems.storageKey })
        .from(galleryItems)
        .where(eq(galleryItems.id, data.id))
        .limit(1);

      await context.db
        .update(galleryItems)
        .set({
          title: data.title,
          category: data.category,
          caption: data.caption,
          format: data.format,
          imageUrl: data.image_url,
          imageAlt: data.alt,
          storageKey: data.storage_key ?? null,
          eventDate: data.event_date ?? null,
          location: data.location ?? null,
          published: data.published,
          sortOrder: data.sort_order,
        })
        .where(eq(galleryItems.id, data.id));

      if (existing[0]?.storageKey && existing[0].storageKey !== (data.storage_key ?? null)) {
        try {
          await deleteFromStorage(existing[0].storageKey);
        } catch (cleanupErr) {
          console.error("[admin:gallery] Old media cleanup warning:", cleanupErr);
        }
      }
      invalidateCache("public:gallery");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:gallery] Update failed:", err);
      return { ok: false as const, error: "Could not update gallery item." };
    }
  });

export const deleteAdminGalleryItem = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    try {
      const existing = await context.db
        .select({ storageKey: galleryItems.storageKey })
        .from(galleryItems)
        .where(eq(galleryItems.id, data.id))
        .limit(1);

      await context.db.delete(galleryItems).where(eq(galleryItems.id, data.id));
      if (existing[0]?.storageKey) {
        try {
          await deleteFromStorage(existing[0].storageKey);
        } catch (cleanupErr) {
          console.error("[admin:gallery] Orphaned media cleanup warning:", cleanupErr);
        }
      }
      invalidateCache("public:gallery");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:gallery] Delete failed:", err);
      return { ok: false as const, error: "Could not delete gallery image." };
    }
  });

/* ------------------------------------------------------------------ */
/*  Team CRUD                                                          */
/* ------------------------------------------------------------------ */

const adminTeamInputSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .max(80)
    .optional(),
  name: z.string().trim().min(1, "Name is required").max(120),
  role: z.string().trim().min(1, "Role is required").max(120),
  bio: z.string().max(5000).optional().default(""),
  credentials: z.array(z.string().trim().max(80)).optional().default([]),
  focus_areas: z.array(z.string().trim().max(120)).optional().default([]),
  tier: z.enum(["leadership", "associate"]).optional().default("leadership"),
  photo_url: z.string().trim().max(500).nullable().optional(),
  photo_key: z.string().trim().max(300).nullable().optional(),
  portrait_alt: z.string().trim().max(200).nullable().optional(),
  sort_order: z.coerce.number().int().optional().default(0),
  published: z.boolean().optional().default(false),
});

export const listAdminTeam = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const rows = await context.db
      .select()
      .from(teamMembers)
      .orderBy(asc(teamMembers.sortOrder), desc(teamMembers.createdAt));
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      role: r.title,
      bio: r.bio,
      credentials: parseJsonArray(r.credentialsJson),
      focus_areas: parseJsonArray(r.focusAreasJson),
      tier: (r.tier === "associate" ? "associate" : "leadership") as "leadership" | "associate",
      photo_url: r.portraitUrl,
      photo_key: r.portraitKey,
      portrait_alt: r.portraitAlt,
      sort_order: r.sortOrder,
      published: r.published,
      created_at: r.createdAt,
      updated_at: r.updatedAt,
    }));
  });

export const saveAdminTeamMember = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) => adminTeamInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    const now = new Date().toISOString();
    const chosenSlug = (data.slug && data.slug.trim()) || slugify(data.name) || "member";
    try {
      if (data.id) {
        await context.db
          .update(teamMembers)
          .set({
            slug: chosenSlug,
            name: data.name,
            title: data.role,
            bio: data.bio,
            credentialsJson: JSON.stringify(data.credentials),
            focusAreasJson: JSON.stringify(data.focus_areas),
            tier: data.tier,
            portraitUrl: data.photo_url ?? null,
            portraitKey: data.photo_key ?? null,
            portraitAlt: data.portrait_alt ?? null,
            sortOrder: data.sort_order,
            published: data.published,
            updatedAt: now,
          })
          .where(eq(teamMembers.id, data.id));
      } else {
        await context.db.insert(teamMembers).values({
          id: crypto.randomUUID(),
          slug: chosenSlug,
          name: data.name,
          title: data.role,
          bio: data.bio,
          credentialsJson: JSON.stringify(data.credentials),
          focusAreasJson: JSON.stringify(data.focus_areas),
          tier: data.tier,
          portraitUrl: data.photo_url ?? null,
          portraitKey: data.photo_key ?? null,
          portraitAlt: data.portrait_alt ?? null,
          sortOrder: data.sort_order,
          published: data.published,
          createdAt: now,
          updatedAt: now,
        });
      }
      invalidateCache("public:team");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:team] Save failed:", err);
      const msg =
        err instanceof Error && err.message.includes("UNIQUE")
          ? "That slug is already used."
          : "Could not save team member.";
      return { ok: false as const, error: msg };
    }
  });

export const seedCanonicalTeam = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    try {
      const existing = await context.db.select({ n: count() }).from(teamMembers);
      if ((existing[0]?.n ?? 0) > 0) {
        return { ok: false as const, error: "Team table already contains entries." };
      }
      const now = new Date().toISOString();
      const canonical = getCanonicalTeamProfiles();
      for (const m of canonical) {
        await context.db.insert(teamMembers).values({
          id: crypto.randomUUID(),
          slug: m.slug,
          name: m.name,
          title: m.title,
          credentialsJson: JSON.stringify(m.credentials),
          bio: m.bio,
          focusAreasJson: JSON.stringify(m.focusAreas),
          tier: m.tier,
          portraitUrl: m.portrait?.src ?? null,
          portraitAlt: m.portrait?.alt ?? m.name,
          portraitKey: null,
          sortOrder: m.sortOrder,
          published: true,
          createdAt: now,
          updatedAt: now,
        });
      }
      invalidateCache("public:team");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:team] Seed failed:", err);
      return { ok: false as const, error: "Could not load canonical team." };
    }
  });

export const reorderAdminTeam = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        items: z.array(z.object({ id: z.string().min(1), sort_order: z.number().int() })).min(1),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    try {
      const now = new Date().toISOString();
      for (const item of data.items) {
        await context.db
          .update(teamMembers)
          .set({ sortOrder: item.sort_order, updatedAt: now })
          .where(eq(teamMembers.id, item.id));
      }
      invalidateCache("public:team");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:team] Reorder failed:", err);
      return { ok: false as const, error: "Could not reorder team members." };
    }
  });

export const deleteAdminTeamMember = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    try {
      const existing = await context.db
        .select({ portraitKey: teamMembers.portraitKey })
        .from(teamMembers)
        .where(eq(teamMembers.id, data.id))
        .limit(1);
      await context.db.delete(teamMembers).where(eq(teamMembers.id, data.id));
      if (existing[0]?.portraitKey) {
        try {
          await deleteFromStorage(existing[0].portraitKey);
        } catch (cleanupErr) {
          console.error("[admin:team] Orphaned portrait cleanup warning:", cleanupErr);
        }
      }
      invalidateCache("public:team");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:team] Delete failed:", err);
      return { ok: false as const, error: "Could not remove team member." };
    }
  });

/* ------------------------------------------------------------------ */
/*  Enquiries                                                          */
/* ------------------------------------------------------------------ */

export const listAdminEnquiries = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const rows = await context.db
      .select()
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt))
      .limit(500);
    return rows.map((r) => ({
      id: r.id,
      source: r.source,
      full_name: r.name,
      company_name: r.organisation,
      email: r.email,
      phone: r.phone,
      entity_type: r.entityType,
      jurisdiction: r.jurisdiction,
      service_interest: r.service,
      message: r.message,
      delivery_status: r.emailStatus,
      email_error: r.emailError,
      created_at: r.createdAt,
    }));
  });

export const retryEnquiryEmail = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const rows = await context.db
      .select()
      .from(enquiries)
      .where(eq(enquiries.id, data.id))
      .limit(1);
    const row = rows[0];
    if (!row) return { ok: false as const, error: "Enquiry not found." };

    const result = await sendEnquiryNotification(row);
    await context.db
      .update(enquiries)
      .set({ emailStatus: result.status, emailError: result.error })
      .where(eq(enquiries.id, row.id));

    if (result.status !== "sent") {
      return { ok: false as const, error: result.error || "Email dispatch is not configured." };
    }
    return { ok: true as const };
  });

/* ------------------------------------------------------------------ */
/*  Settings + Provider Dropdowns (masked secrets + AES-GCM storage)   */
/* ------------------------------------------------------------------ */

export const getAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireAdminAuth])
  .handler(async ({ context }) => {
    const rows = await context.db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    const row = rows[0];
    if (!row) return null;

    let emailConfig: Record<string, string> = {};
    let storageConfig: Record<string, string> = {};
    try {
      if (row.emailConfigEncrypted) emailConfig = maskProviderConfig(await decryptJson(row.emailConfigEncrypted));
    } catch (err) {
      console.error("[admin:settings] Failed to decrypt email config:", err);
    }
    try {
      if (row.storageConfigEncrypted) storageConfig = maskProviderConfig(await decryptJson(row.storageConfigEncrypted));
    } catch (err) {
      console.error("[admin:settings] Failed to decrypt storage config:", err);
    }

    return {
      id: row.id,
      site_title: row.siteTitle,
      site_description: row.siteDescription,
      contact_recipient_email: row.contactRecipientEmail,
      email_provider: row.emailProvider as EmailProviderId,
      email_config: emailConfig,
      storage_provider: row.storageProvider as StorageProviderId,
      storage_config: storageConfig,
      gtm_id: row.gtmId,
      ga4_id: row.ga4Id,
      meta_pixel_id: row.metaPixelId,
      google_verification: row.googleVerification,
      bing_verification: row.bingVerification,
      google_maps_embed_url: row.mapEmbedUrl,
      social_linkedin: row.socialLinkedin,
      social_x: row.socialX,
      social_instagram: row.socialInstagram,
      social_youtube: row.socialYoutube,
      updated_at: row.updatedAt,
    };
  });

export const updateSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireSuperAdmin])
  .inputValidator((d: unknown) => siteSettingsSchema.parse(d))
  .handler(async ({ data, context }) => {
    try {
      const existingRows = await context.db
        .select({
          emailConfigEncrypted: siteSettings.emailConfigEncrypted,
          storageConfigEncrypted: siteSettings.storageConfigEncrypted,
        })
        .from(siteSettings)
        .where(eq(siteSettings.id, 1))
        .limit(1);
      const existing = existingRows[0];

      const existingEmail = existing?.emailConfigEncrypted
        ? await decryptJson(existing.emailConfigEncrypted).catch(() => ({}))
        : {};
      const existingStorage = existing?.storageConfigEncrypted
        ? await decryptJson(existing.storageConfigEncrypted).catch(() => ({}))
        : {};

      const mergedEmail = mergeProviderConfig(existingEmail, data.email_config ?? {});
      const mergedStorage = mergeProviderConfig(existingStorage, data.storage_config ?? {});

      const emailConfigEncrypted =
        Object.keys(mergedEmail).length > 0 ? await encryptJson(mergedEmail) : null;
      const storageConfigEncrypted =
        Object.keys(mergedStorage).length > 0 ? await encryptJson(mergedStorage) : null;

      await context.db
        .update(siteSettings)
        .set({
          siteTitle: data.site_title,
          siteDescription: data.site_description,
          contactRecipientEmail: data.contact_recipient_email,
          emailProvider: data.email_provider,
          emailConfigEncrypted,
          storageProvider: data.storage_provider,
          storageConfigEncrypted,
          gtmId: data.gtm_id,
          ga4Id: data.ga4_id,
          metaPixelId: data.meta_pixel_id,
          googleVerification: data.google_verification,
          bingVerification: data.bing_verification,
          mapEmbedUrl: data.google_maps_embed_url,
          socialLinkedin: data.social_linkedin,
          socialX: data.social_x,
          socialInstagram: data.social_instagram,
          socialYoutube: data.social_youtube,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(siteSettings.id, 1));

      invalidateCache("public:site_settings");
      return { ok: true as const };
    } catch (err) {
      console.error("[admin:settings] Save failed:", err);
      const message =
        err instanceof Error && err.message.includes("SETTINGS_ENCRYPTION_KEY")
          ? err.message
          : "Could not save settings.";
      return { ok: false as const, error: message };
    }
  });

const testStorageSchema = z.object({
  storage_provider: z.enum(STORAGE_PROVIDER_VALUES),
  storage_config: z.record(z.string(), z.string().max(500)).default({}),
});

export const testStorageSettings = createServerFn({ method: "POST" })
  .middleware([requireSuperAdmin])
  .inputValidator((d: unknown) => testStorageSchema.parse(d))
  .handler(async ({ data, context }) => {
    const existingRows = await context.db
      .select({ storageConfigEncrypted: siteSettings.storageConfigEncrypted })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const existingStorage = existingRows[0]?.storageConfigEncrypted
      ? await decryptJson(existingRows[0].storageConfigEncrypted).catch(() => ({}))
      : {};
    const merged = mergeProviderConfig(existingStorage, data.storage_config);
    return testStorageProviderConnection(data.storage_provider, merged);
  });

const testEmailSchema = z.object({
  contact_recipient_email: z.string().trim().email().max(120),
  email_provider: z.enum(EMAIL_PROVIDER_VALUES),
  email_config: z.record(z.string(), z.string().max(500)).default({}),
});

export const sendTestEmail = createServerFn({ method: "POST" })
  .middleware([requireSuperAdmin])
  .inputValidator((d: unknown) => testEmailSchema.parse(d))
  .handler(async ({ data, context }) => {
    const existingRows = await context.db
      .select({ emailConfigEncrypted: siteSettings.emailConfigEncrypted })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const existingEmail = existingRows[0]?.emailConfigEncrypted
      ? await decryptJson(existingRows[0].emailConfigEncrypted).catch(() => ({}))
      : {};
    const merged = mergeProviderConfig(existingEmail, data.email_config);

    const res = await dispatchViaEmailProvider(data.email_provider, merged, {
      to: data.contact_recipient_email,
      subject: "Méntämark CMS — Test Email Delivery",
      text: `This is a test message from your Méntämark CMS using provider "${data.email_provider}".`,
    });

    if (res.status !== "sent") {
      return { ok: false as const, error: res.error || "Email provider is disabled or incomplete." };
    }
    return { ok: true as const, message: `Test email sent to ${data.contact_recipient_email}.` };
  });
