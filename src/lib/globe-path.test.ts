import { describe, expect, it } from "vitest";
import { globePose, type Box } from "./globe-path";

const hero: Box = { left: 700, top: 120, width: 500, height: 500 };
const dock: Box = { left: 820, top: 900, width: 360, height: 360 };
const steps = Array.from({ length: 101 }, (_, i) => i / 100);

/** Where the globe's box ends up after the pose is applied about its centre. */
const boxAt = (from: Box, to: Box, progress: number) => {
  const pose = globePose(from, to, progress);
  const width = from.width * pose.scale;
  const height = from.height * pose.scale;
  return {
    left: from.left + from.width / 2 + pose.x - width / 2,
    top: from.top + from.height / 2 + pose.y - height / 2,
    width,
    height,
  };
};

const expectBox = (actual: Box, expected: Box) => {
  for (const key of ["left", "top", "width", "height"] as const) {
    expect(actual[key]).toBeCloseTo(expected[key]);
  }
};

describe("globePose", () => {
  it("starts on the hero slot and ends on the dock slot", () => {
    expectBox(boxAt(hero, dock, 0), hero);
    expectBox(boxAt(hero, dock, 1), dock);
  });

  it("clamps progress outside 0 to 1", () => {
    expect(globePose(hero, dock, -2)).toEqual(globePose(hero, dock, 0));
    expect(globePose(hero, dock, 3)).toEqual(globePose(hero, dock, 1));
  });

  it("never reverses", () => {
    const tops = steps.map((p) => boxAt(hero, dock, p).top);
    const lefts = steps.map((p) => boxAt(hero, dock, p).left);
    for (let i = 1; i < steps.length; i++) {
      expect(tops[i]!).toBeGreaterThanOrEqual(tops[i - 1]!);
      expect(lefts[i]!).toBeGreaterThanOrEqual(lefts[i - 1]!);
    }
  });

  it.each([1024, 1440, 1920])("stays out of the text column at %ipx", (viewport) => {
    // The page grid: max 1280px, 32px padding, 12 columns with 32px gaps.
    const container = Math.min(viewport, 1280);
    const gridLeft = (viewport - container) / 2 + 32;
    const gridWidth = container - 64;
    const column = (gridWidth - 11 * 32) / 12;
    const columnLeft = (n: number) => gridLeft + n * (column + 32);
    const span = (n: number) => n * column + (n - 1) * 32;

    // Text on the left and both slots on the right span 6 columns each.
    const rightSlot = (max: number, top: number) => {
      const size = Math.min(span(6), max);
      return { left: columnLeft(6) + span(6) - size, top, width: size, height: size };
    };
    const textRight = columnLeft(6) - 32;

    for (const p of steps) {
      expect(boxAt(rightSlot(520, 100), rightSlot(420, 900), p).left).toBeGreaterThan(textRight);
    }
  });

  it("keeps the hero pose when the dock is missing or has no size", () => {
    const still = { x: 0, y: 0, scale: 1 };
    expect(globePose(hero, null, 0.7)).toEqual(still);
    expect(globePose(hero, { left: 0, top: 0, width: 0, height: 0 }, 0.7)).toEqual(still);
    expect(globePose({ ...hero, width: 0 }, dock, 0.7)).toEqual(still);
  });
});
