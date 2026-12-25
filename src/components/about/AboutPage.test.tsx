import { render, screen, within } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { associates, company, differentiators, leadership, SITE_URL } from "@/lib/content";
import { Route } from "@/routes/about";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (options: unknown) => options,
  useSuspenseQuery: () => ({ data: [] }),
}));
vi.mock("@/lib/public.functions", () => ({ listTeam: async () => [] }));

const { options } = Route as unknown as {
  options: {
    component: ComponentType;
    head: () => {
      meta: Record<string, string>[];
      links: { rel: string; href: string }[];
    };
  };
};
const AboutPage = options.component;

describe("/about", () => {
  it("shows the credential strip once", () => {
    render(<AboutPage />);
    for (const point of company.proofPoints) {
      expect(screen.getAllByText(point.label)).toHaveLength(1);
    }
    expect(screen.getAllByText("70+").length).toBeGreaterThan(0);
  });

  it("shows vision, mission and the five values without numbering", () => {
    render(<AboutPage />);
    expect(screen.getByText(company.vision)).toBeInTheDocument();
    expect(screen.getByText(company.mission)).toBeInTheDocument();
    const values = within(screen.getByRole("list", { name: "Core values" })).getAllByRole(
      "listitem",
    );
    expect(values.map((v) => v.textContent)).toEqual([
      "Integrity",
      "Independence",
      "Expertise",
      "Practicality",
      "Confidentiality",
    ]);
  });

  it("shows all six differentiators", () => {
    render(<AboutPage />);
    expect(differentiators).toHaveLength(6);
    for (const item of differentiators) {
      expect(screen.getByRole("heading", { name: item.title })).toBeInTheDocument();
    }
    expect(
      screen.getByRole("heading", { name: "Independence, Confidentiality & Conflict Management" }),
    ).toBeInTheDocument();
  });

  it("renders the restored Two-Tier Executive Directory directly readable without flip cards", () => {
    const { container } = render(<AboutPage />);

    const leadersList = screen.getByRole("list", { name: "Senior leadership" });
    const associatesList = screen.getByRole("list", { name: "Advisory associates" });

    expect(
      within(leadersList)
        .getAllByRole("heading", { level: 4 })
        .map((h) => h.textContent),
    ).toEqual(["Biju K. C.", "Jayaram K. R.", "Viju C. A.", "Chaudhry Zayed"]);

    expect(
      within(associatesList)
        .getAllByRole("heading", { level: 4 })
        .map((h) => h.textContent),
    ).toEqual(associates.map((a) => a.name));

    // No client photo yet: a blank panel, never a stand-in picture.
    for (const name of ["Chaudhry Zayed", "Aslesha A.", "Reeja Abraham", "Anju Francis"]) {
      const card = screen.getByRole("heading", { level: 4, name }).closest("article")!;
      expect(card.querySelector("[data-portrait-blank]")).toBeEmptyDOMElement();
      expect(card.querySelector("img")).toBeNull();
      expect(card).not.toHaveTextContent("Placeholder photo");
    }
    expect(screen.getByAltText("Biju K. C.")).toBeInTheDocument();
    expect(screen.queryByText("Full profile")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Flip .* profile card/i })).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\b0[1-4]\b/);
  });

  it.each(leadership.map((p) => [p.name, p] as const))(
    "keeps every word of %s's bio visible",
    (name, p) => {
      render(<AboutPage />);
      const card = screen.getByRole("heading", { level: 4, name }).closest("article")!;
      for (const sentence of p.bio.split(/(?<=[a-z]\.)\s+(?=[A-Z])/)) {
        expect(card).toHaveTextContent(sentence);
      }
    },
  );

  it("omits the redundant dark pre-footer wall", () => {
    render(<AboutPage />);
    expect(
      screen.queryByRole("heading", { name: "When scrutiny comes, be ready." }),
    ).not.toBeInTheDocument();
  });

  it("publishes a canonical, a short title and a bounded description", () => {
    const head = options.head();
    expect(head.links).toContainEqual({ rel: "canonical", href: `${SITE_URL}/about` });
    const title = head.meta.find((m) => "title" in m)!["title"]!;
    const description = head.meta.find((m) => m["name"] === "description")!["content"]!;
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeGreaterThanOrEqual(135);
    expect(description.length).toBeLessThanOrEqual(155);
  });
});
