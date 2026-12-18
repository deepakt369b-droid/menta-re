import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/**
 * Markup is identical on server and client: everything renders in its final
 * state ("static"), and is only hidden inside an effect when below the fold and
 * motion is allowed. Above-the-fold SSR content is never hidden on hydration,
 * and a failsafe timer guarantees nothing can remain stuck hidden. Below 1024px
 * a reveal never starts from opacity 0, so a section can never read as a blank
 * screen while the observer catches up.
 */
type Phase = "static" | "hidden" | "shown";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const REVEAL_FAILSAFE_MS = 900;
const MOBILE_FAILSAFE_MS = 350;
const MOBILE_QUERY = "(max-width: 1023.98px)";
/** Look-ahead so sections reveal before they scroll into view. */
const REVEAL_ROOT_MARGIN = "180px 0px 180px 0px";
const REVEAL_LOOKAHEAD_PX = 250;

function isCompactViewport(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches;
}

/** Hidden-state opacity: dimmed, never fully invisible, on phones and tablets. */
function hiddenOpacity(): number {
  return isCompactViewport() ? 0.92 : 0;
}

function hiddenOffset(distancePx: number): number {
  return isCompactViewport() ? Math.min(distancePx, 10) : distancePx;
}

function isCurrentlyInViewport(el: Element): boolean {
  if (typeof window === "undefined") return true;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  const vh = window.innerHeight || document.documentElement.clientHeight || 900;
  return rect.top < vh * 0.98 && rect.bottom > 0;
}

/** Near enough to the fold that hiding it would risk a blank flash on scroll. */
function isNearViewport(el: Element): boolean {
  if (typeof window === "undefined") return true;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  const vh = window.innerHeight || document.documentElement.clientHeight || 900;
  return rect.top < vh + REVEAL_LOOKAHEAD_PX && rect.bottom > -REVEAL_LOOKAHEAD_PX;
}

function useRevealPhase(ref: RefObject<Element | null>, alwaysVisibleAboveFold = false): Phase {
  const [phase, setPhase] = useState<Phase>("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const media = window.matchMedia(REDUCED_QUERY);
    if (media.matches) return;

    // Never hide above-the-fold SSR content after hydration.
    if (alwaysVisibleAboveFold || isNearViewport(el)) {
      setPhase("static");
      return;
    }

    setPhase("hidden");
    let settled = false;
    let observer: IntersectionObserver | null = null;
    let failsafe = 0;

    const reveal = () => {
      if (settled) return;
      settled = true;
      observer?.disconnect();
      window.clearTimeout(failsafe);
      setPhase("shown");
    };

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          reveal();
        }
      },
      { threshold: 0.01, rootMargin: REVEAL_ROOT_MARGIN },
    );
    observer.observe(el);

    failsafe = window.setTimeout(
      reveal,
      isCompactViewport() ? MOBILE_FAILSAFE_MS : REVEAL_FAILSAFE_MS,
    );

    const onPreferenceChange = () => {
      if (!media.matches) return;
      settled = true;
      observer?.disconnect();
      window.clearTimeout(failsafe);
      setPhase("static");
    };
    media.addEventListener?.("change", onPreferenceChange);
    return () => {
      settled = true;
      observer?.disconnect();
      window.clearTimeout(failsafe);
      media.removeEventListener?.("change", onPreferenceChange);
    };
  }, [ref, alwaysVisibleAboveFold]);

  return phase;
}

/** Only the reveal itself transitions; hiding and reduced motion are instant. */
function transitionFor(phase: Phase, value: string): string {
  return phase === "shown" ? value : "none";
}

/**
 * One-shot "has this section come near the viewport" flag for sections that run
 * their own reveal. Renders `shown = false` on the server and first client pass
 * (so markup matches), then flips true immediately when the section is already
 * within a screen of the fold, or when the look-ahead observer fires, or when
 * the failsafe elapses. Reduced motion is shown at once.
 */
export function useSectionReveal(ref: RefObject<Element | null>): boolean {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const media = window.matchMedia(REDUCED_QUERY);
    if (media.matches || isNearViewport(el)) {
      setShown(true);
      return;
    }

    let observer: IntersectionObserver | null = null;
    let failsafe = 0;
    const reveal = () => {
      observer?.disconnect();
      window.clearTimeout(failsafe);
      setShown(true);
    };
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) reveal();
      },
      { threshold: 0.01, rootMargin: REVEAL_ROOT_MARGIN },
    );
    observer.observe(el);
    failsafe = window.setTimeout(
      reveal,
      isCompactViewport() ? MOBILE_FAILSAFE_MS : REVEAL_FAILSAFE_MS,
    );
    return () => {
      observer?.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [ref]);

  return shown;
}

type MaskedLineRevealProps = { children: ReactNode; delayMs?: number; className?: string };

export function MaskedLineReveal({ children, delayMs = 0, className }: MaskedLineRevealProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const phase = useRevealPhase(ref, true);
  return (
    <span
      ref={ref}
      className={`-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] pr-[0.08em] align-top ${className ?? ""}`}
    >
      <span
        className="inline-block"
        style={{
          transform: phase === "hidden" ? "translateY(105%)" : "translateY(0)",
          transition: transitionFor(phase, `transform 620ms ${EASE} ${delayMs}ms`),
        }}
      >
        {children}
      </span>
    </span>
  );
}

type HairlineDrawProps = {
  orientation?: "horizontal" | "vertical";
  delayMs?: number;
  className?: string;
};

export function HairlineDraw({
  orientation = "horizontal",
  delayMs = 0,
  className = "bg-current",
}: HairlineDrawProps) {
  const ref = useRef<HTMLDivElement>(null);
  const phase = useRevealPhase(ref);
  const horizontal = orientation === "horizontal";
  return (
    <div ref={ref} aria-hidden className={horizontal ? "h-px w-full" : "h-full w-px"}>
      <div
        className={`h-full w-full ${horizontal ? "origin-left" : "origin-top"} ${className}`}
        style={{
          transform: phase === "hidden" ? (horizontal ? "scaleX(0)" : "scaleY(0)") : "none",
          transition: transitionFor(phase, `transform 700ms ${EASE} ${delayMs}ms`),
        }}
      />
    </div>
  );
}

type StaggerRevealProps = {
  children: ReactNode;
  index?: number;
  stepMs?: number;
  distancePx?: number;
  className?: string;
};

export function StaggerReveal({
  children,
  index = 0,
  stepMs = 60,
  distancePx = 16,
  className,
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const phase = useRevealPhase(ref);
  const delay = index * stepMs;
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: phase === "hidden" ? hiddenOpacity() : 1,
        transform: phase === "hidden" ? `translateY(${hiddenOffset(distancePx)}px)` : "none",
        transition: transitionFor(
          phase,
          `opacity 500ms ${EASE} ${delay}ms, transform 500ms ${EASE} ${delay}ms`,
        ),
      }}
    >
      {children}
    </div>
  );
}

type CountUpStatProps = {
  target: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
};

export function CountUpStat({
  target,
  suffix = "",
  durationMs = 1100,
  className,
}: CountUpStatProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setValue(target);
      return;
    }
    const media = window.matchMedia(REDUCED_QUERY);
    if (media.matches) {
      setValue(target);
      return;
    }

    let frame = 0;
    let started = false;
    let observer: IntersectionObserver | null = null;
    let failsafe = 0;

    const animate = () => {
      if (started) return;
      started = true;
      observer?.disconnect();
      window.clearTimeout(failsafe);
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / durationMs));
        setValue(Math.round(target * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if (isCurrentlyInViewport(el)) {
      animate();
      return () => cancelAnimationFrame(frame);
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animate();
        }
      },
      { threshold: 0.01, rootMargin: REVEAL_ROOT_MARGIN },
    );
    observer.observe(el);

    failsafe = window.setTimeout(() => {
      setValue(target);
      observer?.disconnect();
    }, REVEAL_FAILSAFE_MS);

    const onPreferenceChange = () => {
      if (!media.matches) return;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.clearTimeout(failsafe);
      setValue(target);
    };
    media.addEventListener?.("change", onPreferenceChange);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.clearTimeout(failsafe);
      media.removeEventListener?.("change", onPreferenceChange);
    };
  }, [target, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      <span aria-hidden>
        {value}
        {suffix}
      </span>
      <span className="sr-only">
        {target}
        {suffix}
      </span>
    </span>
  );
}
