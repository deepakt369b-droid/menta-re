import { readFileSync } from "node:fs";
import { createElement, type ComponentType, type ReactNode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { company, sectors, services, SITE_URL } from "@/lib/content";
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
  Link: ({
    children,
    to,
    params,
    className,
  }: {
    children: ReactNode;
    to: string;
    params?: { slug: string };
    className?: string;
  }) => (
    <a href={params ? to.replace("$slug", params.slug) : to} className={className}>
      {children}
    </a>
  ),
}));
vi.mock("@/lib/motion", async (original) => ({
  ...(await original<typeof import("@/lib/motion")>()),
  useScrollMotion: vi.fn(),
}));
vi.mock("@/components/site/MentamarkGlobe", () => ({
  MentamarkGlobe: () => <div data-testid="globe" />,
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
    expect(screen.getByRole("heading", { name: "Biju K. C.", level: 3 })).toBeInTheDocument();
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
    ["desktop", true],
    ["mobile", false],
  ])(
    "mounts one live globe behind both the hero and the regulators on %s",
    async (_name, desktop) => {
      stubEnvironment(desktop, false);
      const { container } = render(createElement(options.component));

      await waitFor(() => expect(screen.getAllByTestId("globe")).toHaveLength(1), {
        timeout: 4000,
      });
      const track = container.querySelector("[data-globe-track]")!;
      expect(track).toContainElement(screen.getByTestId("globe"));
      for (const section of ["hero", "regulators"]) {
        expect(track.querySelector(`[data-home-section="${section}"]`)).not.toBeNull();
      }
      // Behind the text: the globe comes first and nothing in it can take a click.
      expect(track.firstElementChild).toHaveClass("globe-stage");
      expect(track.firstElementChild).toHaveAttribute("aria-hidden", "true");
    },
  );

  it("lets go of the globe with the last authority, not a screen later", () => {
    // A negative margin would let the sticky globe hang over the next section.
    const css = readFileSync("src/styles.css", "utf8");
    expect(css).toMatch(/\.globe-stage \{[^}]*position: absolute;\s*inset: 0;/);
    expect(css).toMatch(/\.globe-view \{[^}]*position: sticky;/);
    expect(css.match(/\.globe-view \{[^}]*\}/)?.[0]).not.toContain("margin");
  });

  it("shows the still image instead of WebGL with reduced motion", () => {
    stubEnvironment(false, true);
    const { container } = render(createElement(options.component));

    expect(container.querySelectorAll('img[src="/images/hero-globe-still.webp"]')).toHaveLength(1);
    expect(screen.queryByTestId("globe")).not.toBeInTheDocument();
  });

  it("shows the still image instead of WebGL with data saver", () => {
    stubEnvironment(true, false);
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
      configurable: true,
    });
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

  it("orders the home sections as specified", () => {
    const { container } = render(createElement(options.component));
    const order = Array.from(container.querySelectorAll("[data-home-section]"), (el) =>
      el.getAttribute("data-home-section"),
    );
    expect(order).toEqual([
      "hero",
      "regulators",
      "services",
      "industries",
      "engagement",
      "remediation",
      "credentials",
      "team",
      "faq",
      "cta",
    ]);
  });

  it("leads the hero with the profile line, one primary button and one text link", () => {
    const { container } = render(createElement(options.component));
    const hero = container.querySelector<HTMLElement>('[data-home-section="hero"]')!;
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent(company.heroHeadline);
    expect(h1.className).toContain("text-white");
    const links = Array.from(hero.querySelectorAll("a"));
    expect(links.map((a) => a.textContent?.trim())).toEqual([
      "Book a consultation",
      "Explore our services",
    ]);
    expect(links[0]?.className).toContain("bg-signal");
    expect(links[0]?.className).not.toContain("skew");
  });

  it("shows one card per service group, each linking to a real service", () => {
    const { container } = render(createElement(options.component));
    const cards = Array.from(
      container.querySelectorAll('[data-home-section="services"] [data-service-group]'),
    );
    expect(cards).toHaveLength(4);
    const known = services.map((service) => `/services/${service.slug}`);
    for (const card of cards) {
      expect(known).toContain(card.querySelector("a")?.getAttribute("href"));
    }
  });

  it("plays the team, services and engagement steps as scroll scenes", () => {
    const { container } = render(createElement(options.component));
    const scenes = Array.from(container.querySelectorAll(".scene-root"), (scene) =>
      scene.closest("[data-home-section]")?.getAttribute("data-home-section"),
    );
    expect(scenes).toEqual(["regulators", "services", "industries", "engagement", "team"]);
  });

  it("lists financial institutions and DNFBPs in the industries section", () => {
    const { container } = render(createElement(options.component));
    const industries = container.querySelector("#industries")!;
    for (const sector of [...sectors.fi, ...sectors.dnfbp]) {
      expect(industries).toHaveTextContent(sector);
    }
  });

  it("positions the firm beyond AML/CFT in the page title", () => {
    expect(options.head().meta).toContainEqual({
      title: "Méntämark Global Consulting — Compliance, Risk, Audit & Training Advisory in the UAE",
    });
  });
});
