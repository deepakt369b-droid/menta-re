// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const SRC = path.resolve(__dirname, "..");
const css = readFileSync(path.join(SRC, "styles.css"), "utf8");
const root = css.slice(css.indexOf(":root {"), css.indexOf("@layer base"));

/** Company profile PDF palette. */
const PALETTE = {
  brand: "#2e368e",
  "brand-deep": "#1d2366",
  signal: "#faaf3b",
  "signal-deep": "#e28c06",
  secondary: "#f3f4fa",
  border: "#e6e7f2",
  foreground: "#1f2433",
  "muted-foreground": "#4d4e4e",
  background: "#ffffff",
} as const;
type Token = keyof typeof PALETTE;

const token = (name: string) =>
  new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(root)?.[1]?.toLowerCase();

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

/** Third-party brand and error colours that are not part of the company palette. */
const ALLOWED = new Set(["#b42318", "#912018", "#fef3f2", "#25d366", "#1faf5a"]);
/** 3D materials, which are not UI colours. */
const SKIP_FILES = ["components/site/MentamarkGlobe.tsx"];
/** Files that cannot read CSS variables: palette hex only. */
const PALETTE_HEX_OK = [
  "lib/error-page.ts",
  "routes/__root.tsx",
  // Generated from the client's logo file.
  "components/site/logoPaths.ts",
];
const NON_PUBLIC = /(^|\/)(_authenticated|admin|ui|test|api)(\/|\.)|routes\/auth|\.test\./;

function publicSources(dir = SRC): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return publicSources(full);
    const rel = path.relative(SRC, full).replaceAll("\\", "/");
    return /\.tsx?$/.test(rel) && !NON_PUBLIC.test(rel) ? [rel] : [];
  });
}

describe("brand tokens", () => {
  it.each(Object.entries(PALETTE))("--%s is %s", (name, hex) => {
    expect(token(name)).toBe(hex);
  });

  it.each<[Token, Token]>([
    ["foreground", "background"],
    ["foreground", "secondary"],
    ["muted-foreground", "background"],
    ["muted-foreground", "secondary"],
    ["brand", "background"],
    ["brand", "secondary"],
    ["background", "brand"],
    ["background", "brand-deep"],
    ["signal", "brand"],
    ["signal", "brand-deep"],
    ["foreground", "signal"],
    ["foreground", "signal-deep"],
  ])("%s on %s passes 4.5:1", (fg, bg) => {
    expect(contrast(PALETTE[fg], PALETTE[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it("public source files use tokens, not raw colours", () => {
    const offenders: string[] = [];
    const palette = new Set<string>(Object.values(PALETTE));
    for (const file of publicSources()) {
      if (SKIP_FILES.includes(file)) continue;
      const source = readFileSync(path.join(SRC, file), "utf8");
      const found = (
        source.match(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])|rgba?\(\s*\d+[\s,_]+\d+[\s,_]+\d+/g) ?? []
      )
        .map((value) => value.toLowerCase())
        .filter((value) => {
          if (value.startsWith("#")) {
            if (ALLOWED.has(value)) return false;
            return !(PALETTE_HEX_OK.includes(file) && palette.has(value));
          }
          // Neutral black and white overlays are fine; tinted rgb() must be a token.
          const [r, g, b] = value.match(/\d+/g)!.map(Number);
          return !(r === g && g === b);
        });
      if (found.length) offenders.push(`${file}: ${found.length}`);
    }
    expect(offenders).toEqual([]);
  });

  it("public pages use flat colour, not animated silk shaders", () => {
    const offenders = publicSources().filter((file) =>
      /SilkBackdrop|SilkShaderCanvas|MinimalHeroShader/.test(
        readFileSync(path.join(SRC, file), "utf8"),
      ),
    );
    expect(offenders).toEqual([]);
  });
});

describe("type and shape", () => {
  it("uses bold sans headings with no italic, uppercase tracked labels or slanted shapes", () => {
    const banned =
      /(?<![\w-])(font-editorial|italic|uppercase|-?skew-x-(\[[^\]]+\]|\d+))(?![\w-])|skewX\(|tracking-\[0\.\d+em\]|Playfair|playfair/g;
    const offenders = publicSources()
      .map((file) => [file, readFileSync(path.join(SRC, file), "utf8").match(banned)] as const)
      .filter(([, hits]) => hits)
      .map(([file, hits]) => `${file}: ${[...new Set(hits)].join(" ")}`);
    if (/Playfair|playfair/.test(css)) offenders.push("styles.css: Playfair");
    expect(offenders).toEqual([]);
  });
});

describe("corners", () => {
  it("keeps cards and controls at 4px or less", () => {
    const banned =
      /(?<![\w-])rounded(-[trblse]{1,2})?-(md|lg|xl|2xl|3xl|\[(?:[5-9]|\d\d+)px\])(?![\w-])/g;
    const offenders = publicSources()
      .map((file) => [file, readFileSync(path.join(SRC, file), "utf8").match(banned)] as const)
      .filter(([, hits]) => hits)
      .map(([file, hits]) => `${file}: ${[...new Set(hits)].join(" ")}`);
    expect(offenders).toEqual([]);
  });
});

describe("amber text", () => {
  it("is not used for the figure suffix on a light card", () => {
    const source = readFileSync(path.join(SRC, "components/site/CredentialsSection.tsx"), "utf8");
    expect(source).not.toMatch(/font-light text-signal"/);
  });
});
