# Sprint 5 investigation report: live video bug pass

Date: 2026-12-17. Scope: diagnosis only. No source file was changed.

## Summary

Most of the reported symptoms are real, but several have a different cause from the one the sprint prompt assumes. Fixing the assumed cause would leave those broken.

| # | Reported | Finding | Status |
|---|---|---|---|
| 1 | Hero globe missing, desktop | Renders on a normal load. Goes empty in four specific conditions | Reproduced, conditional |
| 1 | Hero globe missing, mobile | The old fallback image was a faint wireframe, replaced in source at 17:11. The new image is still a different globe from desktop | Cause found, **not fixed** |
| 1 | Globe travel lost, desktop | The globe still travels, but at 6 to 8% opacity | Reproduced on `localhost:8081` |
| 2 | `/services` duplicate title, jumping layout | Two stacked components print the same title. Panel height varies by 331px on desktop and 629px on mobile | Reproduced |
| 3 | `/gallery` modal drifts | The modal does not move. The page scrolls behind it and later sections paint over it | Reproduced, different cause |
| 4 | `/insights` empty columns | 4 cards in a 3-column grid | Reproduced |
| 4 | Raw slug in breadcrumb | Breadcrumb already shows the article title | Not reproduced |
| 5 | Regulator bands do not overlap | Sticky overlap works. It is hard to see | Different cause |
| 6 | Jakarta word spacing squashed | Font file is intact. Its space glyph is narrow by design | Real, different cause |
| 6 | Service cards 3+1+4, card 4 faded | Grid is already an even 4x2. The fade matches a frame from the entrance stagger | Different cause |

Fix first: the globe failure paths and the gallery modal.

## Method and limits

- Tested the existing Node build (`.output`, built 17:16, newer than every source change) in headless Chrome on an Intel UHD 630 GPU, using a copy of the database.
- Baseline: `npx tsc --noEmit` exits 0. `npx vitest run` passes 113 of 113 tests.
- `video_1.mp4` was not found in the thread attachments or the folders searched. Findings come from the running site, not the recording.
- The interrupted run changed `hero-globe-static.webp` (17:11) and `src/routes/index.tsx` (17:12), so the current hero may differ from the one recorded.
- Neither production build was re-run. Safari and physical phones were not tested.

## Phase 1: hero globe

### Desktop

On a fresh load at 1440x900 the globe renders correctly: 550x550px, opacity 1, real pixels. It also survives scrolling down and back, resizing mid-page, and navigating away and back. The empty hero appears in these cases:

| Condition | Result | Cause |
|---|---|---|
| Page loads while already scrolled (reload, Back, or `/#credentials`), then jumps instantly to the top | Globe stuck at opacity 0.06 to 0.08. After reload or Back it also sits off the left edge (x = -75). After a reload it was still stuck 8 seconds later | `src/lib/motion.ts:371-447` |
| WebGL context lost | Empty until the context is restored, then the globe returns almost black | No `webglcontextlost` handler in `MentamarkGlobe.tsx` |
| WebGL unavailable | Permanently empty | `mountScene(el).then(...)` at `MentamarkGlobe.tsx:504` has no `.catch` |
| Globe chunk fails to download | The whole home page is replaced by "This page didn't load" | `index.tsx:99` has `Suspense` but no error boundary |

There is also a gap on every desktop load. The static image is removed when the globe code arrives, not when the globe first draws. That left the area empty for about 1.5 seconds in a run with three browsers sharing the GPU.

**Stuck globe, likely mechanism.** Several scroll tweens animate the same element's opacity and position, with `immediateRender: false` and `invalidateOnRefresh: true`. When they are created mid-page, they appear to record the dimmed state as their starting point. Fresh loads recover from the same jump, which supports this. Wheel scrolling, the Home key and the Back to top button all recovered after a reload, so this is **not proven to be what the video shows**.

**Ruled out.** WebGL slot contention: the globe has priority 100 and got its slot in every run. Stacking: the overlay is `z-20`, above the hero shader.

**Fix**
1. Keep `StaticHeroGlobe` mounted underneath and hide it only after the first successful frame.
2. On rejection, context loss or a refused slot, dispose the scene, release the slot and show the static image again.
3. Wrap the lazy globe in a local error boundary that renders the static image.
4. Drive the globe from one timeline with explicit `fromTo` values, so its hero state never depends on where the page loaded.

### Mobile

Below 1024px the hero never uses WebGL. It shows `hero-globe-static.webp`. A capture at 17:09 shows the previous file was a thin, low-contrast wireframe. The current file is a solid silver globe, and it loaded at its full 640x640 size at every width tested:

| Viewport | Globe size | Top edge | Fold |
|---|---|---|---|
| 375x812 | 280px | 538px | 812px |
| 390x844 | 280px | 538px | 844px |
| 430x932 | 280px | 480px | 932px |
| 768x1024 | 360px | 479px | 1024px |

- **`dist/` still contains the old wireframe file (14:34). Rebuild before any Cloudflare deploy.**
- **Mobile does not show the desktop globe.** The committed version mounted the live 3D globe on mobile. The uncommitted `index.tsx` shows only the static image, which is a different design with no wordmark. Mounting the live globe on the running site rendered correctly in emulated 390x844 and 768x1024 views. Use it on mobile, and regenerate the fallback image from the real globe. (This replaces earlier advice in this report to keep the static image.)
- At 375px the image ends 6px below the fold, and its box overlaps the WhatsApp button.

### Desktop travel

Added after a follow-up check on `localhost:8081` at 1440x900. The globe moves from the hero (x = 1035) to the left dock (x = 129) and then the right dock (x = 1215), but its opacity drops to 0.21 by 500px of scroll and 0.08 at both docks.

- **Cause.** `motion.ts` sets 0.06 and 0.08 explicitly. The overlay is `z-20`, above the content, so a stronger globe would cover text. The values date from the first commit, although the code comment says "restore full strength".
- **Tested in the browser only.** At `z-index: 5` and 90% opacity, the globe passes behind the cards and is clearly visible. It also crosses behind three headings.
- **Fix.** Move the overlay behind the content, raise the opacity, and reroute the path so it avoids uncarded text.

## Phase 2: /services

- **Duplicate title.** `ServiceCinemaStage.tsx:187` prints the title as `h1` and line 278 prints it again as `h2`. The category tag and the proposal button are also duplicated.
- **Headline lost on tab change.** The tab rail starts at 740px in a 900px viewport and the panel at 819px. `handleSelectService` never adjusts scroll, so a user reading the panel has the headline about 390 to 420px above the screen.
- **Height jump.** The stage is fixed at 600px but the panel is not.

| Viewport | Shortest panel | Tallest panel | Difference |
|---|---|---|---|
| 1440px | 547px (Internal Audit) | 878px (Remediation) | 331px |
| 375px | 1,001px (Internal Audit) | 1,630px (Remediation) | 629px |

  Layout shift totalled 0.476 across eight scripted tab changes on desktop. Scripted clicks count shifts that browsers exclude after real clicks, so use this for comparison only.
- **Weak crest.** The light exists but is faint: about rgb(52, 50, 76) at top centre. The mask fades it early, and the shader limits its gold to the upper right (`SilkShaderCanvas.tsx:103`). Raising opacity alone will not centre it.
- **Accessibility gap.** The tabs have no matching `tabpanel`.
- **Working, keep as is.** `#service-02` and `#service-05` select the right service, and the `#service-02` disclaimer is present.

**Fix.** Merge into one component with one `h1`. Put the tabs directly under the headline. Stack all panels in one grid cell so the tallest sets the height. On mobile, reserving 1,630px would leave a large gap under short panels, so collapse secondary content there or accept some movement.

**Decision needed.** "Full discipline specification" links to the `/services/$slug` pages; it is not a duplicate toggle. Keep one quiet link, or those pages lose their link from this showcase.

## Phase 3: /gallery

### Modal

The dialog stayed at `top: 0` in every test, and no ancestor has a transform or filter. Two separate faults combine:

1. **The page scrolls behind it.** `DetailDrawer.tsx:60` sets `overflow: hidden` on `body`. `styles.css:184-187` sets `overflow-x: clip` on `html`, so the `body` value no longer reaches the viewport. Wheel input moved the page 800px on desktop and 200px on mobile.
2. **Page content covers it.** The dialog's `z-[60]` is trapped inside the `z-10` section and the `isolate` wrapper in `gallery.tsx:133`. The header (`z-50`), the closing banner and the footer all paint over it.

**Locking `html` and `body` is not enough on desktop.** With `html { overflow: hidden }` added, the page still moved 450px. The likely reason is the Lenis smooth-scroll library, which sets the scroll position itself. Wheel input over the modal panel also scrolled the page rather than the panel.

**Fix.** Portal to `document.body` at `z-[100]`, lock `html`, and stop and restart Lenis. Lenis is private to `useLenis()` in `motion.ts`, so it needs a small shared stop/start function. Add `data-lenis-prevent` to the scrolling panel.

`ScopeProposalModal.tsx:24` uses the same `body`-only lock, so it should share the fix. This was found by reading the code and was not run.

### Coverflow

- `CoverflowCard.tsx:81` renders title, caption and tags on every card, and the centre card covers part of its neighbours. Show that block only when `isActive`.
- The `1 / 8` readout is at `CoverflowStage.tsx:79`. Keep a visually hidden status for screen readers.

## Phase 4: /insights

- **Empty columns.** `InsightsMasonry.tsx:174` always uses three columns on desktop. Four articles leave two empty columns in row 2. Row 1 is also uneven, at 770, 579 and 675px.
- **The proposed rule still fails for 5 articles.** Two columns leave one orphan. For odd counts below 6, make the first card span the full row. Above 6, counts not divisible by 3 also leave gaps.
- **Filter bar.** Confirmed at lines 138 to 171. If it stays, base the column rule on the filtered count.
- **Breadcrumb.** All four article pages show the readable title, because `insights.$slug.tsx:278` passes `article.title`. The recording may show an older build. Only truncation is missing: at 375px it wraps to two lines.
- **`insight-02.jpg`.** Confirmed, and worse than reported. It is a photography contract with "Signatures" and "Photographer's Signature" legible. Article pages use it too. Update the alt text in `InsightsMasonry.tsx:18` with the replacement.

## Phase 5: regulator bands

Sticky positioning works on both pages, at all five viewport sizes tested on `/uae-regulators` and at 1440x900 on Home. Every ancestor uses `overflow-x: clip`, not `hidden`. Bands cover 86% to 100% of the one before. The effect is hard to see for these reasons:

| | Regulator bands (Home) | Engagement deck |
|---|---|---|
| Card against background | Both `#0C1440` | White on pale blue |
| Card height, desktop | 342px | 470px |
| First card stays pinned for | About 680px of scroll | About 1,960px of scroll |
| Smallest scale | 0.97 (0.955 on `/uae-regulators`) | 0.90 |

**Fix.** Give each band a lighter surface than the section and a brighter top edge, raise the height to about 460px, and shrink covered bands to 0.94. Keep the existing check that unpins bands too tall for the screen. Changing the `sticky` or `overflow` rules will not help.

## Phase 6: typography and home page

- **Plus Jakarta Sans.** Loaded correctly. Body text has `letter-spacing: normal` and `word-spacing: 0px`. The space is 0.170em wide at weight 400, identical to the upstream Google Fonts file, against 0.248em for Roboto. Replacing the font file will not help. Add `word-spacing` of about 0.05em to 0.07em wherever `font-jakarta` is used.
- **Service cards.** Entrance delays run from 120ms to 435ms. One mid-animation sample read 0.97, 0.91, 0.82, 0.67, 0.44, 0.07, 0, 0, which matches the reported look. All eight cards reach full opacity. The same delays also apply to hover, so later cards respond late. Use one short reveal and clear the delay afterwards.
- **Team carousel.** The fourth card starts at 1319px and the visible area ends at 1312px, so nothing peeks. Reduce the card width from 31.5% to about 29%. A 2px progress line already exists.
- **Viju C. A. portrait.** The background is lighter: corner brightness is 209 and 188, against 128 to 155 for the other three. A CSS vignette is enough.
- **FAQ icons.** These are 16px grey chevrons, not `+`/`×`. The rotation snaps because the unlayered `.nicon` rule (`styles.css:352`) overrides the transition.
- **WhatsApp button.** It covered text in 32 of 52 scroll positions at 390px, 11 of 41 at 1280px and none at 1440px. **Moving it to bottom right puts it on top of the Back to top button** (`BackToTop.tsx:24`, `bottom-5 right-5`, `z-[70]`). Stack the two.

## Other defects found

- `motion.ts:452` appears to remove the globe's resize listener immediately after adding it. The cleanup needs to be returned from the callback, as line 81 does. Found by reading.
- Clicking the logo while scrolled down the home page does not return to the top.

## Tests that will need updating

- `GalleryPage.test.tsx:22-55` expects the `1 / 8` status. It should keep passing if the status is only visually hidden.
- `InsightsPage.test.tsx:91` expects the filter tabs.

All 113 tests pass with these bugs present, so the suite does not protect against them. Add browser checks for the globe failure cases, modal scroll lock and modal stacking.

## Recommended order

1. Globe fallbacks and scroll state.
2. Gallery portal, shared scroll lock and Lenis control.
3. `/services` rebuild, the largest change.
4. Insights grid and replacement image.
5. Regulator band contrast and height.
6. Word spacing, cards, carousel, FAQ, and the stacked WhatsApp and Back to top buttons.
7. Type check, tests, both production builds, then browser checks on the new build.

## Decisions made

1. Keep one link to each `/services/$slug` page.
2. Remove the insights filter bar.
3. Replace `insight-02.jpg` with a licensed, text-free photo, preferably one already in the repo.

The implementation prompt is in `docs/SPRINT-5-PROMPT.md`.
