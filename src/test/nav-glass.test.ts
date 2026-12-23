// @vitest-environment node
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../..");
const css = readFileSync(path.join(ROOT, "src/styles.css"), "utf8");
const percent = (name: string) =>
  Number(new RegExp(`--${name}:\\s*([\\d.]+)%`).exec(css)?.[1]) / 100;

/** Halfway between brand #2e368e and brand-deep #1d2366, as --glass-color mixes them. */
const GLASS = [0x25, 0x2c, 0x7a];
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe("navbar glass", () => {
  it("keeps white labels at 4.5:1 over a white page, on the bar and on the drop", () => {
    const [tint, dim, drop] = [percent("glass-tint"), percent("glass-dim"), percent("glass-drop")];
    const bar = GLASS.map((v) => v * tint + 255 * dim * (1 - tint));
    const onDrop = bar.map((v) => v * (1 - drop) + 255 * drop);
    expect(1.05 / (luminance(bar) + 0.05)).toBeGreaterThanOrEqual(4.5);
    expect(1.05 / (luminance(onDrop) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  it("is solid by default, and clear only where the browser can blur and the visitor allows it", () => {
    const base = /\n {2}\.nav-glass \{([^}]*)\}/.exec(css)?.[1];
    expect(base).toContain("background-color: var(--brand-deep)");
    expect(css).toMatch(
      /@supports \(backdrop-filter: blur\(1px\)\)[^{]*\{\s*@media not \(prefers-reduced-transparency: reduce\)/,
    );
  });

  it("belongs to the navbar alone", () => {
    const files = (readdirSync(path.join(ROOT, "src"), { recursive: true }) as string[]).filter(
      (file) =>
        /\.tsx$/.test(file) &&
        !/\.test\./.test(file) &&
        /\bnav-glass\b/.test(readFileSync(path.join(ROOT, "src", file), "utf8")),
    );
    expect(files.map((file) => path.basename(file))).toEqual(["SiteHeader.tsx"]);
  });

  it("turns icons and moves the drop only when motion is welcome", () => {
    for (const name of ["nav-turn", "nav-still"]) {
      const before = css.slice(0, css.indexOf(`animation: ${name}`));
      expect(before.slice(before.lastIndexOf("@media")), name).toContain(
        "prefers-reduced-motion: no-preference",
      );
    }
  });
});

describe("navbar icons", () => {
  const dir = path.join(ROOT, "public/images/nav");
  const NAMES = [
    "services",
    "industries",
    "regulators",
    "about",
    "insights",
    "gallery",
    "contact",
    "calendar",
  ];

  it("have a light still and a turning strip each", () => {
    for (const name of NAMES) {
      expect(statSync(path.join(dir, `${name}.webp`)).size, name).toBeLessThanOrEqual(10 * 1024);
      expect(statSync(path.join(dir, `${name}-turn.webp`)).size, name).toBeLessThanOrEqual(
        64 * 1024,
      );
    }
  });

  it("say where they came from", () => {
    const credits = readFileSync(path.join(ROOT, "public/images/CREDITS.md"), "utf8");
    expect(credits).toContain("scripts/render-nav-icons.mjs");
  });
});
