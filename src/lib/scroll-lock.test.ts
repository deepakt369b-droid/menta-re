import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/motion", () => ({ setSmoothScrollPaused: vi.fn() }));

import { setSmoothScrollPaused } from "@/lib/motion";
import { lockScroll } from "./scroll-lock";

const root = document.documentElement;

afterEach(() => vi.clearAllMocks());

describe("lockScroll", () => {
  it("locks html and body and pauses smooth scrolling, then restores all three", () => {
    const unlock = lockScroll();
    expect(root.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");
    expect(setSmoothScrollPaused).toHaveBeenLastCalledWith(true);

    unlock();
    expect(root.style.overflow).toBe("");
    expect(document.body.style.overflow).toBe("");
    expect(setSmoothScrollPaused).toHaveBeenLastCalledWith(false);
  });

  it("stays locked until every holder has released, and release is idempotent", () => {
    const first = lockScroll();
    const second = lockScroll();
    first();
    first();
    expect(root.style.overflow).toBe("hidden");
    second();
    expect(root.style.overflow).toBe("");
  });

  it("compensates for the scrollbar width", () => {
    vi.spyOn(root, "clientWidth", "get").mockReturnValue(window.innerWidth - 15);
    const unlock = lockScroll();
    expect(document.body.style.paddingRight).toBe("15px");
    unlock();
    expect(document.body.style.paddingRight).toBe("");
  });
});
