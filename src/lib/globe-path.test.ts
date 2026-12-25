import { Group, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { bandLine, bandOpacity, bandStrip, globePose, type Globe } from "./globe-path";

const wide = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
const horizon: Globe = { x: 720, y: 960, r: 660 };

describe("globePose", () => {
  it("starts on the horizon the hero gives it, and holds there above the page", () => {
    expect(globePose(horizon, wide, 0)).toEqual(horizon);
    expect(globePose(horizon, wide, -0.4)).toEqual(horizon);
  });

  it.each([
    ["wide", wide],
    ["phone", phone],
  ])("ends centred, filling a %s screen, and stays there", (_name, view) => {
    const end = globePose(horizon, view, 1);
    expect(end.x).toBeCloseTo(view.width / 2);
    expect(Math.abs(end.y - view.height / 2)).toBeLessThan(view.height * 0.05);
    expect(end.r * 2).toBeGreaterThan(Math.min(view.width, view.height));
    expect(globePose(horizon, view, 3)).toEqual(end);
  });

  it("leaves the section title clear of its bright edge on short phones", () => {
    const { y, r } = globePose(horizon, { width: 320, height: 568 }, 1);
    expect(y - r).toBeGreaterThanOrEqual(116);
  });

  it("only ever rises", () => {
    const heights = Array.from({ length: 21 }, (_, i) => globePose(horizon, wide, i / 20).y);
    for (const [i, y] of heights.slice(1).entries()) expect(y).toBeLessThanOrEqual(heights[i]!);
  });
});

describe("bandOpacity", () => {
  it("is gone before the first authority is in place", () => {
    expect(bandOpacity(0)).toBe(1);
    expect(bandOpacity(-0.2)).toBe(1);
    expect(bandOpacity(0.5)).toBe(0);
    expect(bandOpacity(1)).toBe(0);
  });
});

describe("bandLine", () => {
  it("passes near the bottom of the screen", () => {
    expect(bandLine(900, 545, 660)).toBeCloseTo(783);
  });

  it("drops below the buttons on a short phone instead of crossing them", () => {
    expect(bandLine(568, 505, 278) - 0.2 * 278).toBeGreaterThanOrEqual(505);
  });
});

describe("bandStrip", () => {
  const ring = { orbit: 1.12, bandTilt: 0.17, axialTilt: 0.16, near: 0.3 };
  const letters = { bottom: -0.02, top: 0.28, inner: 1.1, outer: 1.24 };

  it.each([-1.2, 0, 0.4])("holds every letter that faces the reader (band at %s)", (lift) => {
    const tilted = new Group();
    tilted.rotation.z = ring.axialTilt;
    const axis = new Group();
    axis.rotation.x = ring.bandTilt;
    axis.position.y = lift;
    tilted.add(axis);
    tilted.updateMatrixWorld(true);

    const { lo, hi } = bandStrip(lift, ring, letters);
    const middle = lift - Math.sin(ring.bandTilt) * ring.orbit;
    for (let turn = 0; turn < Math.PI * 2; turn += 0.01) {
      for (const radius of [letters.inner, letters.outer]) {
        for (const y of [letters.bottom, letters.top]) {
          const point = new Vector3(Math.sin(turn) * radius, y, Math.cos(turn) * radius);
          point.applyMatrix4(axis.matrixWorld);
          if (point.z <= ring.near) continue;
          expect(point.y - middle).toBeGreaterThanOrEqual(lo - 1e-3);
          expect(point.y - middle).toBeLessThanOrEqual(hi + 1e-3);
        }
      }
    }
    // Shaded every frame, so it stays a strip.
    expect(hi - lo).toBeLessThan(0.95);
  });
});
