import { act, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { engagement, regulatoryMatrix, services } from "@/lib/content";
import { getCanonicalTeamProfiles } from "@/lib/team";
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
  it("names every authority with its scope", () => {
    render(<RegulatorRollCall stillGlobe={false} />);
    const region = screen.getByRole("region", { name: "UAE supervisory authorities" });
    for (const row of regulatoryMatrix.flatMap((sector) => sector.rows)) {
      expect(within(region).getAllByText(row.authority).length).toBeGreaterThan(0);
      expect(within(region).getByText(row.scope)).toBeInTheDocument();
    }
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
  it("marks stock portraits as placeholders, and real ones not", () => {
    stubScene(false);
    render(<TeamScene profiles={profiles} />);
    const card = (name: string) => screen.getByRole("heading", { name }).closest("li")!;
    expect(card("Chaudhry Zayed")).toHaveTextContent("Placeholder photo");
    expect(card("Biju K. C.")).not.toHaveTextContent("Placeholder photo");
  });

  it("adds people published in the CMS", async () => {
    stubScene(true);
    const extra = { ...profiles[0]!, slug: "new", name: "New Person", portrait: null };
    const { rerender } = render(<TeamScene profiles={profiles} />);
    await act(async () => rerender(<TeamScene profiles={[...profiles, extra]} />));
    expect(screen.getByRole("button", { name: "New Person" })).toBeInTheDocument();
  });
});
