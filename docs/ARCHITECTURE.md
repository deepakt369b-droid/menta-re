# Architecture

Méntämark Global Consulting site + CMS. Facts live in `src/lib/content.ts`; nothing on the site may invent stats or testimonials.

## Stack

| Layer | Technology |
|---|---|
| Framework | TanStack Start 1.x (SSR) on Vite 8, React 19 |
| Routing | TanStack Router file-based routes in `src/routes/` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), oklch tokens in `src/index.css` |
| Motion | GSAP 3 + ScrollTrigger + Lenis, all via `src/lib/motion.ts` data attributes |
| 3D | Three.js procedural globe (`src/components/site/MentamarkGlobe.tsx`), no model file required |
| Data | Supabase (Lovable Cloud) Postgres + RLS; Drizzle for DDL only |
| Deploy | Cloudflare Workers via `@lovable.dev/vite-tanstack-config` (nitro preset); no `wrangler.toml` |

## Request flow

1. Vite/nitro SSR renders the matched route. `head()` on each route emits meta, canonical and JSON-LD.
2. Client hydrates; `useScrollMotion` in `src/lib/motion.ts` attaches GSAP inside `gsap.matchMedia` so everything reverts under `prefers-reduced-motion`.
3. Public data reads go through server functions in `src/lib/public.functions.ts` (publishable Supabase client, RLS applies). Admin screens under `src/routes/_authenticated/` use the browser client with RLS; writes to settings use `src/lib/admin.functions.ts` with `requireSupabaseAuth`.

## Route tree

- Public: `/` (`index.tsx`), `/about`, `/contact`, `/gallery`, `/regulatory-landscape`, `/services` + `/services/$slug`, `/insights` + `/insights/$slug`, `/auth`, plus `robots.txt` and `sitemap.xml` server routes.
- Admin (SSR off, auth-gated): `/admin`, `/admin/gallery`, `/admin/inquiries`, `/admin/posts`, `/admin/settings`, `/admin/team`.

## Home page choreography

- `[data-globe-track]` in `src/routes/index.tsx` holds the hero, the regulators and, behind them, `HeroGlobe`: a sticky, screen-sized view (`.globe-stage` / `.globe-view`).
- One renderer in `MentamarkGlobe.tsx` draws the drifting background, the globe and the name band. `globePose` (`src/lib/globe-path.ts`) places the globe from how far the hero has scrolled; the scene step (`--p`) turns it. The starting place comes from the still picture, positioned in `styles.css`.
- Smoothing the whole canvas, or physically based lighting on the globe, halves the frame rate on Intel laptop graphics. The globe smooths its own outline in `globe-shaders.ts` and only the band strip is multisampled.
- `hero-globe-still.webp` (globe and glow, transparent, three globe radii wide) shows while loading, with reduced motion or data saver, without WebGL, and on software rendering. Re-render it if the globe shader changes.
- **Wordmark.** The ring is real geometry, not a texture. `src/components/site/wordmarkPaths.ts` holds Roboto Black glyph outlines (generated once, offline). `MentamarkGlobe.tsx` extrudes each glyph with `ExtrudeGeometry`, places the repeats on the orbit and merges everything into one mesh (`BufferGeometryUtils.mergeGeometries`). One draw call matters: 27 separate meshes halved the frame rate. The é accent and ä dots come from `wordmarkMarks.ts` (generated from the client's logo) and are coloured per vertex. The band is drawn into a strip of screen whose height `bandStrip` (`globe-path.ts`) measures from the letters; a fixed height cut them off.
- **Glass material.** `MeshPhysicalMaterial`. True refraction (`transmission`) is enabled only on desktop widths with a hardware GPU; mobile and software renderers get clearcoat plus alpha blending. The choice is made once at mount by reading the renderer string.

## Key invariants

- `three` and `gsap` are imported dynamically inside effects; never add `ssr.external`/`resolve.external` to `vite.config.ts` and never add compression there.
- Only `transform`, `opacity` and `clip-path` are animated.
- Scroll motion must revert on live reduced-motion changes (see `docs/SECURITY.md` for the parallel rule on CMS input).

Related: `docs/TDR.md` (spec-to-stack mapping), `docs/DATABASE.md`, `docs/API.md`, `docs/FEATURE-DEVELOPMENT.md`.
