import { afterEach, describe, expect, it, vi } from "vitest";
import { keepEarlyScroll } from "./router";

describe("keepEarlyScroll", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("leaves visitors where they are if they scrolled before the page finished loading", () => {
    vi.stubGlobal("scrollY", 640);
    expect(keepEarlyScroll()()).toBe(false);
  });

  it("restores as usual when nobody has scrolled yet", () => {
    vi.stubGlobal("scrollY", 0);
    expect(keepEarlyScroll()()).toBe(true);
  });

  it("still starts later pages at the top", () => {
    vi.stubGlobal("scrollY", 640);
    const shouldRestore = keepEarlyScroll();
    shouldRestore();
    expect(shouldRestore()).toBe(true);
  });
});
