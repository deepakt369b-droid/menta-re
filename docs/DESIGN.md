# DESIGN

Tokens in `src/styles.css`. Palette from the company profile PDF only: brand #2E368E, brand-deep #1D2366, signal #FAAF3B, signal-deep #E28C06, secondary #F3F4FA, border #E6E7F2, foreground #1F2433, muted #4D4E4E, background #FFFFFF. Public components use tokens, never raw hex (`src/test/brand-tokens.test.ts`). Amber text only on indigo; text on amber is dark ink. No animated silk shaders.
Outside the home globe canvas (ADR 028): no gradients, glows, frosted glass, coloured shadows, slanted tabs, side-stripe cards, eyebrow labels, dot-joined labels, arrows on buttons or two-colour headlines (`src/test/template-tells.test.ts`). Numbers appear only on real sequences.
Motion: the scroll position is the timeline. Home uses pinned scenes, `/services` and `/uae-regulators` use photo chapters, `/gallery` uses the programme reel. Upright phones and tablets get their own layout of each scene (`phone:` variant): the visual stays on screen and the content moves past it. On other phone pages a photograph holds still while its text slides over it (`.cover-under`, `.cover-over`). Landscape phones, very short screens and reduced motion get a full, unpinned layout.
Photographs: set the focal point for both the tall desktop crop and the wide phone crop, and look at both. Stock people are never named as staff.
Page composition: flat brand colour, grids and photography. The home hero centres its headline over a globe that rises from the bottom edge, then fills the screen behind one supervisory authority at a time. White text over it needs 4.5:1, or 3:1 when large, at the brightest pixel behind it. Headings are Plus Jakarta Sans 700, body text Roboto; no italics, uppercase tracked labels or slanted shapes; corners 4px or less. Amber is for button fills, small accents and text on indigo, never text on a light surface.
Reference credit: audit method informed by Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0, and UI/UX Pro Max design guidance.
States: `.btn` / `.field` utilities define default, hover, focus-visible, active, disabled, loading (`aria-busy`), error (`aria-invalid`).

## Scrollbar tokens (production requirement)

Every overflow container (`overflow-y-auto`, `overflow-x-auto`) must have an intentional, styled scrollbar — never an unstyled browser default.

WebKit:

- Track: `width/height 6px`, background transparent
- Thumb: `background oklch(0.78 0.01 180)` (ink-muted), `border-radius 3px`
- Thumb:hover: `background oklch(0.42 0.02 185)` (muted-foreground)
- Never `display: none` on scrollbars covering overflowing content

Firefox:

- `scrollbar-width: thin`
- `scrollbar-color: oklch(0.78 0.01 180) transparent`

Applied to:

- Mobile navigation menu (`#mobile-nav`, `overflow-y-auto`)
- Regulatory matrix horizontal track (`[data-hscroll]`, `overflow-x-auto`)
- Any Radix scroll-area or overflow container added in future

## Reduced motion & scrollbars

Scrollbar styling is presentational only; it must not animate or move under `prefers-reduced-motion: reduce`. Scrollbar geometry remains stable.

## Navbar

- Glass belongs to the navbar only: `.nav-glass` in `src/styles.css`, used by `SiteHeader`. `nav-glass.test.ts` checks that white labels keep 4.5:1 over a white page, so change `--glass-tint`, `--glass-dim` and `--glass-drop` together with that test.
- The bar ends 62px from the top, inside the 4rem that sticky content allows for it.
- New icon: add a model to `scripts/render-nav-icons.mjs`, run it, then add the name to `src/components/site/nav-items.ts`.
