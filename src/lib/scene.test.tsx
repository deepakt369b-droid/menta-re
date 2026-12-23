import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sceneQuery, scenePosition, useScene } from "./scene";

describe("scenePosition", () => {
  it("starts on the first step and ends on the last", () => {
    expect(scenePosition(0, 4)).toBe(0);
    expect(scenePosition(1, 4)).toBe(3);
  });

  it("clamps progress outside the scene", () => {
    expect(scenePosition(-2, 4)).toBe(0);
    expect(scenePosition(9, 4)).toBe(3);
  });

  it("rests on each step before moving to the next, and never reverses", () => {
    expect(scenePosition(0.1, 4)).toBe(0);
    expect(scenePosition(0.3, 4)).toBe(1);
    const path = Array.from({ length: 101 }, (_, i) => scenePosition(i / 100, 4));
    path.slice(1).forEach((p, i) => expect(p).toBeGreaterThanOrEqual(path[i]!));
  });

  it("copes with a single step", () => {
    expect(scenePosition(0.9, 1)).toBe(0);
  });
});

function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, pinned, goTo } = useScene(ref, 4);
  return (
    <div ref={ref} data-testid="scene">
      <div className="scene-stage" />
      <output>{pinned ? `pinned ${active}` : "flow"}</output>
      <button onClick={() => goTo(2)}>third</button>
    </div>
  );
}

const stub = (matches: boolean) => {
  const listeners = new Set<() => void>();
  const mq = {
    matches,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  vi.stubGlobal("matchMedia", () => mq);
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => (fn(), 1));
  return (next: boolean) => {
    mq.matches = next;
    listeners.forEach((fn) => fn());
  };
};

const place = (top: number) => {
  screen.getByTestId("scene").getBoundingClientRect = () =>
    ({ top, height: window.innerHeight + 1000 }) as DOMRect;
  fireEvent.scroll(window);
};

describe("useScene", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("runs on desktops and upright phones, and never against reduced motion", () => {
    const [wide, phone] = sceneQuery.split(", ");
    expect(wide).toContain("(min-width: 1024px)");
    expect(phone).toContain("(max-width: 1023px)");
    expect(phone).toContain("(orientation: portrait)");
    for (const query of [wide, phone]) {
      expect(query).toContain("(prefers-reduced-motion: no-preference)");
    }
  });

  it("uses the same conditions as the stylesheet that lays the scenes out", () => {
    const css = readFileSync("src/styles.css", "utf8").replace(/\s+/g, " ");
    for (const query of sceneQuery.split(", ")) {
      // Once for the utility variant, once for the scene mechanics.
      expect(css.split(query).length - 1).toBeGreaterThanOrEqual(2);
    }
  });

  it("measures against the stage, not a window that resizes with the browser bar", () => {
    stub(true);
    render(<Demo />);
    const stage = screen.getByTestId("scene").firstElementChild!;
    Object.defineProperty(stage, "offsetHeight", { value: 700, configurable: true });
    vi.spyOn(screen.getByTestId("scene"), "getBoundingClientRect").mockReturnValue({
      top: -500,
      height: 1700,
    } as DOMRect);
    vi.stubGlobal("innerHeight", 600);
    fireEvent.scroll(window);
    expect(screen.getByTestId("scene").style.getPropertyValue("--p")).toBe("2.0000");
  });

  it("follows the scroll position", () => {
    stub(true);
    render(<Demo />);
    place(0);
    expect(screen.getByRole("status")).toHaveTextContent("pinned 0");
    place(-600);
    expect(screen.getByRole("status")).toHaveTextContent("pinned 2");
    expect(screen.getByTestId("scene").style.getPropertyValue("--p")).toBe("2.0000");
  });

  it("returns to normal flow when reduced motion is switched on", () => {
    const change = stub(true);
    render(<Demo />);
    place(-600);
    act(() => change(false));
    expect(screen.getByRole("status")).toHaveTextContent("flow");
    expect(screen.getByTestId("scene").style.getPropertyValue("--p")).toBe("");
  });

  it("scrolls the page to a chosen step", () => {
    stub(true);
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    render(<Demo />);
    place(0);
    fireEvent.click(screen.getByRole("button"));
    expect(scenePosition(scrollTo.mock.calls[0]![0].top / 1000, 4)).toBe(2);
  });
});
