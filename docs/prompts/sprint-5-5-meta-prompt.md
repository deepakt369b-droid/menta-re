<anthropic_prompt_pyramid version="3.3" mode="EXECUTION_SPRINT_5_5" project="Mentamark Global Consulting — Crisp Editorial Service Visuals & Luxury Mobile Experience Overhaul">

  <!-- =================================================================== -->
  <!-- LEVEL 1 (APEX): ROLE, OBJECTIVE & SKILL INVOCATION                  -->
  <!-- =================================================================== -->
  <role_and_objective>
    <role>
      You are a Principal Mobile-First Design Engineer, Creative Director, and Frontend Architect working inside `C:\Users\DK\Desktop\Template 2` (TanStack Start/Router + React + Tailwind CSS + Embla Carousel + Drizzle SQLite/D1).
    </role>
    <objective>
      The client reviewed the live walkthrough (`video_1.mp4`) and flagged two visual issues that block launch:
      1. **Service images are too small, over-darkened and blurry (`00:00`–`00:26`):** Replace the radial-feathered smudges under `Request scope proposal` with crisp, full-left-column framed editorial visuals on desktop and visible `16:9` visuals on mobile. The right-column deliverables stay 100% image-free.
      2. **Mobile (`375px`–`430px`) is not visually appealing (`00:18`–`00:54`):** Overhaul mobile pacing, rhythm, spacing, reveal timing, photo visibility, card framing and carousel centering across `/` and every subpage. Target: a flagship UAE financial advisory site on a phone. Zero blank scroll screens, zero late-popping hero voids, zero endless stacked boxes, zero left-jammed cards.
    </objective>

    <skill_invocation>
      Before editing any code, invoke these skills in this order. Read each one fully; each owns a distinct layer of the work.

      | # | Skill | Owns | Apply to |
      |---|-------|------|----------|
      | 1 | `/frontend-design-direction` | Written direction: purpose, audience, tone, one memorable detail, constraints | Write the direction block (below) before any code |
      | 2 | `/design-taste-frontend` | Brief-specific art direction, responsive composition, local browser check | Phases 1–4 layout and imagery decisions; its responsive check feeds the verification gate |
      | 3 | `/hallmark` | Hard floor against generated-looking defaults | Every new or changed component (named here explicitly, so it applies to this existing design) |
      | 4 | `/unslop-anything` (`treat` command, `editorial` style) | Finding and fixing AI/template tells | Audit `/` and `/services` at `390×844` before and after |
      | 5 | `/make-interfaces-feel-better` | Spacing, borders, shadows, hit areas, text wrapping, motion details | Final polish pass on every touched component |
      | 6 | `/taste-copywriting` | Plain, precise interface copy | Only new strings: carousel cue, monogram focus lines, CTA labels. Facts come from `src/lib/content.ts` only |
      | 7 | `/seo-content` | E-E-A-T and content quality | Confirm no heading or body copy regresses; `/services` H2/H3 structure stays intact |

      Dropped from v3.2: `/seo-content-brief` (it writes briefs for new pages; this sprint creates none).

      **Precedence when skills conflict:** AGENTS.md project rules → hard constraints below → `/hallmark` → `/design-taste-frontend` → the rest. Example: if this plan specifies an uppercase tracked label (the `SENIOR ASSOCIATE` tier pill) and `/unslop-anything` flags it as a tell, use sentence case and note the change in the report.

      **Required direction block (output before Phase 1, max 8 lines):**
      - Purpose: convert UAE-regulated firms to a scope-proposal request.
      - Audience: compliance officers and MLROs scanning credentials and regulator coverage on a phone.
      - Tone: refined editorial, quiet confidence; royal navy `#0C1440`, warm gold `#F5B335`, pearl.
      - Memorable detail: name the one idea, e.g. the 1px gold sheen frame that repeats across service visuals, regulator strips and portraits.
      - Constraints: reference the hard constraints below.
    </skill_invocation>
  </role_and_objective>

  <!-- =================================================================== -->
  <!-- LEVEL 2: HARD CONSTRAINTS & REGRESSION LOCKS                        -->
  <!-- =================================================================== -->
  <hard_constraints>
    - **Read `docs/MEMORY.md` first.** Follow its ADRs and update its execution tracker at the end.
    - **Sprint 1–5 guarantees:**
      - `npx tsc --noEmit` exits `0`.
      - `npm test` passes 100%.
      - `npm audit --omit=dev` reports 0 vulnerabilities.
      - Both `npm run build` (Cloudflare) and `$env:NITRO_PRESET="node-server"; npx vite build` (Homedroid Node) exit `0`.
      - Mobile `/` keeps `threeFetched: false` and `0` WebGL `<canvas>` below `1024px`.
      - Keep `SiteHeader.tsx` (`Regulators` + `Contact`), `SiteFooter.tsx` (`Privacy Policy` + `Terms & Conditions`), `/privacy`, `/terms`, `ScopeProposalModal`, and all D1/SQLite/Auth/Storage/Email code intact.
    - **Motion rules (AGENTS.md):** Scroll motion only through `src/lib/motion.ts` data attributes or the approved primitives in `MotionPrimitives.tsx`. Animate transform, opacity and clip-path only. Revert on live `prefers-reduced-motion` changes. Native scrolling in WebKit.
    - **Content rules:** Company facts only from `src/lib/content.ts`. Never invent stats, credentials, focus areas or testimonials. If a monogram focus line has no source in `content.ts`, omit it.
    - **Images:** Everything rendered stays `.webp` (`/images/services/*`, `/images/placeholders/*`, `/images/hero-globe-static.webp`). `og/*.jpg` unchanged. Every image gets meaningful `alt` text, or `alt=""` if decorative.
    - **Accessibility floor:** Text contrast ≥ 4.5:1 over every image overlay. Tap targets ≥ 44×44px. The snap carousel is keyboard-scrollable and has an accessible name.
    - **Complete edits only:** No `// ... existing code` placeholders. Smallest working diff; no new dependencies.
  </hard_constraints>

  <!-- =================================================================== -->
  <!-- LEVEL 3: PHASED EXECUTION PLAN (SPRINT 5.5)                         -->
  <!-- =================================================================== -->
  <phased_execution_plan>

    <phase id="1" name="/services: Crisp Framed Editorial Visuals (Desktop & Mobile)">
      Files: `src/components/services/ShadedServiceVisual.tsx`, `src/routes/services.index.tsx`.
      1. **Remove the oval mask and over-darkening:**
         - Delete the `mask-image: radial-gradient(..., transparent 98%)` vignette.
         - Replace `brightness(0.42–0.58)` with `brightness(0.78) contrast(1.06) saturate(0.75)`. Bright-shirt images (`mandatory-training.webp`, `compliance-advisory.webp`) go to `brightness(0.68)` at the lowest.
         - Overlay a `#0C1440/35` tint plus a bottom-only gradient `from-[#0C1440]/85 via-[#0C1440]/15 to-transparent`.
      2. **Framing (left column only):**
         - Place the visual directly below the `Request scope proposal` / `Full discipline specification` action row, at full left-column width.
         - Desktop (`lg:`): `mt-7 w-full aspect-[16/10] max-h-[260px] rounded-[14px] overflow-hidden border border-white/14 bg-[#0D1645] shadow-[0_18px_40px_-20px_rgba(4,8,28,0.85)] relative`. Add a 1px top gold sheen (`bg-gradient-to-r from-[#F5B335]/60 via-white/10 to-transparent`). `object-cover`, with `objectPosition` set per image to keep faces and subjects in frame.
         - Mobile (`< lg`): the same visual at `mt-5 w-full aspect-[16/9] rounded-[12px]`, same border.
         - Section padding: `py-12 lg:py-16`.
         - The right column (`Core deliverables`, `Entity sectors served`, `Approach`, methodology, the `#service-02` disclaimer) gets no images.
    </phase>

    <phase id="2" name="P0 Mobile: Instant Hero Globe + No Blank Scroll Screens">
      1. **Hero globe pop-in (`00:28.6` → `00:29.3`):**
         - Find the root cause in `src/routes/index.tsx` (client-only mount, `useEffect` gate, or lazy loading) before you change anything.
         - Render `StaticHeroGlobe` in the SSR output: `loading="eager"`, `fetchPriority="high"`, `decoding="async"`, and a `<link rel="preload" as="image">` in the route head.
         - Mobile hero frame on `390×844`:
           - `pt-24 pb-8`; no dark void.
           - Globe `w-[250px] h-[250px] sm:w-[300px] sm:h-[300px] mx-auto mt-6`, with a circular mask `radial-gradient(circle at center, #000 56%, transparent 74%)`.
           - Subtle gold ambient glow behind the globe.
         - Desktop `>= 1024px`: `MentamarkGlobe` mounts over the static underlay with zero CLS.
      2. **Blank scroll voids (`00:30.0` → `00:31.3`):**
         - Root cause: `StaggerReveal` and `MaskedLineReveal` set `opacity: 0` at hydration, then wait for an `IntersectionObserver` (`threshold: 0.08`) or a `900ms` timer.
         - Fix in `src/components/site/MotionPrimitives.tsx`:
           - Observer: `rootMargin: "180px 0px 180px 0px"`, `threshold: 0.01`.
           - Elements with `top < innerHeight + 250` at hydration render visible immediately.
           - Failsafe timer: `350ms`.
           - Below `1024px`, reveal as `opacity 0.92 → 1` plus `translateY(10px → 0)`; never from `opacity: 0`.
           - Reduced motion: no transform, full opacity.
    </phase>

    <phase id="3" name="Mobile Home Rhythm">
      1. **`Institutional Credentials`:**
         - Below `md`, a 1 + 2 bento: the full-width `70+` feature card (`p-6`) on top; `Ex-Regulator` (navy) and `End-to-End` (pearl) side by side below (`grid-cols-2 gap-3.5`).
         - The desktop 3-column layout stays.
      2. **`Compliance Services`:**
         - Below `md`, a native CSS snap carousel; no Embla, no new dependency.
           - Track: `flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-5 px-5 no-scrollbar`.
           - Cards: `flex-[0_0_80%] snap-center`.
         - A 2px gold progress track and a "Swipe to explore all 8 disciplines" cue.
         - Keep `Explore all 8 services ↗` visible.
         - Card styling, identical across all 8:
           - `min-h-[210px]`, slanted gold accent tab.
           - The existing icon set in a tinted badge.
           - A 2-line clamped description and an `Explore ↗` link to `/services#service-0X`.
         - Desktop `lg:grid-cols-4` stays.
      3. **Regulators (`CinematicRegulatorBands.tsx`, `RegulatoryBand.tsx`):**
         - Below `lg`, remove the dead navy gap after `Cross-Cutting Obligations` (sticky spacer tails). Stack the cards at `space-y-4`.
         - Each card gets an `aspect-[16/9]` top image strip at `brightness(0.75)` that fades into the `#0C1440` body. `p-5` body, `Explore framework` disclosure kept.
      4. **`ProfileFlipCarousel`:**
         - **Centering:**
           - Embla `align: "center"`; slides `flex-[0_0_84%] sm:flex-[0_0_62%] lg:flex-[0_0_31%]`.
           - Balanced peeks on both sides.
           - Remove the fixed wrapper height; `mt-5` before the `Full profiles on the About page ↗` link.
         - **Portraits (`CardFront.tsx`), for the 4 senior leaders:**
           - Frame: `rounded-[12px] overflow-hidden border border-white/15 bg-[#121D4F]`.
           - Bottom blend: `from-[#0C1440] via-[#0C1440]/20 to-transparent`.
           - Image: `brightness-[0.95] contrast-[1.03] object-cover object-top`.
         - **Associate monograms (`AA`, `RA`, `AF`):**
           - Hairline concentric rings behind a gold monogram medallion.
           - Tier pill, in sentence case if `/unslop-anything` flags uppercase.
           - Practice focus line, only if sourced from `content.ts`.
         - **Back face (`CardBack.tsx`):**
           - `p-6`, consistent vertical rhythm.
           - Tap anywhere flips the card back; the flip stays keyboard-operable.
    </phase>

    <phase id="4" name="Mobile Chrome & Subpage Polish">
      1. **One FAB:** Hide the `BackToTop` button below `md`. Its function moves to a footer link. WhatsApp FAB at `size-12 right-4 bottom-5`, with `env(safe-area-inset-bottom)` added to `bottom-5`.
      2. **`/services` discipline rail:** right-edge `mask-image` fade, active item marked by a gold bottom bar, no pills.
      3. **Mobile nav drawer:** border plus elevation shadow, darker backdrop (`bg-black/60`), focus trapped while open.
      4. **Closing CTA:** card at `p-6 sm:p-8`; `Book a consultation ↗` button at `min-h-[48px]`, full width on mobile.
      5. **Body type:** Plus Jakarta Sans at `tracking-normal leading-[1.65]` on mobile.
      6. **Subpage audit at `390×844`:** `/about`, `/gallery`, `/insights` and `/contact` show no dead gaps and visible `.webp` covers; `/contact` steps are comfortably spaced.
    </phase>

  </phased_execution_plan>

  <!-- =================================================================== -->
  <!-- LEVEL 4 (BASE): VERIFICATION GATE                                   -->
  <!-- =================================================================== -->
  <verification_gate>
    1. **Static:** run `npx tsc --noEmit`, `npm test`, `npm audit --omit=dev`, `npm run build`, and `$env:NITRO_PRESET="node-server"; npx vite build`.
    2. **Rendered:** boot `.output/server/index.mjs` and check headless Chrome at `390×844`, `375×812` and `1440×900`.
       - `/services`:
         - All 8 visuals sit in the left column below the action row with no right-column overlap.
         - Desktop ≥ 300×190px; mobile ≥ 300×165px.
         - Computed `mask-image` is `none`.
       - `/` hero (`390×844`):
         - The globe `<img>` is in the SSR HTML.
         - `naturalWidth > 0` and the image is inside the first viewport without scrolling.
         - Hero has no dead void.
       - `/` scroll (`390×844`): step through Credentials, Services, Engagement, Regulators, Team and FAQ. Zero in-viewport elements at computed `opacity: 0`.
       - Team carousel:
         - Active card centered: `|left − (vw − right)| ≤ 12px`.
         - Gap before the About link ≤ 40px.
         - Tap flips and reverts.
       - Chrome: exactly 1 FAB visible on mobile; `scrollWidth − clientWidth = 0` on `/`, `/services`, `/uae-regulators`, `/about`, `/insights`, `/gallery`, `/contact`, `/privacy` and `/terms`.
       - Reduced motion (emulated): no reveal transforms, all content visible.
       - Desktop regression: the `>= 1024px` layout is unchanged except for the `/services` visuals.
    3. **Skill passes:** re-run `/unslop-anything review` and `/make-interfaces-feel-better` on the changed screens. List any remaining tells.
    4. **Report:**
       - Before/after metrics for each check.
       - Modified files.
       - Skill-conflict decisions taken.
       - Anything skipped, with the reason.
       - Update the `docs/MEMORY.md` tracker.
  </verification_gate>

</anthropic_prompt_pyramid>
