// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(__dirname, "..");
const NON_PUBLIC =
  /(^|\/)(_authenticated|admin|ui|test|api)(\/|\.)|routes\/auth|\.test\.|MentamarkGlobe/;

function publicComponents(dir = SRC): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return publicComponents(full);
    const rel = path.relative(SRC, full).replaceAll("\\", "/");
    return rel.endsWith(".tsx") && !NON_PUBLIC.test(rel) ? [rel] : [];
  });
}

/** Decoration the client rejected as template-looking. */
const TELLS: [string, RegExp][] = [
  ["slanted gold tabs", /polygon\(/],
  ["frosted glass", /backdrop-blur/],
  ["gradient washes", /radial-gradient|bg-gradient-to|linear-gradient\(180deg/],
  ["gold dashes before labels", /h-\[(?:1\.5|2)px\] w-\d/],
  ["gold side-stripe cards", /border-l-4 border-l-signal/],
  ["dot-joined labels", /["'`>}] ?[^"'`]*? · /],
  ["two-colour headlines", /<MaskedLineReveal[^>]*text-signal/],
];

describe("public pages", () => {
  it.each(TELLS)("have no %s", (_name, pattern) => {
    const offenders = publicComponents().filter((file) =>
      // Splitting stored text on the dot removes it from the page.
      pattern.test(readFileSync(path.join(SRC, file), "utf8").replaceAll('split(" · ")', "")),
    );
    expect(offenders).toEqual([]);
  });
});

describe("headline wipes", () => {
  it("leave room for descenders, which tight line heights push outside the clip", () => {
    const css = readFileSync(path.join(SRC, "styles.css"), "utf8");
    expect(css).toMatch(/\[data-clip\]:not\(:has\(img\)\) \{\s*padding-bottom: 0\.\d+em;/);
  });
});

describe("headings", () => {
  it("set h4 names in the display face like every other heading", () => {
    const css = readFileSync(path.join(SRC, "styles.css"), "utf8");
    expect(css).toMatch(/h3,\s*h4[^{]*\{[^}]*font-family/);
  });
});

describe("photo chapters", () => {
  it("only fix the photograph to the screen when motion is welcome", () => {
    const css = readFileSync(path.join(SRC, "styles.css"), "utf8");
    const before = css.slice(0, css.search(/\.chapter-window > img \{\s*position: fixed/));
    expect(before.slice(before.lastIndexOf("@media"))).toContain(
      "prefers-reduced-motion: no-preference",
    );
  });
});
