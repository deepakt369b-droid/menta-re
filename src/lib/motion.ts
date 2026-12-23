import { useEffect, type RefObject } from "react";
import { globePose, type Box } from "./globe-path";

const motionQuery = "(prefers-reduced-motion: no-preference)";
const desktopQuery = "(min-width: 1024px)";

/** Scoped, reversible scroll effects; content remains readable before and during motion. */
export function useScrollMotion(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia(root);
      cleanup = () => mm.revert();
      mm.add({ motion: motionQuery, desktop: desktopQuery }, (context) => {
        if (!context.conditions?.["motion"]) return;
        const desktop = context.conditions["desktop"];
        root.querySelectorAll<HTMLElement>("[data-words]").forEach((el) => {
          const words = el.querySelectorAll("[data-word]");
          if (el.dataset["words"] === "intro") {
            gsap.fromTo(
              words,
              { opacity: 0.85, y: 12 },
              { opacity: 1, y: 0, stagger: 0.035, duration: 0.5, ease: "power2.out" },
            );
          } else {
            gsap.fromTo(
              words,
              { opacity: 0.85 },
              {
                opacity: 1,
                stagger: 0.06,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top 95%", end: "top 75%", scrub: 0.2 },
              },
            );
          }
        });
        root.querySelectorAll<HTMLElement>("[data-scrub]").forEach((el) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 75%", scrub: 0.2 },
          });
          tl.fromTo(el, { y: 12 }, { y: 0, ease: "none" }, 0);
          const bar = el.querySelector<HTMLElement>("[data-scrub-bar]");
          if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
        });
        root.querySelectorAll<HTMLElement>("[data-list]").forEach((list) => {
          const counter = list.querySelector<HTMLElement>("[data-list-counter]");
          const initialCounter = counter?.textContent ?? "";
          list.querySelectorAll<HTMLElement>("[data-list-item]").forEach((item) => {
            const bar = item.querySelector<HTMLElement>("[data-list-bar]");
            if (bar)
              gsap.fromTo(
                bar,
                { scaleX: 0 },
                {
                  scaleX: 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: item,
                    start: "top 75%",
                    end: "bottom 75%",
                    scrub: 0.2,
                    onEnter: () => {
                      if (counter) counter.textContent = item.dataset["listItem"] ?? "";
                    },
                    onEnterBack: () => {
                      if (counter) counter.textContent = item.dataset["listItem"] ?? "";
                    },
                  },
                },
              );
          });
          context.add(() => () => {
            if (counter) counter.textContent = initialCounter;
          });
        });
        const drift = window.innerWidth < 1024 ? { by: 8, scale: 1.2 } : { by: 3, scale: 1.07 };
        root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((frame) => {
          const img = frame.querySelector("img");
          if (img)
            gsap.fromTo(
              img,
              { yPercent: -drift.by, scale: drift.scale },
              {
                yPercent: drift.by,
                scale: drift.scale,
                ease: "none",
                scrollTrigger: {
                  trigger: frame,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.2,
                },
              },
            );
        });
        const pinMedia = gsap.matchMedia(root);
        if (desktop) {
          root.querySelectorAll<HTMLElement>("[data-hscroll]").forEach((wrap) => {
            const track = wrap.querySelector<HTMLElement>("[data-hscroll-track]");
            const section = wrap.closest("section");
            if (!track || !section) return;
            const dist = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
            if (!dist()) return;
            pinMedia.add(`(min-height: ${Math.ceil(section.offsetHeight + 80)}px)`, () => {
              gsap.to(track, {
                x: () => -dist(),
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top top+=80",
                  end: () => `+=${dist()}`,
                  pin: true,
                  scrub: 0.2,
                  invalidateOnRefresh: true,
                },
              });
            });
          });
          root.querySelectorAll<HTMLElement>("[data-pin]").forEach((section) => {
            const steps = Array.from(section.querySelectorAll<HTMLElement>("[data-step]"));
            if (!steps.length) return;
            // Pin only when the whole chapter fits the viewport; otherwise it
            // reads as a plain list with every step visible.
            pinMedia.add(`(min-height: ${Math.ceil(section.offsetHeight + 80)}px)`, () => {
              const activate = (index: number) => {
                steps.forEach((step, i) => step.classList.toggle("is-active", i === index));
              };
              section.classList.add("is-pinned");
              activate(0);
              gsap.timeline({
                scrollTrigger: {
                  trigger: section,
                  start: "top top+=80",
                  end: `+=${steps.length * 60}%`,
                  pin: true,
                  scrub: 0.3,
                  onUpdate: (self) =>
                    activate(Math.min(steps.length - 1, Math.floor(self.progress * steps.length))),
                },
              });
              return () => {
                section.classList.remove("is-pinned");
                steps.forEach((step) => step.classList.remove("is-active"));
              };
            });
          });
        }
        // Sections rise into place once. Content is fully visible in the
        // server-rendered HTML; this only runs after JS loads. Elements
        // already in the viewport stay at full opacity — no dimmed cards
        // above the fold.
        // Below 1024px reveals never start from opacity 0 (no blank screens
        // while a scrub catches up) and anything within a screen of the fold
        // is left alone.
        const compact = window.innerWidth < 1024;
        const hiddenOpacity = compact ? 0.92 : 0;
        const isAboveFold = (el: HTMLElement) =>
          el.getBoundingClientRect().top <
          (compact ? window.innerHeight + 250 : window.innerHeight * 0.92);
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          if (isAboveFold(el)) return;
          gsap.fromTo(
            el,
            { y: compact ? 10 : 24, opacity: hiddenOpacity },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            },
          );
        });
        // Rows inside a list stagger in.
        root.querySelectorAll<HTMLElement>("[data-stagger]").forEach((list) => {
          if (isAboveFold(list)) return;
          gsap.fromTo(
            list.children,
            { y: compact ? 10 : 16, opacity: hiddenOpacity },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: "power3.out",
              stagger: 0.04,
              scrollTrigger: { trigger: list, start: "top 88%", once: true },
            },
          );
        });
        // Hero headline: wipe up from the baseline.
        root.querySelectorAll<HTMLElement>("[data-clip]").forEach((el) => {
          const image = el.querySelector("img");
          // Photographs: below 1024px they are simply shown.
          if (image && compact) return;
          if (image)
            gsap.fromTo(
              image,
              { scale: 1.06 },
              {
                scale: 1,
                duration: 0.7,
                ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 95%", once: true },
              },
            );
          gsap.fromTo(
            el,
            { clipPath: "inset(0 0 100% 0)", y: 20 },
            {
              clipPath: "inset(0 0 0% 0)",
              y: 0,
              duration: 0.7,
              ease: "power4.out",
              scrollTrigger: { trigger: el, start: "top 95%", once: true },
            },
          );
        });
        let refreshFrame = 0;
        let active = true;
        const refresh = () => {
          cancelAnimationFrame(refreshFrame);
          refreshFrame = requestAnimationFrame(() => {
            if (active) ScrollTrigger.refresh();
          });
        };
        const images = root.querySelectorAll("img");
        images.forEach((img) => img.addEventListener("load", refresh));
        root.addEventListener("toggle", refresh, true);
        void document.fonts.ready.then(() => {
          if (active) refresh();
        });
        refresh();
        return () => {
          pinMedia.revert();
          active = false;
          cancelAnimationFrame(refreshFrame);
          images.forEach((img) => img.removeEventListener("load", refresh));
          root.removeEventListener("toggle", refresh, true);
        };
      });
    })().catch(() => {
      cleanup();
    });
    return () => {
      cancelled = true;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { useScene } from "./scene";

/** Native WebKit scrolling avoids competing with Safari's own momentum/compositing. */
let smoothScroller: { start: () => void; stop: () => void } | null = null;
let isSmoothScrollPaused = false;

/** Pause or resume Lenis (used by modal scroll locking). Safe when Lenis is off. */
export function setSmoothScrollPaused(paused: boolean) {
  isSmoothScrollPaused = paused;
  if (paused) smoothScroller?.stop();
  else smoothScroller?.start();
}

export function useLenis() {
  useEffect(() => {
    const webkit =
      /AppleWebKit/i.test(navigator.userAgent) &&
      !/(Chrome|Chromium|Edg|OPR|Android)/i.test(navigator.userAgent);
    if (webkit) return;
    const motion = window.matchMedia(motionQuery);
    const desktop = window.matchMedia(desktopQuery);
    let generation = 0;
    let destroy = () => {};
    const update = () => {
      const current = ++generation;
      destroy();
      destroy = () => {};
      if (!motion.matches || !desktop.matches) return;
      void (async () => {
        const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (current !== generation) return;
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ duration: 0.8 });
        lenis.on("scroll", ScrollTrigger.update);
        smoothScroller = lenis;
        if (isSmoothScrollPaused) lenis.stop();
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tick);
        destroy = () => {
          gsap.ticker.remove(tick);
          if (smoothScroller === lenis) smoothScroller = null;
          lenis.destroy();
        };
      })().catch(() => {
        destroy();
      });
    };
    motion.addEventListener("change", update);
    desktop.addEventListener("change", update);
    let cancelIdle = () => {};
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => update(), { timeout: 1000 });
      cancelIdle = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(update, 120);
      cancelIdle = () => window.clearTimeout(id);
    }
    return () => {
      cancelIdle();
      generation++;
      motion.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
      destroy();
    };
  }, []);
}

type Gsap = typeof import("gsap").gsap;
type ScrollTriggerStatic = typeof import("gsap/ScrollTrigger").ScrollTrigger;

/** A slot's box in page coordinates, so the pose does not depend on scroll. */
function pageBox(el: Element): Box {
  const rect = el.getBoundingClientRect();
  return {
    left: rect.left + window.scrollX,
    top: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

/**
 * One move from the hero slot to the dock, linked to scroll. The globe then
 * rests in the dock and scrolls away with that section.
 */
function mountGlobePath(
  gsap: Gsap,
  ScrollTrigger: ScrollTriggerStatic,
  root: HTMLElement,
): (() => void) | undefined {
  const hero = root.querySelector<HTMLElement>('[data-globe-slot="hero"]');
  const dock = root.querySelector<HTMLElement>('[data-globe-slot="dock"]');
  const globe = hero?.querySelector<HTMLElement>("[data-globe]");
  if (!hero || !dock || !globe) return;

  const apply = ({ progress }: { progress: number }) =>
    gsap.set(globe, globePose(pageBox(hero), pageBox(dock), progress));

  const trigger = ScrollTrigger.create({
    start: 0,
    // Arrive as the dock reaches the middle of the screen.
    end: () => {
      const box = pageBox(dock);
      return Math.max(box.top + box.height / 2 - window.innerHeight / 2, 1);
    },
    onUpdate: apply,
    onRefresh: apply,
  });

  // The dock is sticky, so once there the globe has to follow it down the section.
  const follow = ScrollTrigger.create({
    trigger: dock.parentElement,
    start: "top bottom",
    end: "bottom top",
    onUpdate: () => {
      if (trigger.progress === 1) apply({ progress: 1 });
    },
  });

  // Lazy sections, fonts and resizes move the slots.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const observer = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 150);
  });
  observer.observe(root);

  return () => {
    clearTimeout(timer);
    observer.disconnect();
    trigger.kill();
    follow.kill();
    gsap.set(globe, { clearProps: "transform" });
  };
}

/**
 * Globe scroll link: the path from hero to dock, plus a "globe-scroll-velocity"
 * event on window carrying the scroll velocity (px/s).
 */
export function useGlobeJourney(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const mm = gsap.matchMedia(root);
      cleanup = () => mm.revert();

      mm.add({ motion: motionQuery, desktop: desktopQuery }, (context) => {
        if (!context.conditions?.["motion"]) return;

        // Page-wide trigger: only its velocity matters (spin boost).
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            window.dispatchEvent(
              new CustomEvent("globe-scroll-velocity", { detail: self.getVelocity() }),
            );
          },
        });

        const saveData = (navigator as { connection?: { saveData?: boolean } }).connection
          ?.saveData;
        // Below 1024px the globe stays in the hero; data saver shows still images.
        if (!context.conditions["desktop"] || saveData) return;
        return mountGlobePath(gsap, ScrollTrigger, root);
      });
    })().catch(() => {
      cleanup();
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [scope]);
}
