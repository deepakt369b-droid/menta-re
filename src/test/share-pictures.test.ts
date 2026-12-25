import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { company } from "@/lib/content";

const ROOT = path.resolve(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

/** Each share picture and the file holding the heading it must repeat. */
const PAGES: Record<string, string> = {
  home: "src/lib/content.ts",
  about: "src/routes/about.tsx",
  services: "src/routes/services.index.tsx",
  regulators: "src/routes/uae-regulators.tsx",
  insights: "src/routes/insights.index.tsx",
  gallery: "src/routes/gallery.tsx",
  contact: "src/routes/contact.tsx",
};

/** Width and height from a JPEG's start-of-frame marker. */
function jpegSize(file: Buffer) {
  let at = 2;
  while (at < file.length) {
    const marker = file[at + 1]!;
    if (marker >= 0xc0 && marker <= 0xc2) {
      return [file.readUInt16BE(at + 7), file.readUInt16BE(at + 5)];
    }
    at += 2 + file.readUInt16BE(at + 2);
  }
  return [0, 0];
}

describe("share pictures", () => {
  const cards = () => JSON.parse(read("scripts/og/cards.json")) as Record<string, string[]>;

  it("repeat each page's own heading", () => {
    expect(Object.keys(cards()).sort()).toEqual(Object.keys(PAGES).sort());
    for (const [name, [headline]] of Object.entries(cards())) {
      expect(read(PAGES[name]!).replace(/\s+/g, " "), name).toContain(headline);
    }
    expect(cards()["home"]![0]).toBe(company.heroHeadline);
  });

  it("use the current wording", () => {
    expect(read("scripts/og/cards.json")).not.toMatch(/—|Multiple regulators|Protected\./);
  });

  it("are 1200 by 630 and at most 200 KB", () => {
    for (const name of Object.keys(PAGES)) {
      const file = path.join(ROOT, `public/images/og/og-${name}.jpg`);
      expect(jpegSize(readFileSync(file)), name).toEqual([1200, 630]);
      expect(statSync(file).size, name).toBeLessThanOrEqual(200 * 1024);
    }
  });
});
