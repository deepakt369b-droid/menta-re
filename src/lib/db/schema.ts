import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const adminUsers = sqliteTable("admin_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("editor"), // 'super_admin' | 'editor'
  createdAt: text("created_at").notNull(),
});

export const adminSessions = sqliteTable("admin_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export const posts = sqliteTable("posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  body: text("body").notNull().default(""),
  category: text("category").notNull().default("AML/CFT"),
  coverUrl: text("cover_url"),
  coverAlt: text("cover_alt"),
  coverRatio: text("cover_ratio").default("4/5"),
  author: text("author"),
  readingTime: integer("reading_time"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  publishedAt: text("published_at"),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export const galleryItems = sqliteTable("gallery_items", {
  id: text("id").primaryKey(),
  title: text("title").notNull().default(""),
  category: text("category").notNull().default(""),
  caption: text("caption").notNull().default(""),
  format: text("format").notNull().default(""),
  imageUrl: text("image_url").notNull(),
  imageAlt: text("image_alt").notNull().default(""),
  storageKey: text("storage_key"),
  eventDate: text("event_date"),
  location: text("location"),
  published: integer("published", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const teamMembers = sqliteTable("team_members", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  title: text("title").notNull(),
  credentialsJson: text("credentials_json").notNull().default("[]"),
  bio: text("bio").notNull().default(""),
  focusAreasJson: text("focus_areas_json").notNull().default("[]"),
  tier: text("tier").notNull().default("leadership"), // 'leadership' | 'associate'
  portraitUrl: text("portrait_url"),
  portraitAlt: text("portrait_alt"),
  portraitKey: text("portrait_key"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const enquiries = sqliteTable("enquiries", {
  id: text("id").primaryKey(),
  source: text("source").notNull().default("contact"), // 'contact' | 'scope-proposal'
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  organisation: text("organisation"),
  entityType: text("entity_type"),
  jurisdiction: text("jurisdiction"),
  service: text("service"),
  message: text("message").notNull(),
  ipHash: text("ip_hash"),
  emailStatus: text("email_status").notNull().default("pending"), // 'pending' | 'sent' | 'failed' | 'unconfigured'
  emailError: text("email_error"),
  createdAt: text("created_at").notNull(),
});

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey(),
  siteTitle: text("site_title").notNull().default("Méntämark Global Consulting"),
  siteDescription: text("site_description")
    .notNull()
    .default("UAE regulatory compliance, AML/CFT/CPF and risk advisory for FIs and DNFBPs."),
  contactRecipientEmail: text("contact_recipient_email").notNull().default("info@mentamark.com"),
  emailProvider: text("email_provider").notNull().default("disabled"),
  emailConfigEncrypted: text("email_config_encrypted"),
  storageProvider: text("storage_provider").notNull().default("local"),
  storageConfigEncrypted: text("storage_config_encrypted"),
  gtmId: text("gtm_id"),
  ga4Id: text("ga4_id"),
  googleVerification: text("google_verification"),
  bingVerification: text("bing_verification"),
  metaPixelId: text("meta_pixel_id"),
  mapEmbedUrl: text("map_embed_url"),
  socialLinkedin: text("social_linkedin"),
  socialX: text("social_x"),
  socialInstagram: text("social_instagram"),
  socialYoutube: text("social_youtube"),
  updatedAt: text("updated_at").notNull(),
});

export type AdminUserRow = typeof adminUsers.$inferSelect;
export type AdminSessionRow = typeof adminSessions.$inferSelect;
export type PostRow = typeof posts.$inferSelect;
export type GalleryItemRow = typeof galleryItems.$inferSelect;
export type TeamMemberRow = typeof teamMembers.$inferSelect;
export type EnquiryRow = typeof enquiries.$inferSelect;
export type SiteSettingsRow = typeof siteSettings.$inferSelect;
