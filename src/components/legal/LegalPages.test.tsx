import { render, screen } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { company, SITE_URL } from "@/lib/content";
import { Route as PrivacyRoute } from "@/routes/privacy";
import { Route as TermsRoute } from "@/routes/terms";
import { Route as SitemapRoute } from "@/routes/sitemap[.]xml";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/components/site/SilkShaderCanvas", () => ({ SilkShaderCanvas: () => null }));
vi.mock("@/lib/db", () => ({
  posts: { slug: "slug", updatedAt: "updatedAt", published: "published" },
  getDb: async () => ({
    select: () => ({
      from: () => ({
        where: async () => [],
      }),
    }),
  }),
}));

type RouteHeadResult = {
  meta: Record<string, string>[];
  links: { rel: string; href: string }[];
  scripts?: { type: string; children: string }[];
};

const privacyOpts = (
  PrivacyRoute as unknown as {
    options: { component: ComponentType; head: () => RouteHeadResult };
  }
).options;
const termsOpts = (
  TermsRoute as unknown as {
    options: { component: ComponentType; head: () => RouteHeadResult };
  }
).options;

describe("Legal pages (/privacy & /terms) and sitemap.xml", () => {
  it("renders UAE PDPL-aligned /privacy with clean technical details and canonical SEO", () => {
    const PrivacyPage = privacyOpts.component;
    const { container } = render(<PrivacyPage />);

    expect(container.textContent).toContain("Federal Decree-Law No. 45 of 2021");
    expect(container.textContent).toContain(company.email);
    expect(container.textContent).not.toMatch(/supabase|lovable|imexglobels|www\.mentamark\.com/i);

    const head = privacyOpts.head();
    expect(head.links).toContainEqual({ rel: "canonical", href: `${SITE_URL}/privacy` });
    const title = head.meta.find((m) => "title" in m)!["title"]!;
    const desc = head.meta.find((m) => m["name"] === "description")!["content"]!;
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(desc.length).toBeGreaterThanOrEqual(130);
    expect(desc.length).toBeLessThanOrEqual(160);
  });

  it("renders /terms with relocated firm disclaimer verbatim, UAE law, and canonical SEO", () => {
    const TermsPage = termsOpts.component;
    const { container } = render(<TermsPage />);

    expect(screen.getByText(company.disclaimer)).toBeInTheDocument();
    expect(screen.getByText(company.outsourcingDisclaimer)).toBeInTheDocument();
    expect(container.textContent).toContain(company.name);
    expect(container.textContent).toContain("United Arab Emirates");

    const head = termsOpts.head();
    expect(head.links).toContainEqual({ rel: "canonical", href: `${SITE_URL}/terms` });
    const title = head.meta.find((m) => "title" in m)!["title"]!;
    const desc = head.meta.find((m) => m["name"] === "description")!["content"]!;
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(desc.length).toBeGreaterThanOrEqual(130);
    expect(desc.length).toBeLessThanOrEqual(160);
  });

  it("includes both /privacy and /terms in /sitemap.xml", async () => {
    const serverConfig = (
      SitemapRoute.options as {
        server?: { handlers?: { GET?: () => Promise<Response> } };
      }
    ).server;
    const res = await serverConfig!.handlers!.GET!();
    expect(res.status).toBe(200);
    const xml = await res.text();
    expect(xml).toContain(`<loc>${SITE_URL}/privacy</loc>`);
    expect(xml).toContain(`<loc>${SITE_URL}/terms</loc>`);
  });
});
