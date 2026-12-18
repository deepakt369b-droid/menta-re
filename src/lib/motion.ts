import { useEffect, type RefObject } from "react";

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
              { opacity: 1, y: 0, stagger: 0.035, duration: 0.45, ease: "power2.out" },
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
        root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((frame) => {
          const img = frame.querySelector("img");
          if (img)
            gsap.fromTo(
              img,
              { yPercent: -3, scale: 1.07 },
              {
                yPercent: 3,
                scale: 1.07,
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
              duration: 0.45,
              ease: "power3.out",
              stagger: 0.04,
              scrollTrigger: { trigger: list, start: "top 88%", once: true },
            },
          );
        });
        // Hero headline: wipe up from the baseline.
        root.querySelectorAll<HTMLElement>("[data-clip]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(0 0 100% 0)", y: 20 },
            {
              clipPath: "inset(0 0 0% 0)",
              y: 0,
              duration: 0.8,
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
type GlobeKey = { at: number; cx: number; scale: number; opacity: number };
type TextBox = { left: number; right: number; top: number; bottom: number };

/** Sphere radius as a share of the globe box, padded for the wordmark ring. */
const GLOBE_CLEAR_RADIUS = 0.4;
const GLOBE_TEXT_OPACITY = 0.12;
const GLOBE_TEXT_FEATHER_PX = 48;

/** Line boxes of text that is not on an opaque card, in document coordinates. */
function measureUncardedText(root: HTMLElement): TextBox[] {
  const boxes: TextBox[] = [];
  const range = document.createRange();
  root.querySelectorAll<HTMLElement>("[data-globe-avoid]").forEach((el) => {
    range.selectNodeContents(el);
    for (const r of Array.from(range.getClientRects())) {
      if (r.width < 2 || r.height < 2) continue;
      boxes.push({
        left: r.left,
        right: r.right,
        top: r.top + window.scrollY,
        bottom: r.bottom + window.scrollY,
      });
    }
  });
  return boxes;
}

function globeKeyframes(root: HTMLElement): GlobeKey[] | null {
  const stop = (name: string) => root.querySelector<HTMLElement>(`[data-globe-stop="${name}"]`);
  const credentials = stop("credentials");
  const services = stop("services");
  const engagement = stop("engagement");
  const fade = root.querySelector<HTMLElement>("[data-globe-fade]");
  if (!credentials || !services || !engagement || !fade) return null;

  const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const c = top(credentials);
  const s = top(services);
  const e = top(engagement);
  const f = top(fade);
  const right = vw * 0.955;
  const left = vw * 0.045;
  const half = vh * 0.5;

  return [
    { at: c - vh * 0.6, cx: -1, scale: 1, opacity: 1 },
    { at: c - vh * 0.28, cx: vw * 0.93, scale: 0.6, opacity: 0.95 },
    { at: c - vh * 0.08, cx: vw * 0.9, scale: 0.65, opacity: 0.95 },
    { at: s - half + 120, cx: left, scale: 0.72, opacity: 0.92 },
    { at: e - half - 170, cx: left, scale: 0.72, opacity: 0.92 },
    { at: e - half + 150, cx: right, scale: 0.78, opacity: 0.92 },
    { at: f - vh - 260, cx: right, scale: 0.78, opacity: 0.92 },
    { at: f - vh * 0.75, cx: right, scale: 0.78, opacity: 0 },
  ];
}

function mountGlobeTravel(
  gsap: Gsap,
  ScrollTrigger: ScrollTriggerStatic,
  root: HTMLElement,
  globeEl: HTMLElement,
): () => void {
  const dimEl = globeEl.querySelector<HTMLElement>("[data-globe-dim]");
  let timeline: ReturnType<Gsap["timeline"]> | null = null;
  let text: TextBox[] = [];
  // Untransformed centre and size of the globe box while its stage is stuck.
  let home = { cx: 0, cy: 0, size: 0 };

  const dimBehindText = () => {
    if (!dimEl) return;
    const scale = Number(gsap.getProperty(globeEl, "scale")) || 1;
    const cx = home.cx + Number(gsap.getProperty(globeEl, "x"));
    const cy = home.cy + Number(gsap.getProperty(globeEl, "y"));
    const radius = home.size * GLOBE_CLEAR_RADIUS * scale;
    let gap = GLOBE_TEXT_FEATHER_PX;
    for (const box of text) {
      const dx = Math.max(box.left - cx, 0, cx - box.right);
      const dy = Math.max(box.top - window.scrollY - cy, 0, cy - (box.bottom - window.scrollY));
      gap = Math.min(gap, Math.hypot(dx, dy) - radius);
      if (gap <= 0) break;
    }
    const clear = Math.max(gap, 0) / GLOBE_TEXT_FEATHER_PX;
    dimEl.style.opacity = String(GLOBE_TEXT_OPACITY + (1 - GLOBE_TEXT_OPACITY) * clear);
  };

  const build = () => {
    timeline?.scrollTrigger?.kill();
    timeline?.kill();
    gsap.set(globeEl, { clearProps: "transform,opacity" });
    const keys = globeKeyframes(root);
    const stage = globeEl.parentElement;
    if (!keys || !stage) return;

    const rect = globeEl.getBoundingClientRect();
    const stageTop = stage.getBoundingClientRect().top;
    home = { cx: rect.left + rect.width / 2, cy: rect.top - stageTop + rect.height / 2, size: rect.width };
    text = measureUncardedText(root);

    const first = keys[0]!;
    const last = keys[keys.length - 1]!;
    timeline = gsap.timeline({
      onUpdate: dimBehindText,
      scrollTrigger: {
        start: () => Math.max(first.at, 0),
        end: () => Math.max(last.at, 1),
        scrub: 0.5,
      },
    });
    const origin = Math.max(first.at, 0);
    let previous = { at: origin, x: 0, scale: 1, opacity: 1 };
    for (const key of keys.slice(1)) {
      const at = Math.max(key.at, previous.at + 1);
      const next = { at, x: key.cx - home.cx, scale: key.scale, opacity: key.opacity };
      timeline.fromTo(
        globeEl,
        { x: previous.x, scale: previous.scale, opacity: previous.opacity },
        {
          x: next.x,
          scale: next.scale,
          opacity: next.opacity,
          duration: at - previous.at,
          ease: "sine.inOut",
          immediateRender: false,
        },
        previous.at - origin,
      );
      previous = next;
    }
    dimBehindText();
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  let size = "";
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      build();
      ScrollTrigger.refresh();
    }, 150);
  };
  // Lazy sections (the engagement deck) and resizes change every stop.
  const observer = new ResizeObserver(() => {
    const next = `${root.offsetWidth}x${root.offsetHeight}x${window.innerHeight}`;
    if (next === size) return;
    size = next;
    schedule();
  });
  build();
  observer.observe(root);
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("scroll", dimBehindText, { passive: true });

  return () => {
    clearTimeout(timer);
    observer.disconnect();
    window.removeEventListener("resize", schedule);
    window.removeEventListener("scroll", dimBehindText);
    timeline?.scrollTrigger?.kill();
    timeline?.kill();
    gsap.set(globeEl, { clearProps: "transform,opacity" });
    dimEl?.style.removeProperty("opacity");
  };
}

/**
 * Globe scroll link: fades the globe in once, then a custom event
 * "globe-scroll-velocity" fires on window with the scroll velocity (px/s).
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

      // CSS-based entrance fade (desktop overlay globe only; skip the inline
      // mobile globe). GSAP owns opacity from here on, so drop the inline value.
      const globeEl = root.querySelector<HTMLElement>("[data-globe-overlay] [data-globe]");
      if (globeEl) {
        globeEl.style.opacity = "0";
        globeEl.style.transition = "opacity 0.8s ease";
        requestAnimationFrame(() => {
          if (!cancelled && globeEl.isConnected) {
            globeEl.style.transition = "";
            globeEl.style.opacity = "";
          }
        });
      }

      const mm = gsap.matchMedia(root);
      cleanup = () => mm.revert();

      mm.add({ motion: motionQuery, desktop: desktopQuery }, (context) => {
        if (!context.conditions?.["motion"]) return;
        if (!globeEl) return;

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

        // Desktop: the globe travels behind the page content (overlay z-5,
        // section content z-10). One scrubbed timeline owns x/y/scale/opacity,
        // so its state depends only on scroll position. Never rotation.
        if (!context.conditions["desktop"]) return;
        if (!root.querySelector("[data-globe-overlay]")) return;
        return mountGlobeTravel(gsap, ScrollTrigger, root, globeEl);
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
