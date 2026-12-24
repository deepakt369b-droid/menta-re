# Debugging

Known failure modes in this project and their fixes. Read before investigating symptoms from scratch.

## SSR crash: "Element type is invalid … got: undefined"

A component imported by a route resolves to `undefined` — usually a named import that the source module doesn't export (e.g. importing `WordReveal` from `Sections.tsx`, which only re-imports it), or importing `orgJsonLd` from `@/lib/seo` when it lives in `@/lib/content`. The HTML head still renders, so the page looks half-alive while the body fails.

**Fix:** check every named import in the route file against the module's actual exports; `grep -n "^export"` on the source file.

Related trap: `head()` returning `script:` instead of `scripts:`, or indexing `orgJsonLd["0"]` when it is a plain object.

## Globe appears twice after navigating away and back

`MentamarkGlobe` builds the Three.js scene asynchronously. Unmounting before the build finishes skipped cleanup, so the finished scene attached to a dead container and a second canvas stacked on return.

**Fix (in place):** a `disposed` flag checked when the async build resolves, cleanup returned on every code path (including the ResizeObserver wait), and leftover canvases removed before mounting. Regression test: navigate `/` → `/about` → `/` and count canvases (see `docs/TESTING-QA.md`).

## Scroll triggers stale after late mount

The globe mounts after layout settles; triggers measured before that are offset.

**Fix:** `ScrollTrigger.refresh()` fires once the scene mounts. If sampling shows the tween stuck at its end state on a fresh load, first check `scrollY` — the browser restores scroll position on reload, which is correct behaviour, not a bug.

## Wordmark invisible or clipped

- Invisible: `MeshBasicMaterial` needs `toneMapped: false` in the ACES-toned scene.
- Clipped at the frame edge: reduce the canvas font size or pull the camera back (`camera.position.z`); the ring radius is `GLOBE_RADIUS + ORBIT_OFFSET`.

## head() key mistakes

TanStack Start expects `scripts: [{ type: "application/ld+json", children: JSON.stringify(data) }]`. Using `script:` or embedding objects directly silently drops the JSON-LD.

## Pre-existing type errors (not yours, but loud)

- `admin.team.tsx`: Supabase row type vs `TeamMember[]` casts.
- `Contact.integration.test.tsx`, `seo.test.ts`: test type drift.
Confirm with `npx tsc --noEmit` filtered to the files you touched.

## Vite config red lines

Never add `ssr.external`, `resolve.external`, or compression plugins — see warnings in `vite.config.ts`; SSR entry is `src/server.ts`.

Related: `docs/ARCHITECTURE.md`, `docs/TESTING-QA.md`.

## Wordmark looks stamped, cut through, or has a line across a letter

Older builds painted the text on a canvas texture and stacked offset strokes to fake depth. Inside tight shapes (the bowl of the `a`, the dots of the `ä`) the stacked strokes overlapped the face and left a dark band. A baked texture also cannot show real glass.

**Fix (in place):** glyphs are real extruded geometry from font outlines. If the wordmark regresses, check that `wordmarkPaths.ts` is still imported and that `window.__globeStats.glyphs` reports 27 and `verts` about 50,000.

**Regenerating the outlines.** The generator is an offline script, not part of the build:

1. Get `Roboto-Black.ttf` (Roboto release archive) and `opentype.js` in a scratch folder outside the repo.
2. Read the font with `opentype.parse(...)` and call `glyph.getPath(0, 0, font.unitsPerEm)`. Omitting the third argument yields outlines 20× too small.
3. Normalise so cap height is 1, flip y (the path is y-down), and write `WORDMARK_GLYPHS` and `WORDMARK_WIDTH`.
4. Keep `adv` as the advance width and `x` as the running pen position.

**Measuring cost.** `window.__globeStats.frameMs` is a moving average of the CPU time of one `renderer.render` call. Frame rate read from `requestAnimationFrame` is unreliable on a loaded machine; trust `frameMs`.

## Inner-page hero hidden behind the header

Spacing classes only exist for the steps defined in `src/styles.css` (`--spacing-s1` to `--spacing-s10`). A class such as `pt-s11` silently renders with no padding, so the hero slides under the fixed 64px header. Check with `getComputedStyle(section).paddingTop`, and keep the hero's top padding written as `calc(Nrem + 64px)` in `PageHero.tsx`.

## Canonical URL missing from the page

TanStack's `head()` key is `links` (plural). `link: [...]` is accepted silently and renders nothing, so every page ships without a canonical. Check the server HTML: `curl -s localhost:8080/ | grep canonical`.

## Page briefly breaks while editing the globe

`MentamarkGlobe.tsx` is dynamically imported. A syntax error mid-edit shows as "Failed to reload" and "Failed to fetch dynamically imported module" in the console. Those entries stay in the console buffer; open a fresh browser session before judging whether the current build is clean.
