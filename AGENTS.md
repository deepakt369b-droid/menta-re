## Project rules

- Read `docs/MEMORY.md` before work; it holds ADRs and the execution tracker.
- Full documentation lives in `docs/` — start from the index in `README.md` (architecture, database, API, auth, debugging, QA, and how-to guides).
- Company facts live only in `src/lib/content.ts`; never invent stats or testimonials.
- Public reads go through `src/lib/public.functions.ts` (publishable client); admin screens use the browser client under `_authenticated` with RLS.
- Scroll motion only via `src/lib/motion.ts` data attributes (`data-reveal`, `data-pin`, `data-step`, `data-progress`, `data-clip`; globe uses `data-globe-pos`/`data-globe`/`data-globe-spin`) or the approved primitives in `src/components/site/MotionPrimitives.tsx` (`MaskedLineReveal`, `HairlineDraw`, `StaggerReveal`, `CountUpStat`); animate transform/opacity/clip-path only.
- Motion contexts must revert on live reduced-motion changes; use native scrolling in WebKit and pin only chapters that fit the viewport so accessibility and Safari layouts remain stable.
- CMS tracking fields accept IDs validated in `src/lib/validation.ts`, never raw scripts.
