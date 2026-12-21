# Mentamark Global Consulting — Deployment & Operations Runbook

Zero-Supabase dual-runtime deployment guide for **Homedroid (Node/Alpine staging/self-hosting)** and **Cloudflare Free (Pages + D1 production)**.

---

## 1. Runtime Requirements

- **Node.js:** `>= 22.13.0` required on Homedroid / local machines for unflagged `node:sqlite` support.
- **Database:** Drizzle ORM SQLite schema (`src/lib/db/schema.ts`), automatically selecting:
  - **Cloudflare D1** when `env.DB` binding is present (`cloudflare-pages` preset).
  - **Local SQLite** (`DATABASE_PATH`, defaulting to `./data/mentamark.db`) on Node / Homedroid (`NITRO_PRESET=node-server`).
- **Git Repository:** `https://github.com/deepakt369b-droid/mentamatk.git`

---

## 2. Environment Variables & Secrets

Copy [`.env.example`](../.env.example) to `.env` for Homedroid/local dev (never commit `.env`):

| Variable | Required | Target | Description |
|---|---|---|---|
| `DATABASE_PATH` | Homedroid | `./data/mentamark.db` | Local SQLite database file path |
| `LOCAL_UPLOAD_DIR` | Homedroid | `./data/uploads` | Local upload directory when using `local` storage provider |
| `SETTINGS_ENCRYPTION_KEY` | **Both** | `>= 32 chars` | Server-only AES-256-GCM key encrypting CMS storage/email secrets |
| `IP_HASH_SALT` | **Both** | Random secret string | Salt for privacy-safe enquiry IP rate-limiting |
| `ADMIN_BOOTSTRAP_TOKEN` | Bootstrap only | Random secret token | Optional header guard if bootstrapping first admin when `admin_users` is empty |
| `ALLOW_INSECURE_LOCAL_COOKIE` | Local HTTP only | `true` (dev) / `false` (HTTPS) | Set `false` behind HTTPS reverse proxy or Cloudflare |
| `VITE_TURNSTILE_SITE_KEY` | Recommended | Public site key | Cloudflare Turnstile widget key |
| `TURNSTILE_SECRET_KEY` | Recommended | Secret key | Cloudflare Turnstile server verification key |
| `RESEND_API_KEY` | Optional env override | Secret key | Optional fallback Resend API key (or configure via CMS Settings) |
| `ENQUIRY_FROM_EMAIL` | Optional | Verified sender | Default sender address for outbound enquiry notifications |
| `ENQUIRY_RECIPIENT_EMAIL` | Optional | `info@mentamark.com` | Default enquiry inbox recipient |

---

## 3. Deploying on Homedroid (Node 22+ / Alpine Linux)

1. **Pull latest code and install dependencies:**
   ```bash
   git pull origin main
   npm ci
   ```
2. **Apply SQLite migrations (`drizzle/migrations_sqlite/`):**
   ```bash
   npm run db:migrate
   ```
3. **Seed initial admin user (one-time; no public registration exists):**
   ```bash
   ADMIN_SEED_EMAIL="admin@mentamark.com" ADMIN_SEED_PASSWORD="your-strong-password-12plus" npm run admin:seed
   ```
4. **Build the Node SSR bundle (`NITRO_PRESET=node-server`):**
   ```bash
   npm run build:homedroid
   # On Windows PowerShell:
   # $env:NITRO_PRESET="node-server"; npx vite build
   ```
5. **Start the production Node server:**
   ```bash
   npm run start:homedroid
   ```
   - `start:homedroid` checks `process.versions.node >= 22.13.0` and binds `.output/server/index.mjs` on `HOST=0.0.0.0 PORT=3000` by default (override with `HOST=127.0.0.1` when running strictly behind a local reverse proxy).
   - Always stop the running server before running `npm run build:homedroid` (or rebuild into a separate release folder) so a live process does not hit `MODULE_NOT_FOUND` / `ENOENT` on replaced `.output/` chunks.
   - Before switching production traffic to Cloudflare Workers, change the **Media Storage Provider** in `/admin/settings` from `Local Disk` to **Cloudflare R2**, **Cloudinary**, **ImageKit**, or **S3-Compatible**.

---

## 4. Deploying on Cloudflare Free (Pages + D1)

1. **Create D1 database:**
   ```bash
   npx wrangler d1 create mentamark-db
   ```
2. **Set `database_id` in [`wrangler.toml`](../wrangler.toml):**
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "mentamark-db"
   database_id = "<YOUR_D1_DATABASE_ID>"
   migrations_dir = "drizzle/migrations_sqlite"
   ```
3. **Apply D1 migrations remotely:**
   ```bash
   npx wrangler d1 migrations apply mentamark-db --remote
   ```
4. **Seed admin user into remote D1 (or via `/api/auth/bootstrap` guarded by `ADMIN_BOOTSTRAP_TOKEN` while `COUNT(admin_users) === 0`).**
5. **Configure Cloudflare Pages / Worker secrets:**
   ```bash
   npx wrangler pages secret put SETTINGS_ENCRYPTION_KEY --project-name=mentamark
   npx wrangler pages secret put IP_HASH_SALT --project-name=mentamark
   # Optional:
   npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name=mentamark
   npx wrangler pages secret put RESEND_API_KEY --project-name=mentamark
   ```
6. **Build & deploy (`cloudflare-pages` preset is default):**
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name=mentamark
   ```
7. **Configure CMS Cloud Providers (`/admin/settings`):**
   - **Media Storage Dropdown:** Choose `Cloudflare R2` (native `MEDIA_BUCKET` binding or S3 API keys), `Cloudinary`, `ImageKit`, or `S3-Compatible`. Test with **"Test storage connection"**.
   - **Email Provider Dropdown:** Choose `Resend`, `Brevo`, `ZeptoMail`, `Postmark`, `Mailgun`, or `Custom Webhook`. Test with **"Send test email"**.

---

## 5. Swapping Placeholder Images & Media Assets

Placeholder images sit cleanly under `public/images/placeholders/` and are wired behind typed `ImageSlot` contracts (or overridden directly in `/admin`):

| Section / Route | Local Placeholder File(s) | CMS Override Table / Screen |
|---|---|---|
| UAE Regulators bands (`/` & `/uae-regulators`) | `public/images/placeholders/regulators-financial.webp`<br>`public/images/placeholders/regulators-dnfbp.webp`<br>`public/images/placeholders/regulators-federal.webp`<br>`public/images/placeholders/regulators-sectors.webp` | Code `MATRIX_META` / `SECTORS_BAND_IMAGE` |
| Services shaded visuals (`/services`, `/services/$slug`) | `public/images/services/*.webp` (8 files, one per discipline) | Code `ServicesDossierData.ts` |
| Gallery Coverflow Deck (`/gallery`) | `public/images/placeholders/gallery-01.webp` … `gallery-08.webp` | `/admin/gallery` (`gallery_items`) |
| Insights Masonry Grid (`/insights`) | `public/images/placeholders/insight-01.webp` … `insight-04.webp` | `/admin/posts` (`posts.cover_url`) |
| Team Portraits (`/` & `/about`) | Leaders: transparent cutouts `public/images/team/<slug>.webp` (640x800); Chaudhry Zayed and the associates currently use stock placeholder cutouts (`chaudhry-zayed`, `aslesha-a`, `reeja-abraham`, `anju-francis`) to be replaced with real photos; members with no image at all render the faceted crest when `portrait_url` is null | `/admin/team` (`team_members.portrait_url`) |
| Hero Mobile Static Globe | `public/images/hero-globe-static.webp` | Static hero asset |
| Social Share Cards (`1200×630`) | `public/images/og/og-{home,services,regulators,about,insights,gallery,contact}.jpg` | Static route `head()` / CMS post cover |
