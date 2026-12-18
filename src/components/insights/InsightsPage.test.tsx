import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { briefings } from "@/lib/content";
import { buildInsightArticles } from "@/components/insights/InsightsMasonry";
import { Route as IndexRoute } from "@/routes/insights.index";
import { Route as DetailRoute } from "@/routes/insights.$slug";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  notFound: () => new Error("not-found"),
  Link: ({
    children,
    to,
    params,
    "aria-label": ariaLabel,
  }: {
    children: ReactNode;
    to: string;
    params?: { slug: string };
    "aria-label"?: string;
  }) => (
    <a href={params ? to.replace("$slug", params.slug) : to} aria-label={ariaLabel}>
      {children}
    </a>
  ),
}));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (options: unknown) => options,
  useSuspenseQuery: () => ({ data: [] }),
}));
vi.mock("@/lib/public.functions", () => ({
  listPublishedPosts: async () => [],
  getPublishedPost: async ({ data }: { data: { slug: string } }) =>
    data.slug === "live-cms-article"
      ? {
          id: "post-1",
          slug: "live-cms-article",
          title: "Live CBUAE Exam Findings <script>",
          excerpt: "Real published CMS insight.",
          body: "## Supervisory Takeaways\n\nDetailed compliance guidance.",
          category: "CBUAE & CMA",
          cover_url: "/api/media/local/cover.webp",
          cover_alt: "Abu Dhabi skyline",
          cover_ratio: "4/5",
          author: "Advisory Practice",
          reading_time: 7,
          seo_title: "Live CBUAE Exam Findings | Méntämark",
          seo_description: "Detailed supervisory guidance from CBUAE examinations.",
          published: true,
          published_at: "2026-10-01T00:00:00Z",
          updated_at: "2026-10-02T00:00:00Z",
          created_at: "2026-10-01T00:00:00Z",
        }
      : null,
}));
vi.mock("@/components/site/SilkShaderCanvas", () => ({ SilkShaderCanvas: () => null }));

type TestRoute = {
  options: {
    component: ComponentType;
    loader: (args: { params: { slug: string } }) => Promise<unknown>;
    head: (args: { loaderData?: unknown }) => {
      meta: Record<string, string>[];
      scripts?: { type: string; children: string }[];
    };
  };
};

const InsightsPage = (IndexRoute as unknown as TestRoute).options.component;
const loadDetail = (DetailRoute as unknown as TestRoute).options.loader;
const detailHead = (DetailRoute as unknown as TestRoute).options.head;

describe("/insights editorial masonry", () => {
  it("renders editorial cover images and purges legacy FilterBar and 'Briefing outline' labels", () => {
    const { container } = render(<InsightsPage />);
    expect(container.textContent).not.toMatch(/Briefing outline/i);
    expect(container.textContent).not.toMatch(/\bSCA\b/);
    expect(container.querySelectorAll("img").length).toBe(briefings.length);

    for (const b of briefings) {
      expect(screen.getByRole("link", { name: `Read article: ${b.title}` })).toHaveAttribute(
        "href",
        `/insights/${b.slug}`,
      );
    }
  });

  it("renders no filter bar and lays short lists out in two columns", () => {
    const { container } = render(<InsightsPage />);
    expect(screen.queryByRole("tablist")).toBeNull();
    const list = container.querySelector("ul.grid")!;
    expect(list.className).toContain("md:grid-cols-2");
    expect(list.className).not.toContain("lg:grid-cols-3");
  });

  it("prioritizes published CMS posts with cover_url, cover_ratio, author and reading_minutes", () => {
    const mapped = buildInsightArticles([
      {
        id: "cms-1",
        slug: "uae-goaml-2026",
        title: "goAML Escalation Standards",
        excerpt: "Structured STR escalation governance.",
        category: "AML/CFT",
        cover_url: "/api/media/local/goaml.webp",
        cover_alt: "Governance briefing room",
        cover_ratio: "1/1",
        author: "Biju K. C.",
        reading_minutes: 6,
        published_at: "2026-09-12T00:00:00Z",
      },
    ]);

    expect(mapped).toHaveLength(1);
    expect(mapped[0]?.coverUrl).toBe("/api/media/local/goaml.webp");
    expect(mapped[0]?.coverRatio).toBe("1/1");
    expect(mapped[0]?.readingMinutes).toBe(6);
    expect(mapped[0]?.isStaticFallback).toBe(false);
  });

  it("emits noindex, follow on static fallback outlines and index + safe BlogPosting JSON-LD on published CMS posts", async () => {
    const fallbackData = await loadDetail({ params: { slug: briefings[0]!.slug } });
    const fallbackHead = detailHead({ loaderData: fallbackData });
    expect(fallbackHead.meta).toContainEqual({ name: "robots", content: "noindex, follow" });

    const cmsData = await loadDetail({ params: { slug: "live-cms-article" } });
    const cmsHead = detailHead({ loaderData: cmsData });
    expect(cmsHead.meta.some((m) => m["name"] === "robots")).toBe(false);
    expect(cmsHead.scripts?.[0]?.children).toContain('"BlogPosting"');
    expect(cmsHead.scripts?.[0]?.children).not.toContain("<script>");
    expect(cmsHead.scripts?.[0]?.children).toContain("\\u003cscript\\u003e");
  });

  it("links the bespoke consultation aside to /contact and handles unknown slugs with 404", async () => {
    render(<InsightsPage />);
    expect(
      screen.getByRole("link", { name: /Request a bespoke regulatory briefing/i }),
    ).toHaveAttribute("href", "/contact");

    await expect(loadDetail({ params: { slug: "unknown-slug" } })).rejects.toThrow("not-found");
  });
});
