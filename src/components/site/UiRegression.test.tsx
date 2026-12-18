import { act, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { company } from "@/lib/content";
import { CountUpStat, MaskedLineReveal, StaggerReveal } from "./MotionPrimitives";
import { SilkShaderCanvas } from "./SilkShaderCanvas";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppButton } from "./WhatsAppButton";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, className }: { children: ReactNode; to: string; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe("SilkShaderCanvas resize-without-blackout", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("skips redundant resizes and redraws synchronously when dimensions change", () => {
    const drawArrays = vi.fn();
    const viewport = vi.fn();
    const loseContext = vi.fn();
    const glMock = {
      VERTEX_SHADER: 1,
      FRAGMENT_SHADER: 2,
      COMPILE_STATUS: 3,
      LINK_STATUS: 4,
      ARRAY_BUFFER: 5,
      STATIC_DRAW: 6,
      FLOAT: 7,
      TRIANGLE_STRIP: 8,
      createShader: () => ({}),
      shaderSource: vi.fn(),
      compileShader: vi.fn(),
      getShaderParameter: () => true,
      deleteShader: vi.fn(),
      createProgram: () => ({}),
      attachShader: vi.fn(),
      linkProgram: vi.fn(),
      getProgramParameter: () => true,
      deleteProgram: vi.fn(),
      createBuffer: () => ({}),
      bindBuffer: vi.fn(),
      bufferData: vi.fn(),
      deleteBuffer: vi.fn(),
      getAttribLocation: () => 0,
      enableVertexAttribArray: vi.fn(),
      vertexAttribPointer: vi.fn(),
      getUniformLocation: () => ({}),
      useProgram: vi.fn(),
      uniform2f: vi.fn(),
      uniform1f: vi.fn(),
      viewport,
      drawArrays,
      getExtension: () => ({ loseContext }),
    };

    let roCallback: (() => void) | null = null;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: () => void) {
          roCallback = cb;
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    let width = 800;
    let height = 400;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(glMock as never);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({
      width,
      height,
      top: 0,
      left: 0,
      bottom: height,
      right: width,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }));

    const { unmount } = render(<SilkShaderCanvas variant="dark" />);
    const initialDraws = drawArrays.mock.calls.length;
    expect(initialDraws).toBeGreaterThanOrEqual(1);

    // Triggering ResizeObserver with unchanged dimensions must not redraw/clear canvas
    act(() => {
      roCallback?.();
    });
    expect(drawArrays).toHaveBeenCalledTimes(initialDraws);

    // Changing dimensions must trigger an immediate synchronous redraw in the same call
    width = 960;
    height = 520;
    act(() => {
      roCallback?.();
    });
    expect(drawArrays).toHaveBeenCalledTimes(initialDraws + 1);
    unmount();
  });
});

describe("MotionPrimitives failsafe and CountUpStat", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("reveals hidden below-the-fold content after 900ms even if IntersectionObserver never fires", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    // Simulate element positioned below the fold
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 200,
      height: 100,
      top: 2400,
      bottom: 2500,
      left: 0,
      right: 200,
      x: 0,
      y: 2400,
      toJSON: () => ({}),
    });

    const { container } = render(
      <>
        <MaskedLineReveal>About Mentamark</MaskedLineReveal>
        <StaggerReveal>Below fold</StaggerReveal>
        <CountUpStat target={70} suffix="+" />
      </>,
    );

    // MaskedLineReveal is always visible above the fold and never hidden
    expect(screen.getByText("About Mentamark")).not.toHaveStyle({ transform: "translateY(105%)" });

    const staggerDiv = screen.getByText("Below fold");
    expect(staggerDiv).toHaveStyle({ opacity: "0" });

    act(() => {
      vi.advanceTimersByTime(950);
    });

    expect(staggerDiv).toHaveStyle({ opacity: "1" });
    expect(container.textContent).toContain("70+");
  });

  it("renders final CountUpStat target immediately under reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const { container } = render(<CountUpStat target={70} suffix="+" />);
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe("70+");
  });

  it("animates CountUpStat safely above the fold without a TDZ ReferenceError", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 120,
      height: 48,
      top: 120,
      bottom: 168,
      left: 0,
      right: 120,
      x: 0,
      y: 120,
      toJSON: () => ({}),
    });

    const { container } = render(<CountUpStat target={70} suffix="+" />);
    expect(container.textContent).toContain("70+");
  });
});

describe("Touch targets, clean footer & WhatsApp FAB safety", () => {
  it("removes the long firm disclaimer from SiteFooter, links /privacy and /terms, and enforces min-h-[44px]", () => {
    const { container } = render(
      <>
        <SiteFooter settings={null} />
        <WhatsAppButton />
      </>,
    );

    const footer = container.querySelector("footer")!;
    expect(footer.textContent).not.toContain(company.disclaimer);

    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    expect(screen.getByRole("link", { name: "Terms & Conditions" })).toHaveAttribute(
      "href",
      "/terms",
    );

    const footerLinks = Array.from(footer.querySelectorAll("a"));
    expect(footerLinks.length).toBeGreaterThan(8);
    for (const link of footerLinks) {
      expect(link.className).toMatch(/min-h-\[44px\]|size-11|btn/);
    }

    const wa = container.querySelector("[data-whatsapp-fab]");
    expect(wa).not.toBeNull();
    expect(wa?.className).toContain("z-30");
    expect(wa?.className).toContain("size-12");
  });
});

describe("WhatsApp FAB placement", () => {
  it.each([
    ["hides over protected content", { left: 0, top: 0, right: 500, bottom: 500 }, "hidden"],
    ["stays visible clear of it", { left: 600, top: 600, right: 700, bottom: 700 }, ""],
  ])("%s", async (_name, box, expected) => {
    const guard = document.createElement("div");
    guard.setAttribute("data-fab-avoid", "");
    guard.getBoundingClientRect = () => ({ ...box, width: 100, height: 100 }) as DOMRect;
    document.body.appendChild(guard);
    const rect = vi
      .spyOn(HTMLAnchorElement.prototype, "getBoundingClientRect")
      .mockReturnValue({ left: 300, top: 300, right: 344, bottom: 344 } as DOMRect);
    try {
      const { container } = render(<WhatsAppButton />);
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(container.querySelector<HTMLElement>("[data-whatsapp-fab]")!.style.visibility).toBe(
        expected,
      );
    } finally {
      rect.mockRestore();
      guard.remove();
    }
  });
});
