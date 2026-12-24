## Project rules

- Read `docs/MEMORY.md` before work; it holds ADRs and the execution tracker.
- Full documentation lives in `docs/` — start from the index in `README.md` (architecture, database, API, auth, debugging, QA, and how-to guides).
- Company facts live only in `src/lib/content.ts`; never invent stats or testimonials.
- Public reads go through `src/lib/public.functions.ts` (publishable client); admin screens use the browser client under `_authenticated` with RLS.
- Scroll motion only via `src/lib/motion.ts` data attributes (`data-reveal`, `data-pin`, `data-step`, `data-progress`, `data-clip`, `data-parallax`, `data-scrub`) or the approved primitives in `src/components/site/MotionPrimitives.tsx` (`MaskedLineReveal`, `HairlineDraw`, `StaggerReveal`, `CountUpStat`). Pinned scenes use `useScene` (re-exported from `motion.ts`) with the `.scene-*` classes in `src/styles.css`; photo chapters use `PhotoChapter`. The home globe reads its place from `src/lib/globe-path.ts` (ADR 028). Animate transform/opacity/clip-path only.
- Motion contexts must revert on live reduced-motion changes. Scenes and held photographs use native scrolling with CSS `sticky`, never scroll hijacking, so they also run in Safari.
- Every scene needs two layouts: `scene:` (1024px and wider) and `phone:` (upright phones and tablets). The media queries live in both `src/lib/scene.ts` and `src/styles.css`; `scene.test.tsx` fails if they drift apart. Content must fit 320x568 and stay above `--bar`, the strip a phone's browser bar can cover.
- CMS tracking fields accept IDs validated in `src/lib/validation.ts`, never raw scripts.
