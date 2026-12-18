import { z } from "zod";

/** Empty strings become null so optional IDs can be cleared. */
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z
    .preprocess(
      (v) =>
        typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v,
      schema.nullable(),
    )
    .optional()
    .transform((v) => v ?? null);

export const GTM_RE = /^GTM-[A-Z0-9]{4,10}$/;
export const GA4_RE = /^G-[A-Z0-9]{6,12}$/;
export const PIXEL_RE = /^\d{10,20}$/;
export const VERIFY_RE = /^[A-Za-z0-9_-]{10,100}$/;
export const MAPS_RE =
  /^https:\/\/www\.google\.com\/maps\/embed\?pb=[A-Za-z0-9!%.~:/?#@$&'()*+,;=_-]+$/;
export const HTTPS_URL_RE = /^https:\/\/[^\s<>"{}|\\^`[\]]+$/;

export const EMAIL_PROVIDER_VALUES = [
  "resend",
  "brevo",
  "zeptomail",
  "postmark",
  "mailgun",
  "webhook",
  "disabled",
] as const;

export const STORAGE_PROVIDER_VALUES = [
  "cloudinary",
  "r2",
  "imagekit",
  "s3",
  "local",
] as const;

export const siteSettingsSchema = z.object({
  site_title: z.string().trim().min(2).max(120),
  site_description: z.string().trim().min(10).max(300),
  gtm_id: optional(z.string().regex(GTM_RE, "Format: GTM-XXXXXXX")),
  ga4_id: optional(z.string().regex(GA4_RE, "Format: G-XXXXXXXXXX")),
  meta_pixel_id: optional(z.string().regex(PIXEL_RE, "Digits only")),
  bing_verification: optional(z.string().regex(VERIFY_RE, "Letters, numbers, - and _ only")),
  google_verification: optional(z.string().regex(VERIFY_RE, "Letters, numbers, - and _ only")),
  google_maps_embed_url: optional(
    z.string().max(2000).regex(MAPS_RE, "Must be a Google Maps embed URL"),
  ),
  contact_recipient_email: z.string().trim().email().max(120),
  social_linkedin: optional(z.string().max(300).regex(HTTPS_URL_RE, "Must be an https:// URL")),
  social_x: optional(z.string().max(300).regex(HTTPS_URL_RE, "Must be an https:// URL")),
  social_instagram: optional(z.string().max(300).regex(HTTPS_URL_RE, "Must be an https:// URL")),
  social_youtube: optional(z.string().max(300).regex(HTTPS_URL_RE, "Must be an https:// URL")),
  email_provider: z.enum(EMAIL_PROVIDER_VALUES).optional().default("disabled"),
  email_config: z.record(z.string(), z.string().max(500)).optional().default({}),
  storage_provider: z.enum(STORAGE_PROVIDER_VALUES).optional().default("local"),
  storage_config: z.record(z.string(), z.string().max(500)).optional().default({}),
});
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;

export const ENTITY_TYPES = [
  "Financial Institution",
  "DNFBP",
  "VASP / Fintech",
  "Other",
] as const;

export const JURISDICTIONS = [
  "UAE Mainland",
  "Commercial Free Zone",
  "DIFC",
  "ADGM",
  "GCC & Beyond",
] as const;

export const inquirySchema = z.object({
  source: z.enum(["contact", "scope-proposal"]).default("contact"),
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  company_name: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().email("Enter a valid email").max(160),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[+\d\s()-]*$/, "Enter a valid phone")
    .optional()
    .default(""),
  entity_type: z.enum(ENTITY_TYPES).optional(),
  jurisdiction: z.enum(JURISDICTIONS).optional(),
  service: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(4000),
  // Honeypot. Accepted by the schema so the server can drop it without tipping off the bot.
  website: z.string().max(500).optional().default(""),
  turnstile_token: z.string().max(4096).optional().default(""),
});
export type InquiryInput = z.input<typeof inquirySchema>;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
