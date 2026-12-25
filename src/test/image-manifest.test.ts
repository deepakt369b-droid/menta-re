import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../..");

const sources = (readdirSync(path.join(ROOT, "src"), { recursive: true }) as string[]).filter(
  (file) => /\.tsx?$/.test(file) && !/\.test\./.test(file),
);
const referenced = new Set(
  sources.flatMap(
    (file) =>
      readFileSync(path.join(ROOT, "src", file), "utf8").match(
        /\/images\/[\w./-]+\.(?:webp|jpg|png)/g,
      ) ?? [],
  ),
);

describe("image manifest", () => {
  it("has every referenced image on disk", () => {
    expect([...referenced].filter((url) => !existsSync(path.join(ROOT, "public", url)))).toEqual(
      [],
    );
  });

  it("credits every stock photograph and keeps it at most 200 KB", () => {
    const credits = readFileSync(path.join(ROOT, "public/images/CREDITS.md"), "utf8");
    const photos = [...referenced].filter((url) => /\/images\/(home|stock)\//.test(url));
    expect(photos).toHaveLength(21);
    for (const url of photos) {
      const file = url.replace("/images/", "");
      expect(statSync(path.join(ROOT, "public", url)).size, url).toBeLessThanOrEqual(200 * 1024);
      expect(credits, url).toMatch(new RegExp(`\\| ${file.replace(".", "\\.")} .*https://`));
    }
  });

  it("links a tab icon and a phone icon cut from the client's logo", () => {
    const head = readFileSync(path.join(ROOT, "src/routes/__root.tsx"), "utf8");
    for (const icon of ["favicon.ico", "favicon.svg", "apple-touch-icon.png"]) {
      // Versioned, or browsers keep showing the icon they cached from this address.
      expect(head).toContain(`"/${icon}?v=2"`);
      expect(existsSync(path.join(ROOT, "public", icon))).toBe(true);
    }
  });

  it("references nothing in the placeholders folder", () => {
    expect([...referenced].filter((url) => url.includes("/placeholders/"))).toEqual([]);
  });
});
