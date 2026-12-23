import { render, waitFor } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useScrollMotion } from "./motion";

const calls = vi.hoisted(() => ({ tweens: [] as object[], reverted: 0, triggers: [] as object[] }));

// jsdom has no layout, so gsap is replaced by a recorder of what would be animated.
vi.mock("gsap", () => {
  const record = (...vars: object[]) => void calls.tweens.push(...vars);
  const timeline = (options: object) => {
    calls.triggers.push(options);
    const tl = {
      fromTo: (_: unknown, from: object, to: object) => (record(from, to), tl),
    };
    return tl;
  };
  return {
    gsap: {
      registerPlugin: vi.fn(),
      fromTo: (_: unknown, from: object, to: object) => record(from, to),
      to: (_: unknown, to: object) => record(to),
      timeline,
      matchMedia: () => {
        const cleanups: (() => void)[] = [];
        return {
          add: (query: string | Record<string, string>, run: (context: object) => unknown) => {
            const conditions =
              typeof query === "string"
                ? {}
                : Object.fromEntries(
                    Object.entries(query).map(([key, q]) => [key, window.matchMedia(q).matches]),
                  );
            const cleanup = run({ conditions, add: (fn: () => () => void) => void fn });
            if (typeof cleanup === "function") cleanups.push(cleanup as () => void);
          },
          revert: () => {
            calls.reverted++;
            cleanups.splice(0).forEach((cleanup) => cleanup());
          },
        };
      },
    },
  };
});
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: { refresh: vi.fn() } }));

function Page() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);
  return (
    <div ref={ref}>
      <h1 data-clip>Heading</h1>
      <p data-words="intro">
        <span data-word>a</span>
      </p>
      <p data-words="">
        <span data-word>b</span>
      </p>
      <div data-scrub>
        <i data-scrub-bar />
      </div>
      <ul data-list>
        <li data-list-item="1">
          <i data-list-bar />
        </li>
      </ul>
      <div data-parallax>
        <img alt="" />
      </div>
      <div data-clip>
        <img alt="" />
      </div>
      <div data-reveal>copy</div>
      <ul data-stagger>
        <li>row</li>
      </ul>
      <section>
        <div data-hscroll>
          <div data-hscroll-track />
        </div>
      </section>
      <section data-pin>
        <div data-step>one</div>
      </section>
    </div>
  );
}

const setup = (reduced: boolean) => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion") ? !reduced : true,
  }));
  Object.defineProperty(document, "fonts", {
    value: { ready: Promise.resolve() },
    configurable: true,
  });
  // Everything sits below the fold, so reveals are set up.
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    top: 5000,
  } as DOMRect);
};

describe("useScrollMotion", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    calls.tweens.length = 0;
    calls.triggers.length = 0;
    calls.reverted = 0;
  });

  it("animates only transform, opacity and clip-path, then reverts on unmount", async () => {
    setup(false);
    const page = render(<Page />);
    await waitFor(() => expect(calls.tweens.length).toBeGreaterThan(8));

    const allowed = new Set(["x", "y", "yPercent", "scale", "scaleX", "scaleY", "opacity"]);
    allowed.add("clipPath");
    const timing = ["duration", "ease", "stagger", "scrollTrigger"];
    const animated = calls.tweens.flatMap(Object.keys).filter((key) => !timing.includes(key));
    expect(animated.filter((key) => !allowed.has(key))).toEqual([]);

    const durations = calls.tweens.flatMap((v) => ("duration" in v ? [v.duration as number] : []));
    expect(durations.filter((d) => d < 0.5 || d > 0.7)).toEqual([]);

    expect(calls.tweens).toContainEqual({ scale: 1.06 });

    page.unmount();
    expect(calls.reverted).toBeGreaterThan(0);
  });

  it("drifts photographs further on phones, where the frames are small", async () => {
    setup(false);
    vi.stubGlobal("innerWidth", 390);
    const page = render(<Page />);
    await waitFor(() => expect(calls.tweens).toContainEqual({ yPercent: -8, scale: 1.2 }));
    page.unmount();
  });

  it("does nothing under reduced motion", async () => {
    setup(true);
    const page = render(<Page />);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(calls.tweens).toEqual([]);
    page.unmount();
  });
});
