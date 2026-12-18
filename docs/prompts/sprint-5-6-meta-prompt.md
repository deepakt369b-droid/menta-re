<anthropic_prompt_pyramid version="3.4" mode="EXECUTION_SPRINT_5_6" project="Mentamark Global Consulting — Transparent WebP Executive Cutouts & refer.png-Inspired 3D Flip Team Showcase">

  <!-- =================================================================== -->
  <!-- LEVEL 1 (APEX): ROLE, OBJECTIVE & SKILL INVOCATION                  -->
  <!-- =================================================================== -->
  <role_and_objective>
    <role>
      You are a Principal Creative Technologist, Computer-Vision Asset Engineer, and Motion Architect working inside `C:\Users\DK\Desktop\Template 2` (TanStack Start/Router + React + Embla Carousel + Tailwind CSS 4 + Drizzle SQLite/D1).
    </role>
    <objective>
      Rebuild the home-page team section (`Regulatory and banking leadership.`, `ProfileFlipCarousel`) after the panel composition of `C:\Users\DK\Downloads\refer.png`, inside Méntämark's palette:
      1. **Transparent portraits:** Matte the real headshots to true alpha and export them as `.webp` under `public/images/team/`. Wire them into both `/` and `/about` (`AboutTeamDirectory`).
      2. **Panel showcase:** Replace the boxed navy cards with tall editorial panels: tonal gradients, a serif monogram, a soft aura behind a floating cutout, and an aligned name block. Keep the 3D Y-axis flip.
      3. **Short back face:** Name, role, a 2-line summary, 2–3 focus tags and one `Full profile on About ↗` link. No scrolling.
      4. **Phones (375–430px):** One centred panel with peeks on both sides, no dead gap below, instant tap-to-flip, no conflict between swipe and tap.
    </objective>

    <known_inputs>
      Verified on 2026-12-18:
      - `C:\Users\DK\Downloads\image reference\team` holds exactly 3 files: `Biju K. C.jpg`, `Jayaram K. R.jpg`, `Viju C. A.jpg`.
      - No source photo exists for Chaudhry Zayed. His current portrait is `public/images/leadership/leader-4.webp` (see `DEFAULT_PORTRAITS` in `src/lib/team.ts` and `docs/DEPLOYMENT.md` line ~115). Matte that existing file the same way; do **not** downgrade him to a monogram.
      - The associates (Aslesha A., Reeja Abraham, Anju Francis) have no photos. They keep a monogram.
      - `refer.png` is at `C:\Users\DK\Downloads\refer.png`. Open it before designing Phase 2.
      - `rembg` is **not** installed. Phase 1 must install it outside the project (see constraints).
      - `/about`'s team `<section>` has no `id`. Phase 2 adds `id="team"`.
    </known_inputs>

    <skill_invocation>
      Before editing code or assets, invoke these skills in order. Each owns one layer of the work.

      | # | Skill | Owns | Apply to |
      |---|-------|------|----------|
      | 1 | `/frontend-design-direction` | Written direction block (purpose, audience, tone, one memorable detail) | Output before Phase 2; max 8 lines |
      | 2 | `/design-taste-frontend` | Art direction from `refer.png`, responsive composition, browser check | Panel anatomy, tonal cycle, mobile stage |
      | 3 | `/hallmark` | Floor against generated-looking defaults (named, so it applies to this existing design) | Every changed component; its floor rules on tracked caps, colour tokens and motion apply |
      | 4 | `/unslop-anything` (`treat`, `editorial` style) | Finding and fixing AI/template tells | Audit the team section at `390×844` and `1440×900`, before and after |
      | 5 | `/make-interfaces-feel-better` | Hit areas, image outlines, flip timing, text wrapping | Final polish pass |
      | 6 | `/taste-copywriting` | Plain, precise micro-copy | `shortSummary` lines, flip cue, back-face hint, link label |

      Dropped from v3.3: `/seo-content-brief` and `/seo-content`. This sprint writes no page content.

      **Precedence when rules conflict:** AGENTS.md → `docs/MEMORY.md` ADRs → hard constraints below → `/hallmark` → `/design-taste-frontend` → the rest. Record every conflict decision in the report.
    </skill_invocation>
  </role_and_objective>

  <!-- =================================================================== -->
  <!-- LEVEL 2: HARD CONSTRAINTS & REGRESSION LOCKS                        -->
  <!-- =================================================================== -->
  <hard_constraints>
    - **Read `docs/MEMORY.md` first.** Add an ADR and a tracker line at the end.
    - **Source safety:** Read the originals only; never modify or move them. Write output only to `public/images/team/<slug>.webp`. Slugs come from `slugifyName()` in `src/lib/team.ts`; do not hard-code guessed slugs.
    - **No runtime dependencies:** Run matting with Python `rembg[cpu]` installed with `pip install --user`, or in a throwaway venv in the session scratchpad. Never add it to `package.json`. Keep the script in the scratchpad, not the repo. The first run downloads ONNX model weights (~170MB); report the model used.
    - **No naive thresholding:** All three leaders wear white shirts against white backdrops. Use semantic human segmentation (`rembg` with `birefnet-portrait`, falling back to `u2net_human_seg`) with alpha matting on. Never use an RGB or luminance threshold.
    - **Zero background box:** On `/` and `/about`, the cutout floats over a gradient or aura. No rectangular frame, white plate or border around the subject.
    - **`/about` keeps its directory:** Do not replace `AboutTeamDirectory` with the carousel. Only swap in the new portraits, over a soft navy radial backdrop.
    - **Content rules (AGENTS.md):** `shortSummary` must be a trimmed or condensed restatement of each person's existing bio in `src/lib/content.ts`. Add no new claims, years, credentials or employers. If an associate's bio cannot support 18–26 words, use fewer.
    - **Back face fits:** At `1440×900`, `768×1024`, `390×844` and `375×812`, the back face is `overflow-hidden` with `scrollHeight <= clientHeight`.
    - **Old-asset deletion is gated:** List the superseded `public/images/leadership/*` files and their remaining references. Delete them **only** after `grep` shows zero references and the user confirms. Keep `leader-4.webp` until Chaudhry Zayed's cutout replaces it.
    - **Mobile WebGL:** The team section adds no `<canvas>` or WebGL. The hero globe's mobile canvas (ADR 013) is out of scope; do not count it against this sprint, and do not change it.
    - **Sprint 1–5.5 gates hold:**
      - `npx tsc --noEmit` exits 0.
      - `npm test` passes 100%.
      - `npm audit --omit=dev` reports 0 vulnerabilities.
      - Both `npm run build` and `$env:NITRO_PRESET="node-server"; npx vite build` exit 0.
      - 0px horizontal overflow on every route.
      - Phone reveals never start at `opacity: 0` (ADR 014).
    - **Accessibility:**
      - Each cutout keeps its `alt` (the person's name).
      - The flip control stays a real `<button>` with `aria-pressed`; the hidden face is `inert`.
      - Tap targets are at least 44×44px.
      - `prefers-reduced-motion` swaps the flip rotation for an instant face swap.
    - **Motion:** Animate `transform`/`opacity` only. Keep `wasDraggedRef`, so a swipe never registers as a flip.
    - **Complete edits only:** No `// ... existing code`. Smallest working diff.
  </hard_constraints>

  <!-- =================================================================== -->
  <!-- LEVEL 3: PHASED EXECUTION PLAN (SPRINT 5.6)                         -->
  <!-- =================================================================== -->
  <phased_execution_plan>

    <phase id="1" name="Matting, Framing Normalisation & Transparent WebP Export">
      1. **Inventory:** Map each source file to its `slugifyName()` slug. Include `leader-4.webp` for Chaudhry Zayed.
      2. **Matte:**
         - Output RGBA with a true `alpha = 0` background.
         - Use `alpha_matting=True` and decontaminate edge colour so no white fringe shows over navy.
         - Inspect hair, glasses and collar edges at 200% before accepting each cutout.
      3. **Normalise framing:**
         - Crop all cutouts to the same chest-up framing so the eye-lines share one baseline (±2% of image height). Biju's wider arms-crossed shot needs the tightest crop.
         - Fade the bottom 12% of each cutout to `alpha = 0` so no hard horizontal cut shows.
      4. **Export:**
         - WebP at 800px on the long edge, `quality=86`, `alpha_quality=100`, `method=6` (Pillow).
         - Target under 120KB each; report the actual sizes.
      5. **Verify in code (Pillow):**
         - All four corners have `alpha == 0`.
         - A 5×5 patch at the shirt centre (around 50% x, 80% of the pre-fade height) has every `alpha == 255`.
         - Save a before/after contact sheet over `#0C1440` to the scratchpad for the report.
      6. **Wire up:**
         - Point `DEFAULT_PORTRAITS` in `src/lib/team.ts` at `/images/team/<slug>.webp`, with the real `width`/`height` in place of the hard-coded `320`.
         - CMS `portrait_url` overrides must still win.
         - Update the portrait row in `docs/DEPLOYMENT.md`.
    </phase>

    <phase id="2" name="refer.png-Inspired Panel Showcase with 3D Flip">
      Files: `ProfileFlipCarousel.tsx`, `ProfileFlipCard.tsx`, `CardFront.tsx`, `CardBack.tsx`, `src/lib/team.ts`, `AboutTeamDirectory.tsx`.

      1. **Stage and tones:**
         - Panels: `h-[465px] sm:h-[490px] lg:h-[515px]`. One height system; these replace the current `h-[470px] sm:h-[490px]`.
         - Cycle four gradients by index. Declare them once as CSS custom properties or a typed constant, not inline literals in four places:
           - Deep royal navy `#121D52 → #1E2E78`.
           - Midnight indigo `#0B1238 → #182661`.
           - Slate sapphire `#16265C → #253B82`.
           - Navy with a faint champagne radial `#0E1745 → #1D2D6E`.
         - Desktop: `gap-3`, rounded panels, the 4th panel peeking at the edge.
         - No arrow buttons and no play-button décor.
      2. **Front face (`CardFront.tsx`):**
         - **Header row (fixed height):**
           - Top left: a gold micro-bar plus the tier label (`Senior leadership` / `Associate`, sentence case, untracked).
           - Top right: a Playfair monogram (`initialsOf(name)`, 22px, `text-white/95`).
         - **Portrait zone (fixed height, `h-[250px] sm:h-[270px]`, bottom-anchored):**
           - Behind the subject: low-opacity serif lettering (`text-white/[0.06]`, decorative, `aria-hidden`).
           - A soft radial or conic CSS halo. No SVG filters and no `blur()` on large layers, for mobile paint cost.
           - The cutout `<img>` itself: `bg-transparent`, no border, no frame, `object-contain object-bottom`.
           - Pointer parallax ≤ 6px and tilt ≤ 10° (down from the current 12°), only on `(pointer: fine)` with motion allowed.
         - **No-photo members:** a gold medallion monogram inside the same halo and zone height, so the baselines match.
         - **Bottom strip (fixed height):**
           - Name: Playfair, 24px, one line, `truncate`.
           - Role: one line.
           - Credentials: one row, overflow clipped; the first 3 only.
           - Flip cue: `Tap to flip` on `(pointer: coarse)`, `Click for summary` otherwise. Use a CSS media query, not JS, to avoid a hydration mismatch.
      3. **Back face (`CardBack.tsx`):**
         - Keep the flip physics: `perspective: 1100px`, `preserve-3d`, 180° Y.
         - Tap anywhere on the back flips it to the front, except links (`closest("a")`).
         - **Content, all inside `overflow-hidden`:**
           - Tier label, monogram, and the hint `Tap anywhere to return` (`Click…` on fine pointers).
           - Name and role.
           - `shortSummary`, clamped to 3 lines.
           - The first 2–3 `focusAreas` as tags.
           - One link: `<Link to="/about" hash="team">Full profile on About ↗</Link>`, `min-h-[44px]`, gold text on navy at ≥ 4.5:1 contrast.
         - **Remove:**
           - The full `bio` and the `scrollbar-y` scroll container.
           - The `/contact` CTA. The About page carries contact paths.
         - Add an optional `shortSummary?: string` to `TeamProfile`. Fall back to `bio` clamped to 3 lines when it is absent (covers CMS-only members).
      4. **Phones:**
         - Embla `align: "center"`, `containScroll: false`.
         - Slide basis: `basis-[84%] sm:basis-[58%] lg:basis-[31.5%]`.
         - Keep the existing `lg` breakpoint override (`align: "start"`, `trimSnaps`).
         - Peeks on both sides. The first slide may peek only on the right; to get both, use `loop: true` **only** if it keeps keyboard order and the progress track correct; otherwise accept it.
         - The About link stays directly under the card (`flex-col-reverse`, ADR 014). Card bottom to link ≤ 40px.
      5. **`/about`:**
         - Add `id="team"` and `scroll-mt-[96px]` to the directory `<section>`.
         - Render the cutouts over a soft navy radial with no frame.
    </phase>

  </phased_execution_plan>

  <!-- =================================================================== -->
  <!-- LEVEL 4 (BASE): VERIFICATION GATE                                   -->
  <!-- =================================================================== -->
  <verification_gate>
    1. **Tests**: update `src/components/team/ProfileFlipCarousel.test.tsx` and `src/components/about/AboutPage.test.tsx`:
       - `/images/team/*.webp` sources render on both components.
       - Clicking the front sets `aria-pressed="true"`; clicking the back body reverts it; clicking the About link does not flip and points to `/about#team`.
       - The back face renders `shortSummary` (or the clamped bio) and no element with a scroll container class.
       - Phones: the flip cue copy differs by pointer media (assert the class, not computed media).
    2. **Static gate**:
       - `npx tsc --noEmit`, `npm test`, `npm audit --omit=dev`.
       - `npm run build`, then `$env:NITRO_PRESET="node-server"; npx vite build`.
    3. **Rendered gate**: headless Chrome (CDP, no new npm dependency) against `.output/server/index.mjs` at `1440×900`, `768×1024`, `390×844` and `375×812`, all at 2x DPR:
       - **Assets:**
         - Every `/images/team/*.webp` returns HTTP 200 with `naturalWidth > 0`.
         - Alpha checks re-run in-browser via `canvas.getImageData`: all corners at 0, shirt patch at 255.
       - **Back face:** flip every card programmatically; `scrollHeight <= clientHeight` on 100% of backs at all four sizes.
       - **Alignment:** portrait-zone top and name-baseline variance ≤ 4px across the visible desktop panels.
       - **Phones:**
         - Active panel centred (`|left − (vw − right)| ≤ 12px`).
         - Card-to-link gap ≤ 40px.
         - Swiping one slide does not flip a card.
       - **Global:**
         - 0px horizontal overflow on all 9 routes.
         - Zero `<canvas>` inside the team section.
         - Zero console errors on `/` and `/about`.
    4. **Skill passes:** re-run `/unslop-anything review` and `/make-interfaces-feel-better` on the new section. List any remaining tells.
    5. **Report:**
       - Files found, segmentation model, output sizes and the alpha results.
       - The contact-sheet path and before/after screenshots per viewport.
       - Every metric above.
       - Conflict decisions taken.
       - Assets proposed for deletion (awaiting confirmation).
       - Anything skipped, with the reason.
  </verification_gate>

</anthropic_prompt_pyramid>
