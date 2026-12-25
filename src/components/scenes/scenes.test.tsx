import { fireEvent, act, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { engagement, regulatoryMatrix, services } from "@/lib/content";
import { getCanonicalTeamProfiles, mergeCmsTeamProfiles } from "@/lib/team";
import { EngagementScene } from "./EngagementScene";
import { IndustriesScene } from "./IndustriesScene";
import { RegulatorRollCall } from "./RegulatorRollCall";
import { ServicesScene } from "./ServicesScene";
import { TeamScene } from "./TeamScene";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    params,
  }: {
    children: ReactNode;
    to: string;
    params?: { slug: string };
  }) => <a href={params ? to.replace("$slug", params.slug) : to}>{children}</a>,
}));

const stubScene = (matches: boolean) =>
  vi.stubGlobal("matchMedia", () => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

afterEach(() => vi.unstubAllGlobals());

const profiles = getCanonicalTeamProfiles();

describe("scenes without pinning", () => {
  it("keeps every step readable and reachable", () => {
    stubScene(false);
    const { container } = render(
      <>
        <ServicesScene />
        <EngagementScene />
        <TeamScene profiles={profiles} />
      </>,
    );
    expect(container.querySelectorAll("[inert]")).toHaveLength(0);
    for (const profile of profiles) {
      expect(screen.getByRole("heading", { name: profile.name })).toBeInTheDocument();
    }
    for (const step of ["Understand", "Assess", "Design", "Implement", "Assure"]) {
      expect(screen.getByRole("heading", { name: step })).toBeInTheDocument();
    }
  });
});

describe("pinned scenes", () => {
  it("hides all but the current step from keyboards and screen readers", () => {
    stubScene(true);
    const { container } = render(<TeamScene profiles={profiles} />);
    expect(container.querySelectorAll("li[inert]")).toHaveLength(profiles.length - 1);
  });
});

describe("phone scenes", () => {
  it("give every scene a phone layout, not only the wide one", () => {
    stubScene(true);
    const { container } = render(
      <>
        <ServicesScene />
        <IndustriesScene />
        <EngagementScene />
        <TeamScene profiles={profiles} />
      </>,
    );
    for (const stage of container.querySelectorAll(".scene-stage")) {
      expect(stage.innerHTML).toContain("phone:absolute");
    }
  });

  it("keep the names of the jump points when only bars fit", () => {
    stubScene(true);
    render(<ServicesScene />);
    expect(screen.getByRole("button", { name: "Risk advisory" })).toBeInTheDocument();
  });

  it("shorten each step to its summary, and keep what the client receives", () => {
    stubScene(true);
    render(<EngagementScene />);
    expect(screen.getByText(engagement[1]!.text!)).toHaveClass("phone:block");
    expect(screen.getByText(engagement[1]!.detail)).toHaveClass("phone:hidden");
    expect(screen.getByText(engagement[1]!.deliverables[0] ?? "")).toBeInTheDocument();
  });
});

describe("ServicesScene", () => {
  it("links to all eight services", () => {
    stubScene(false);
    render(<ServicesScene />);
    for (const service of services) {
      expect(screen.getByRole("link", { name: service.title })).toHaveAttribute(
        "href",
        `/services/${service.slug}`,
      );
    }
  });
});

describe("RegulatorRollCall", () => {
  const rows = regulatoryMatrix.flatMap((sector) => sector.rows);

  it("lists every authority with its scope when nothing is pinned", () => {
    stubScene(false);
    const { container } = render(<RegulatorRollCall />);
    const region = screen.getByRole("region", { name: "UAE supervisory authorities" });
    for (const row of rows) {
      expect(within(region).getAllByText(row.authority).length).toBeGreaterThan(0);
      expect(within(region).getByText(row.scope)).toBeInTheDocument();
    }
    for (const sector of regulatoryMatrix) {
      expect(screen.getByRole("heading", { name: sector.category })).toBeInTheDocument();
    }
    expect(container.querySelectorAll("[inert]")).toHaveLength(0);
    expect(screen.queryByRole("navigation", { name: "Authorities" })).toBeNull();
  });

  it("shows one authority at a time, with every name one press away", () => {
    stubScene(true);
    const { container } = render(<RegulatorRollCall />);
    expect(container.querySelectorAll("li[inert]")).toHaveLength(rows.length - 1);

    const list = screen.getByRole("navigation", { name: "Authorities" });
    expect(within(list).getAllByRole("button")).toHaveLength(rows.length);
    expect(within(list).getAllByRole("button", { current: "step" })).toHaveLength(1);

    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    fireEvent.click(within(list).getByRole("button", { name: "EOCN" }));
    expect(scrollTo).toHaveBeenCalledOnce();
  });

  it("offers phones the names either side of the current one", () => {
    stubScene(true);
    render(<RegulatorRollCall />);
    const near = screen.getByRole("navigation", { name: "Nearby authorities" });
    expect(
      within(near)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual([rows[0]!.authority, rows[1]!.authority]);
  });

  it("names the current sector on phones, since DFSA / FSRA appears in two", () => {
    stubScene(true);
    render(<RegulatorRollCall />);
    expect(screen.getByRole("navigation", { name: "Nearby authorities" })).toHaveTextContent(
      regulatoryMatrix[0]!.category,
    );
  });

  it("keeps the link to the regulator guide", () => {
    stubScene(true);
    render(<RegulatorRollCall />);
    expect(screen.getByRole("link", { name: "Read the UAE regulator guide" })).toHaveAttribute(
      "href",
      "/uae-regulators",
    );
  });
});

describe("EngagementScene", () => {
  it("labels the register as an example, so nobody reads it as client data", () => {
    stubScene(false);
    render(<EngagementScene />);
    expect(screen.getAllByText("Example").length).toBeGreaterThan(0);
  });
});

describe("TeamScene", () => {
  it("shows client photos only, and a blank panel for everyone else", () => {
    stubScene(false);
    render(<TeamScene profiles={profiles} />);
    const card = (name: string) => screen.getByRole("heading", { name }).closest("li")!;
    for (const name of ["Biju K. C.", "Jayaram K. R.", "Viju C. A."]) {
      expect(card(name).querySelector("img")).toHaveAttribute("alt", name);
    }
    for (const name of ["Chaudhry Zayed", "Aslesha A.", "Reeja Abraham", "Anju Francis"]) {
      const blank = card(name).querySelector("[data-portrait-blank]")!;
      expect(blank).toBeEmptyDOMElement();
      expect(card(name).querySelector("img, svg")).toBeNull();
      expect(card(name)).not.toHaveTextContent("Placeholder photo");
    }
  });

  it("replaces the blank panel once a photo is uploaded in the CMS", () => {
    stubScene(false);
    const merged = mergeCmsTeamProfiles([{ name: "Anju Francis", portrait_url: "/u/anju.webp" }]);
    render(<TeamScene profiles={merged} />);
    const card = screen.getByRole("heading", { name: "Anju Francis" }).closest("li")!;
    expect(card.querySelector("img")).toHaveAttribute("src", "/u/anju.webp");
  });

  it("adds people published in the CMS", async () => {
    stubScene(true);
    const extra = { ...profiles[0]!, slug: "new", name: "New Person", portrait: null };
    const { rerender } = render(<TeamScene profiles={profiles} />);
    await act(async () => rerender(<TeamScene profiles={[...profiles, extra]} />));
    expect(screen.getByRole("button", { name: "New Person" })).toBeInTheDocument();
  });
});
