<anthropic_prompt_pyramid version="3.0" mode="EXECUTION_SPRINT_5" project="Mentamark Global Consulting: globe parity, globe travel and live bug fixes">

<role_and_objective>
You are a principal frontend, WebGL and motion engineer working in `C:\Users\DK\Desktop\Template 2` (TanStack Start, React 19, Three.js, GSAP ScrollTrigger, Lenis, Tailwind v4).

Fix the items below and prove each one in a real browser. The two that matter most to the client:

1. **Mobile must show the same globe as desktop**: the live silver `MentamarkGlobe` with the orbiting "Mentamark" wordmark. It currently shows a different, static globe picture.
2. **The desktop globe must visibly travel down the page again.** It still moves today, but at 6 to 8% opacity, so nobody can see it.

The causes are already diagnosed in `docs/INVESTIGATION-SPRINT-5.md`. Trust its measurements, but confirm line numbers before editing because the code may have moved.
</role_and_objective>

<before_you_start>
1. Read `AGENTS.md`, `docs/MEMORY.md` and `docs/INVESTIGATION-SPRINT-5.md`.
2. Run `git status`. The tree has many uncommitted changes that are not yours. Never reset, stash, restore or overwrite them. Do not commit, push or deploy.
3. The user's dev server runs on `http://localhost:8081`. Use it. Do not stop it.
4. Invoke the skills below before editing any code.
</before_you_start>

<skills>
Invoke each with the Skill tool. If one is missing, say so and continue. Where a skill conflicts with this prompt, this prompt wins.

| Skill | When | Use it for |
|---|---|---|
| `/systematic-debugging` | First | Reproduce each globe and modal fault before changing it |
| `/hallmark` | Before editing | Visual direction for the existing navy, gold and silver identity. No rebrand |
| `/unslop-anything` | Before editing | Find and remove template-looking UI in the files you touch |
| `/make-interfaces-feel-better` | Before editing | Spacing, motion, icons, hit areas |
| `/seo-content-brief` | Before editing | Heading structure for `/services` and `/insights` |
| `/seo-content` | Before editing | Check headings, alt text and breadcrumb text. Never invent facts |
| `/accessibility` | Phases 3 and 4 | Tabs, dialog focus, reduced motion |
| `/tdd-workflow` | Phases 1 to 6 | Write the failing test first where a unit test can show the fault |
| `/verification-loop` | Last | Final type check, tests, builds and diff review |
</skills>

<hard_constraints>
- **Do not change:** `SiteHeader.tsx`, `SiteFooter.tsx`, `/privacy`, `/terms`, the Engagement card deck's layout, cards and Lottie animations, or any security, Cloudflare, Homedroid, database, auth, storage or email code.
- Scroll motion goes only through `src/lib/motion.ts` data attributes or `MotionPrimitives.tsx`. Animate transform, opacity and clip-path only. Never rotate the globe container on scroll.
- All motion must revert when the user switches on reduced motion mid-visit.
- Company facts come only from `src/lib/content.ts`. Never invent statistics, names or testimonials.
- Emit complete code. Never leave `// ... existing code` placeholders.
- Do not weaken or delete a test to make it pass. Change one only where this prompt changes the behaviour it checks.
</hard_constraints>

<decisions_already_made>
1. Keep one quiet text link from each service to its `/services/$slug` page.
2. Remove the `/insights` filter bar. Keep categories as plain tags on the cards.
3. Replace `insight-02.jpg` with a text-free photo. Prefer a suitable image already in `public/images`. Otherwise use a photo whose licence allows commercial use, and record its source and licence in `docs/MEMORY.md`. If you can do neither, leave the file and report it.
4. Mobile uses the live 3D globe, not a static image.
</decisions_already_made>

<phases>

<phase id="1" priority="P0" name="Same globe on mobile and desktop, never an empty hero">
**Cause.** The committed version mounted the live globe below 1024px. The uncommitted `src/routes/index.tsx` now renders only `StaticHeroGlobe` there. `hero-globe-static.webp` is a different design: a relief globe showing Africa, with no wordmark.

**Proof it works.** Mounting the real `MentamarkGlobe` on the running site in emulated phone (390x844) and tablet (768x1024) views rendered it correctly with no errors. It has not been tested on a physical phone.

1. Mount `MentamarkGlobe` at every width. Below 1024px it goes in the `[data-globe-mobile]` slot, at 1024px and above in `[data-globe-overlay]`. Mount only one at a time.
2. Keep its existing lighter mobile settings: pixel ratio capped at 1.25, fewer segments, `low-power`, paused when off screen.
3. Size the mobile slot by what is visible. The wordmark ring makes the sphere smaller than its box: a 280px box gives a sphere of only about 195px. Aim for a sphere of 240 to 270px at 375 to 430px wide, and 320 to 360px at 768px. The ring must not be clipped or cause sideways scrolling.
4. **Regenerate `hero-globe-static.webp` from the real globe**: a transparent capture of `MentamarkGlobe`, wordmark readable, framed at the same scale as the live canvas. The swap from image to live globe must not jump in size or position.
5. Use the static image only as a fallback: while loading, with reduced motion, with data saver, or when WebGL fails.
6. Keep the image visible until the live globe has drawn its first real frame, then cross-fade. Do not swap on component load.
7. Handle every failure by disposing the scene, releasing the WebGL slot and showing the image again: no WebGL, `mountScene` rejecting (no `.catch` today), slot refused or evicted, and `webglcontextlost`. After `webglcontextrestored`, rebuild the scene once; today it comes back almost black.
8. Wrap the lazy globe in its own error boundary that shows the image. Today a failed download replaces the whole home page with an error.
9. In `Home.test.tsx`, replace the assertion that mobile must not mount WebGL. Assert that the globe mounts on mobile and desktop, and that reduced motion and data saver get the image.
</phase>

<phase id="2" priority="P0" name="Bring back the visible globe travel on desktop">
**Cause.** `useGlobeJourney` in `src/lib/motion.ts` still moves the globe, but fades it to 0.06 over the credentials and 0.08 at both docks. The overlay is `z-20`, above the page content, so a stronger globe would cover text. These values date from the first commit, although the code comment says "restore full strength".

Measured at 1440x900 today:

| Scroll | Opacity | Globe centre x | Section |
|---|---|---|---|
| 0 | 1.00 | 1035 | Hero |
| 500 | 0.21 | 1059 | Credentials |
| 1000 | 0.11 | 561 | Crossing to the left |
| 1500 | 0.08 | 129 | Services dock, left |
| 2250 to 4250 | 0.08 | 1215 | Engagement dock, right |
| 4750 | 0 | 1215 | Faded out |

**Tested direction.** Setting the overlay to `z-index: 5` put the globe above the silk background but behind the cards and text. At 90% opacity it looked right passing behind the cards. It also crossed behind three headings and hurt their legibility, so raising opacity alone is not enough. The path has to change too.

1. Put the overlay between the backdrop (`z-0`) and the section content (`z-10`). Check the hero: the globe must stay above `MinimalHeroShader`.
2. Rebuild the journey as **one** scrubbed timeline with explicit `fromTo` start and end values. Remove the separate tweens that compete for the same element.
3. Use this path as the starting point, then tune it by eye:

| Stage | Position | Scale | Opacity |
|---|---|---|---|
| Hero | Right, as now | 1.0 | 1.0 |
| Credentials heading | Drifts to the right edge, clear of the heading | about 0.6 | 0.9 or more |
| Credentials cards | Crosses right to left **behind the cards** | about 0.65 | 0.9 or more |
| Services | Left margin, emerging from behind the cards | 0.72 | 0.85 or more |
| Gap after the services cards | Crosses left to right before the engagement heading arrives | about 0.75 | 0.85 or more |
| Engagement deck | Right margin, emerging from behind the deck | 0.78 | 0.85 or more |
| End of engagement | Fades out before the regulator bands | 0.78 | 0 |

4. **Legibility rule.** The visible globe, including its wordmark ring, must never sit behind text that is not on an opaque card. If no clear path exists at some width, move it further into the margin so it peeks in from the screen edge. Only as a last resort dim it to 0.12 or less, and only while that text passes.
5. Take positions from the dock markers and card edges, recalculated on refresh and resize. Do not hard-code 1440px values. Check 1024, 1280, 1440 and 1920px.
6. Keep the scroll-speed spin boost. Movement should feel continuous, with no jumps or opacity snaps.
7. **State must depend only on scroll position.** Today, if the page loads already scrolled (reload, Back, or `/#credentials`) and then jumps to the top, the globe sticks at 0.06 to 0.08 opacity. After reload or Back it also sits off the left edge. Fix this.
8. Fix the resize listener near `motion.ts:452`, which appears to be removed as soon as it is added. Return the cleanup from the callback.
9. Refresh ScrollTrigger after the lazy engagement section loads, so its late height does not shift the docks.
10. Below 1024px there is no page-wide travel. The globe stays in the hero and keeps spinning.
</phase>

<phase id="3" priority="P0" name="/services: one showcase, stable height">
**Cause.** `ServiceCinemaStage.tsx` prints the title as `h1` (line 187) and again as `h2` (line 278). Panel heights range from 547 to 878px on desktop and 1,001 to 1,630px at 375px.

1. Merge the two blocks into one showcase with one `h1`, one category label and one proposal button.
2. Put the service tabs directly under the headline: plain text, gold underline, at least 44px tall, arrow-key support, and a matching `tabpanel` for each tab.
3. On desktop, stack all panels in one grid cell so the tallest sets the height. Hide inactive panels from keyboard and screen readers.
4. On mobile, collapse secondary content so short panels do not leave a large gap. Do not reserve 1,630px.
5. On tab change, scroll to the top of the showcase only if the user is below its headline. Respect reduced motion.
6. Lay out deliverables, sectors, cadence and the service-specific visuals in columns with hairline dividers, not a boxed table.
7. Make the light crest clearly visible at top centre. The shader limits its gold to the upper right (`SilkShaderCanvas.tsx:103`) and the mask fades it early, so raising opacity alone will not work. Do not change how the shader looks on other pages.
8. Keep `#service-01` to `#service-08` links, the `#service-02` disclaimer and the proposal form's pre-selection.
</phase>

<phase id="4" priority="P0" name="/gallery: modal and side cards">
**Cause.** The modal does not move. The page scrolls behind it, because `overflow: hidden` on `body` has no effect while `html` has `overflow-x: clip`. The header, closing banner and footer also paint over it, because its `z-[60]` is trapped inside a lower stacking context.

1. Portal `DetailDrawer` to `document.body` at `z-[100]`, safe for server rendering.
2. Write one shared scroll lock that locks `html` and `body`, compensates for the scrollbar width, and stops and restarts Lenis. Locking CSS alone still let the page move 450px on desktop. Lenis is private to `useLenis()`, so expose a small stop and start function from `motion.ts`.
3. Add `data-lenis-prevent` to the modal's scrolling panel. The wheel must scroll the panel, not the page.
4. Use the same lock in `ScopeProposalModal.tsx`.
5. Keep the focus trap, Escape, backdrop click, and focus returning to the trigger.
6. In `CoverflowCard.tsx`, show title, caption and tags only on the active card. Make the `1 / 8` text in `CoverflowStage.tsx` visually hidden but available to screen readers.
</phase>

<phase id="5" priority="P1" name="/insights: grid, breadcrumb, photo">
1. Remove the filter bar and update `InsightsPage.test.tsx`.
2. No row may have empty columns, for any article count:

| Articles | Desktop layout |
|---|---|
| 1 | One full-width card |
| 2 or 4 | Two columns |
| 3 | Three columns |
| 5 | First card full width, then two columns |
| 6 or more | Three columns. If one is left over, the first card spans the full row. If two are left over, the first two share the top row equally |

3. Give cards in the same row equal heights.
4. The breadcrumb already shows the article title. Only add one-line truncation: `max-w-[260px]`, and `sm:max-w-[420px]`.
5. Replace `public/images/placeholders/insight-02.jpg` as decided above, and update its alt text in `InsightsMasonry.tsx:18`. Article pages use the same file.
</phase>

<phase id="6" priority="P1" name="Regulator bands, type and home page details">
1. **Regulator bands** (`CinematicRegulatorBands.tsx`, on `/` and `/uae-regulators`). The sticky overlap already works, so do not rewrite it. It is hard to see because the bands match their `#0C1440` background. Give each band a lighter navy surface, a brighter top edge and an 18px top radius. Raise desktop height to about 460px and shrink covered bands to 0.94. Keep the check that unpins bands too tall for the screen.
2. **Plus Jakarta Sans.** The font file is fine; its space is narrow by design. Add `word-spacing` of 0.05 to 0.07em wherever `font-jakarta` is used, in one place in `styles.css`. Do not replace the font.
3. **Service cards.** The grid is already 4x2. The "faded" card is a slow staggered entrance. Use one short reveal with a total stagger of at most 150ms, then clear the delay so hover responds at once.
4. **Team carousel.** Reduce the desktop card width from 31.5% to about 29% so the fourth card peeks in. Keep the existing progress line and the flip behaviour.
5. **Viju C. A. portrait.** Add a CSS vignette so its light background matches the other portraits. Do not edit the photo.
6. **FAQ icons.** Use an 18px plus in `#1E2A68` that rotates to a cross when open. The unlayered `.nicon` rule (`styles.css:352`) currently cancels the transition.
7. **WhatsApp button.** Move it to bottom right. The Back to top button already sits there, so stack Back to top above it with at least a 12px gap. Keep WhatsApp hidden while a modal is open. Neither may cover the mobile globe or the hero buttons.
</phase>

</phases>

<verification>
Run these at the end, after your last edit:

1. `npx tsc --noEmit` exits 0.
2. `npm test` passes in full.
3. `npm run build` (Cloudflare) exits 0. The current `dist/` contains an outdated globe image, so this rebuild matters.
4. `$env:NITRO_PRESET="node-server"; npx vite build` exits 0. Clear the variable afterwards.

Then test the new Node build in real Chrome, on a spare port, with a copy of the database. Look at the screenshots yourself. An element existing in the DOM is not proof that it is visible.

| Check | Pass condition |
|---|---|
| Same globe | Desktop 1440x900 and mobile 375x812, 390x844, 430x932 and 768x1024 all show the silver globe **with the wordmark**. Produce one side-by-side image |
| Globe travel | Screenshots every 250px from the hero to the regulator bands, at 1024, 1280, 1440 and 1920px. The path is visible and continuous |
| Opacity | 0.85 or more at both docks. No more than 0.12 wherever the globe sits behind uncarded text |
| Text clearance | Compare the globe's visible area with the text boxes at each step. Report any overlap |
| Travel state | Reload mid-page, Back, and `/#credentials`, each followed by a jump to the top: opacity 1 in the hero position within 1 second |
| Globe failures | WebGL off, context lost then restored, globe file blocked, reduced motion, data saver: a globe is always visible and the page never errors |
| `/services` | One `h1`. Desktop height does not change between tabs. All eight hash links work |
| `/gallery` | With the modal open, wheel and touch input leave `window.scrollY` unchanged. The modal panel scrolls. Nothing paints over the modal. Scrolling works again after closing |
| `/insights` | No empty columns with 4 articles, plus unit tests for 1 to 8 |
| Regulator bands | Each band visibly covers the one before, on both pages |
| Floating buttons | No overlap with each other at 375, 768 and 1440px |
| Console | No new errors on any page tested |

Add automated tests for the globe fallbacks, the grid rule and the scroll lock. The existing 113 tests passed with all of these bugs present.
</verification>

<finish>
1. Update `docs/MEMORY.md`: ADR 012 (globe path, layer order and opacity), ADR 013 (live globe on mobile), and the tracker.
2. Report briefly: what was wrong, what changed, and the result of every check above, with the side-by-side globe image and the travel screenshots.
3. State plainly anything that failed, was skipped or could not be tested. Safari and physical phones cannot be tested here, so list them for the user to check.
</finish>

</anthropic_prompt_pyramid>
