import { useEffect, useState, type RefObject } from "react";

/**
 * Wide screens, then upright phones and tablets. Keep in step with the `scene` and
 * `phone` variants and the scene mechanics in styles.css, which do the layout.
 */
export const sceneQuery = [
  "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
  "(max-width: 1023px) and (min-height: 480px) and (orientation: portrait) and (prefers-reduced-motion: no-preference)",
].join(", ");

/** Share of each step's scroll distance spent at rest before the next one moves in. */
const REST = 0.55;

/**
 * Scroll progress (0 to 1) as a position in steps. Each step rests, then eases
 * into the next, so text is readable while the page keeps scrolling.
 */
export function scenePosition(progress: number, count: number): number {
  const last = count - 1;
  const travelled = Math.min(1, Math.max(0, progress)) * count;
  const step = Math.min(Math.floor(travelled), last);
  if (step === last) return last;
  const t = Math.max(0, (travelled - step - REST) / (1 - REST));
  return step + t * t * (3 - 2 * t);
}

/** The window grows and shrinks with a phone's browser bar; the stage does not. */
const stageHeight = (root: HTMLElement): number =>
  root.querySelector<HTMLElement>(".scene-stage")?.offsetHeight || window.innerHeight;

/**
 * Drives a pinned scene. The root must be taller than the screen and hold a
 * sticky stage (`.scene-root` and `.scene-stage`). Writes two CSS variables that
 * styles.css turns into transform, opacity and clip-path:
 *   --p   position in steps, 0 to count - 1
 *   --in  how far the scene has entered the screen, 0 to 1
 * Off the scene query nothing is written and the steps stay in normal flow.
 */
export function useScene(root: RefObject<HTMLElement | null>, count: number) {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const element = root.current;
    const query = window.matchMedia?.(sceneQuery);
    if (!element || !query) return;
    let frame = 0;
    let queued = false;

    const measure = () => {
      queued = false;
      const { top, height } = element.getBoundingClientRect();
      const distance = height - stageHeight(element);
      const position = distance > 0 ? scenePosition(-top / distance, count) : 0;
      const entered = Math.min(1, Math.max(0, 1 - top / window.innerHeight));
      element.style.setProperty("--p", position.toFixed(4));
      element.style.setProperty("--in", entered.toFixed(4));
      setActive(Math.round(position));
    };
    const schedule = () => {
      if (queued) return;
      queued = true;
      frame = requestAnimationFrame(measure);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      queued = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      element.style.removeProperty("--p");
      element.style.removeProperty("--in");
    };
    const update = () => {
      stop();
      setPinned(query.matches);
      if (!query.matches) return;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      measure();
    };

    update();
    query.addEventListener("change", update);
    return () => {
      query.removeEventListener("change", update);
      stop();
    };
  }, [root, count]);

  /** Scrolls the page to where a step is at rest. */
  const goTo = (step: number) => {
    const element = root.current;
    if (!element) return;
    const { top, height } = element.getBoundingClientRect();
    const progress = (step + REST / 2) / count;
    window.scrollTo({
      top: window.scrollY + top + progress * (height - stageHeight(element)),
      behavior: "smooth",
    });
  };

  return { active, pinned, goTo };
}
