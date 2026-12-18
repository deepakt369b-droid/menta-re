import { setSmoothScrollPaused } from "@/lib/motion";

let holders = 0;
let restore = () => {};

/**
 * Freezes page scrolling for a modal. `html` must be locked as well as `body`:
 * it sets `overflow-x: clip`, so body overflow no longer reaches the viewport.
 * Lenis writes scroll positions itself, so it is paused too.
 * Returns an idempotent release function; nested locks are counted.
 */
export function lockScroll(): () => void {
  if (holders === 0) {
    const root = document.documentElement;
    const body = document.body;
    const previous = {
      root: root.style.overflow,
      body: body.style.overflow,
      padding: body.style.paddingRight,
    };
    const scrollbar = root.clientWidth > 0 ? window.innerWidth - root.clientWidth : 0;
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    setSmoothScrollPaused(true);
    restore = () => {
      root.style.overflow = previous.root;
      body.style.overflow = previous.body;
      if (previous.padding) body.style.paddingRight = previous.padding;
      else body.style.removeProperty("padding-right");
      setSmoothScrollPaused(false);
    };
  }
  holders += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    holders -= 1;
    if (holders === 0) restore();
  };
}
