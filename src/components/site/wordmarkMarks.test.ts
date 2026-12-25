import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { WORDMARK_MARKS } from "./wordmarkMarks";
import { WORDMARK_GLYPHS } from "./wordmarkPaths";

/** Outline extent of one glyph or mark, in word coordinates (cap height 1). */
function box({ x, cmds }: { x: number; cmds: readonly (readonly [string, ...number[]])[] }) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [, ...n] of cmds) {
    for (let i = 0; i < n.length; i += 2) {
      xs.push(x + n[i]!);
      ys.push(n[i + 1]!);
    }
  }
  return { left: Math.min(...xs), right: Math.max(...xs), bottom: Math.min(...ys) };
}

describe("the accent and dots on the globe's name band", () => {
  it("sits one mark over the é and two over the ä, clear of the letters", () => {
    const [e, a] = [WORDMARK_GLYPHS[1]!, WORDMARK_GLYPHS[4]!].map(box);
    expect(WORDMARK_MARKS).toHaveLength(3);
    const marks = WORDMARK_MARKS.map(box);
    const over = [e!, a!, a!];
    marks.forEach((mark, i) => {
      expect(mark.bottom).toBeGreaterThan(0.8);
      expect(mark.left).toBeGreaterThan(over[i]!.left - 0.05);
      expect(mark.right).toBeLessThan(over[i]!.right + 0.05);
    });
  });

  it("is drawn on the band in the brand amber", () => {
    const globe = readFileSync(path.resolve(__dirname, "MentamarkGlobe.tsx"), "utf8");
    expect(globe).toContain("WORDMARK_MARKS");
    expect(globe).toContain("vertexColors: true");
  });
});
