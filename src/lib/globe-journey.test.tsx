import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGlobeJourney } from "./motion";

type Trigger = {
  onUpdate?: (self: { progress: number; getVelocity: () => number }) => void;
  onRefresh?: (self: { progress: number }) => void;
  end?: unknown;
};

const mocks = vi.hoisted(() => ({
  set: vi.fn(),
  create: vi.fn(),
  kill: vi.fn(),
  refresh: vi.fn(),
  revert: vi.fn(),
}));

vi.mock("gsap", () => ({
  gsap: {
    registerPlugin: vi.fn(),
    set: mocks.set,
    matchMedia: () => {
      const cleanups: Array<() => void> = [];
      return {
        add: (
          queries: Record<string, string>,
          run: (context: { conditions: Record<string, boolean> }) => void | (() => void),
        ) => {
          const conditions = Object.fromEntries(
            Object.entries(queries).map(([key, query]) => [key, window.matchMedia(query).matches]),
          );
          const cleanup = run({ conditions });
          if (cleanup) cleanups.push(cleanup);
        },
        revert: () => {
          mocks.revert();
          cleanups.forEach((cleanup) => cleanup());
        },
      };
    },
  },
}));
vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: { create: mocks.create, refresh: mocks.refresh },
}));

const setup = ({ reduced = false, saveData = false } = {}) => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion") ? !reduced : true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  Object.defineProperty(navigator, "connection", { value: { saveData }, configurable: true });
  const root = document.createElement("div");
  root.innerHTML = `<div data-globe-slot="hero"><div data-globe></div></div><div data-globe-slot="dock"></div>`;
  document.body.append(root);
  const rects = { hero: [700, 100, 500], dock: [800, 900, 400] } as const;
  for (const [name, [left, top, size]] of Object.entries(rects)) {
    root.querySelector(`[data-globe-slot="${name}"]`)!.getBoundingClientRect = () =>
      ({ left, top, width: size, height: size }) as DOMRect;
  }
  return { root, globe: root.querySelector("[data-globe]")! };
};

const pathTrigger = () =>
  mocks.create.mock.calls.map(([config]) => config as Trigger).find((config) => config.onRefresh);

beforeEach(() => {
  vi.clearAllMocks();
  mocks.create.mockReturnValue({ kill: mocks.kill });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "connection");
  document.body.innerHTML = "";
});

describe("useGlobeJourney", () => {
  it("moves the globe to the dock as scroll progresses, at full opacity", async () => {
    const { root, globe } = setup();
    renderHook(() => useGlobeJourney({ current: root }));
    await vi.waitFor(() => expect(pathTrigger()).toBeDefined());

    pathTrigger()!.onUpdate!({ progress: 1, getVelocity: () => 0 });
    expect(mocks.set).toHaveBeenLastCalledWith(globe, { x: 50, y: 750, scale: 0.8 });
  });

  it("follows the sticky dock once the globe has arrived", async () => {
    const { root, globe } = setup();
    mocks.create.mockReturnValue({ kill: mocks.kill, progress: 1 });
    renderHook(() => useGlobeJourney({ current: root }));
    await vi.waitFor(() => expect(pathTrigger()).toBeDefined());

    root.querySelector('[data-globe-slot="dock"]')!.getBoundingClientRect = () =>
      ({ left: 800, top: 1400, width: 400, height: 400 }) as DOMRect;
    for (const [config] of mocks.create.mock.calls as [Trigger][]) {
      if (!config.onRefresh) config.onUpdate?.({ progress: 0.5, getVelocity: () => 0 });
    }
    expect(mocks.set).toHaveBeenLastCalledWith(globe, { x: 50, y: 1250, scale: 0.8 });
  });

  it.each([{ reduced: true }, { saveData: true }])(
    "creates no path with %o",
    async (preference) => {
      const { root } = setup(preference);
      renderHook(() => useGlobeJourney({ current: root }));
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(pathTrigger()).toBeUndefined();
    },
  );

  it("kills the path and clears the transform on leaving the page", async () => {
    const { root, globe } = setup();
    const hook = renderHook(() => useGlobeJourney({ current: root }));
    await vi.waitFor(() => expect(pathTrigger()).toBeDefined());

    hook.unmount();
    expect(mocks.kill).toHaveBeenCalled();
    expect(mocks.set).toHaveBeenLastCalledWith(globe, { clearProps: "transform" });
  });
});
