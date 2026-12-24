# Home hero and regulators: globe horizon

Approved from mock pictures on 2026-12-24.

**Why.** The client found the two sections unproportioned: empty blue, a tall seven-line headline, a regulators list three screens long, and a globe that looked too small.

## Design

- One canvas (`MentamarkGlobe`) fills the screen behind both sections and draws the background, the globe and the name band. It is sticky, so text scrolls over it.
- **Hero.** Centred headline, about three lines on desktop. The globe is wider than the text and rises from the bottom edge. The name band circles below the buttons.
- **Regulators.** As the hero leaves, the globe rises to fill the screen and the band fades. One authority shows at a time; the globe turns a little with each. A list of all ten names jumps to any of them. Phones show the previous, current and next name.
- **Background.** Brand indigo and deep indigo drifting slowly, with an amber glow behind the globe's upper right edge. Colours come from the CSS tokens.
- **Readability.** The globe is dark indigo, not silver. White body text needs 4.5:1 and large text 3:1 at the brightest point behind it.
- **Fallback.** Reduced motion, data saver, no WebGL and software rendering get a still image and the full list.
- Kept: square buttons, the UAE regulator guide link, the WhatsApp button.

## Approaches

1. **One full-screen canvas (chosen).** Globe, glow and background always line up, and one renderer does the work.
2. Move the old square globe with GSAP over a separate background canvas. Two renderers, and the glow drifts from the globe.
3. Pre-rendered video. Fixed size, heavy, and no response to scrolling.

## Plan

- [x] `src/lib/globe-path.ts`: `globePose(hero, view, rise)` and `bandOpacity(rise)`; remove the dock path from `motion.ts`
- [x] `src/components/site/globe-shaders.ts`, `MentamarkGlobe.tsx`, `HeroGlobe.tsx`, still image
- [x] `src/routes/index.tsx` hero
- [x] `RegulatorRollCall.tsx` as a `useScene` scene, `AuthorityIndex.tsx` for the jump list
- [x] Measure contrast, overflow and fit at 320x568 to 1920x1080; tests, types, lint, builds; ADR 028

Replaces ADR 019's dock and the phone globe in ADR 025, and narrows the ban on gradients and on text over the globe to exclude this canvas.
