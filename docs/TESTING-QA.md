# Testing & QA

## Stack

- Vitest 4 + jsdom + Testing Library. Config: `vitest.config.ts` (globals on, setup `src/test/setup.ts`, include `src/**/*.{test,spec}.{ts,tsx}`, `@` alias).
- `npm test` → `vitest run`; `npm run test:watch` → `vitest`.

## Test files

| File | Covers |
|---|---|
| `src/test/template-tells.test.ts` | Rejected template styling, heading font, wipe and reduced-motion CSS |
| `src/lib/scene.test.tsx`, `src/components/scenes/scenes.test.tsx` | Scroll position maths, pinned and unpinned scenes, phone layouts, and that the script and stylesheet share one set of conditions |
| `src/router.test.ts` | Early scrolling is kept when the page finishes loading |
| `src/components/site/PhotoChapter.test.tsx` | Photo chapters and the inner-page hero |
| `src/test/app-routing.test.tsx` | Route resolution |
| `src/components/site/Home.test.tsx` | Home page render |
| `src/components/site/Contact.integration.test.tsx` | Contact form flow |
| `src/components/site/FAQ.test.tsx` | FAQ accordion |
| `src/components/site/KeyFigures.test.tsx` | Proof-point cards |
| `src/components/site/SiteHeader.test.tsx` | Header/nav |
| `src/lib/motion.test.tsx` | Motion data-attribute wiring |
| `src/lib/seo.test.ts` | `pageMeta` output |
| `src/lib/utils.test.ts`, `src/lib/validation.test.ts` | Helpers and schemas |

Current state (7 Dec 2026): 10 files, 41 tests, all passing. Type check still reports errors in `admin.team.tsx` and `listTeam` (`team_members` is missing from the generated Supabase types).

## Browser QA (agent-browser, value-based)

Checklist used for every motion/content change:

1. Routes return 200: `/`, `/about`, `/contact`, `/regulatory-landscape`, `/services/<slug>`.
2. `document.querySelectorAll('[data-globe] canvas').length === 1` after `/` → `/about` → `/` (double-mount regression).
3. Globe path at 1024, 1280 and 1920px: from scroll 0 until the dock is centred, the globe never overlaps text going down or up, stays at opacity 1 and rests in `[data-globe-slot="dock"]`; below 1024px its wrapper has no transform, and on upright phones it stays under the header while the authority names pass beneath it.
4. Globe cost: `window.__globeStats` → `glyphs: 27`, `verts: ~50000`, `frameMs` under 3.
5. Phones at 320x568, 360x640 and 390x844: scroll the whole home page. In every scene the title, links and register fit the screen, one step is reachable by keyboard at a time, and the photo or portrait changes with the text.
6. Console: open a fresh browser session first; the buffer keeps old errors.
7. Canonical: `curl -s localhost:8080/<route> | grep canonical` must return one link on every public route.
4. Console free of errors (TanStack code-split warnings are noise, not errors).
5. Headings/text read via `innerText` — no screenshots.

## Accessibility

- `prefers-reduced-motion`: all GSAP work sits inside `gsap.matchMedia` and reverts on live changes; the globe keeps a slow idle spin only.
- The globe slots are `pointer-events-none` / `aria-hidden`; the globe passes over section backgrounds, never over text.
- Accordion buttons expose `aria-expanded`.

## Manual pass

- Safari/WebKit: `docs/SCROLL-VERIFICATION.md` holds the 30-point QA log. Real macOS/iOS Safari checks for the sticky overlay are still pending (see `roadmap.md`).

Related: `docs/DEBUGGING.md`, `docs/MCP.md`.
