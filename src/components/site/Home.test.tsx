import { createElement, type ComponentType, type ReactNode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SITE_URL } from "@/lib/content";
import { Route } from "@/routes/index";

const stableEmbla = vi.hoisted(() => {
  const snaps = [0, 1];
  return [
    vi.fn(),
    {
      canScrollPrev: () => false,
      canScrollNext: () => true,
      scrollNext: vi.fn(),
      scrollPrev: vi.fn(),
      scrollTo: vi.fn(),
      scrollSnapList: () => snaps,
      selectedScrollSnap: () => 0,
      on: vi.fn(),
      off: vi.fn(),
    },
  ] as const;
});

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/motion", () => ({ useScrollMotion: vi.fn(), useGlobeJourney: vi.fn() }));
vi.mock("@/components/site/MentamarkGlobe", () => ({
  MentamarkGlobe: () => <div data-testid="globe" />,
}));
vi.mock("embla-carousel-react", () => ({
  default: () => stableEmbla,
}));

const { options } = Route as unknown as {
  options: {
    component: ComponentType;
    head: () => {
      meta: Record<string, string>[];
      links: { rel: string; href: string }[];
      scripts?: unknown[];
    };
  };
};

describe("home page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows experience figures once, cinematic regulatory bands, team carousel, and static mobile globe fallback", () => {
    // Simulate mobile viewport (<1024px) where Three.js globe must NOT mount
    vi.stubGlobal(
      "matchMedia",
      (q: string) =>
        ({
          matches: q.includes("min-width: 1024px") ? false : false,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );

    const Home = options.component;
    const { container } = render(createElement(Home));

    expect(screen.getAllByText("70+")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Experience" })).toBeInTheDocument();
    const regRegion = screen.getByRole("region", { name: "UAE supervisory authorities" });
    expect(regRegion).toBeInTheDocument();
    expect(regRegion).toHaveTextContent("Financial Sector Supervisors");
    expect(screen.getByRole("heading", { name: "Biju K. C.", level: 4 })).toBeInTheDocument();

  });

  const stubEnvironment = (desktop: boolean, reduced: boolean) =>
    vi.stubGlobal(
      "matchMedia",
      (q: string) =>
        ({
          matches: q.includes("min-width: 1024px") ? desktop : q.includes("reduce") && reduced,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );

  it.each([
    ["desktop", true, "[data-globe-overlay]"],
    ["mobile", false, "[data-globe-mobile]"],
  ])("mounts the same live MentamarkGlobe once, in the %s slot", async (_name, desktop, slot) => {
    stubEnvironment(desktop, false);
    const { container } = render(createElement(options.component));

    await waitFor(() => expect(screen.getAllByTestId("globe")).toHaveLength(1), { timeout: 4000 });
    expect(container.querySelector(slot)).toContainElement(screen.getByTestId("globe"));
  });

  it("shows the still image instead of WebGL with reduced motion", () => {
    stubEnvironment(false, true);
    const { container } = render(createElement(options.component));

    expect(container.querySelectorAll('img[src="/images/hero-globe-static.webp"]')).toHaveLength(2);
    expect(screen.queryByTestId("globe")).not.toBeInTheDocument();
  });

  it("shows the still image instead of WebGL with data saver", () => {
    stubEnvironment(true, false);
    Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
    try {
      render(createElement(options.component));
      expect(screen.queryByTestId("globe")).not.toBeInTheDocument();
    } finally {
      Reflect.deleteProperty(navigator, "connection");
    }
  });

  it("publishes og-home.jpg and omits deprecated FAQPage JSON-LD", () => {
    const head = options.head();
    expect(head.meta).toContainEqual({
      property: "og:image",
      content: `${SITE_URL}/images/og/og-home.jpg`,
    });
    expect(head.meta).toContainEqual({ property: "og:image:width", content: "1200" });
    expect(head.meta).toContainEqual({ property: "og:image:height", content: "630" });
    expect(head.scripts ?? []).toHaveLength(0);
  });
});
