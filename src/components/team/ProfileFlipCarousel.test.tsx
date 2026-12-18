import { type ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCanonicalTeamProfiles, mergeCmsTeamProfiles } from "@/lib/team";
import { ProfileFlipCarousel } from "./ProfileFlipCarousel";

const emblaMocks = vi.hoisted(() => {
  const scrollNext = vi.fn();
  const scrollPrev = vi.fn();
  const scrollTo = vi.fn();
  const snaps = [0, 1, 2];
  const ref = vi.fn();
  const api = {
    canScrollPrev: () => true,
    canScrollNext: () => true,
    scrollNext,
    scrollPrev,
    scrollTo,
    scrollSnapList: () => snaps,
    selectedScrollSnap: () => 0,
    on: vi.fn(),
    off: vi.fn(),
  };
  return { scrollNext, scrollPrev, scrollTo, pair: [ref, api] as const };
});

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, hash }: { children: ReactNode; to: string; hash?: string }) => (
    <a href={hash ? `${to}#${hash}` : to}>{children}</a>
  ),
}));

vi.mock("embla-carousel-react", () => ({
  default: () => emblaMocks.pair,
}));

describe("ProfileFlipCarousel", () => {
  beforeEach(() => {
    emblaMocks.scrollNext.mockReset();
    emblaMocks.scrollPrev.mockReset();
    emblaMocks.scrollTo.mockReset();
  });

  it("flips front -> back on click, reverts back -> front when clicking anywhere on back body, and preserves link navigation", () => {
    const profiles = getCanonicalTeamProfiles();
    render(<ProfileFlipCarousel profiles={profiles} />);

    const frontBtn = screen.getByRole("button", { name: "Flip Biju K. C. profile card" });
    const backBtn = screen.getByRole("button", {
      name: "Return Biju K. C. card to front",
      hidden: true,
    });
    const frontFace = frontBtn.closest("[aria-hidden]")!;
    const backFace = backBtn.closest("[aria-hidden]")!;

    expect(frontBtn).toHaveAttribute("aria-pressed", "false");
    expect(frontFace).toHaveAttribute("aria-hidden", "false");
    expect(frontFace).not.toHaveAttribute("inert");
    expect(backFace).toHaveAttribute("aria-hidden", "true");
    expect(backFace).toHaveAttribute("inert");

    // Click front card -> flips to back
    fireEvent.click(frontBtn);
    expect(backBtn).toHaveAttribute("aria-pressed", "true");
    expect(frontFace).toHaveAttribute("aria-hidden", "true");
    expect(frontFace).toHaveAttribute("inert");
    expect(backFace).toHaveAttribute("aria-hidden", "false");
    expect(backFace).not.toHaveAttribute("inert");

    // Back face: short summary, no scroll container, no /contact CTA
    expect(backFace.className).not.toContain("overflow-y");
    expect(backFace.querySelector(".scrollbar-y")).toBeNull();
    expect(backFace.querySelector('a[href="/contact"]')).toBeNull();
    expect(backFace.textContent).toContain(profiles[0]!.shortSummary!);

    // About link points to /about#team and does NOT flip back to front
    const aboutLink = backFace.querySelector('a[href="/about#team"]') as HTMLAnchorElement;
    expect(aboutLink).not.toBeNull();
    fireEvent.click(aboutLink);
    expect(backFace).toHaveAttribute("aria-hidden", "false");

    // Clicking anywhere on the flipped back card bio/body flips smoothly back to front
    const bioParagraph = backFace.querySelector("p")!;
    fireEvent.click(bioParagraph);
    expect(frontBtn).toHaveAttribute("aria-pressed", "false");
    expect(backFace).toHaveAttribute("aria-hidden", "true");

    // Flip again and use keyboard/Return control to revert
    fireEvent.click(frontBtn);
    expect(backFace).toHaveAttribute("aria-hidden", "false");
    fireEvent.click(backBtn);
    expect(frontBtn).toHaveAttribute("aria-pressed", "false");
    expect(backFace).toHaveAttribute("aria-hidden", "true");
  });

  it("omits generic square chevron buttons and extra corner arrows while supporting keyboard/segment navigation", () => {
    const { container } = render(<ProfileFlipCarousel profiles={getCanonicalTeamProfiles()} />);

    expect(screen.queryByRole("button", { name: "Next team profile" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Previous team profile" })).not.toBeInTheDocument();
    expect(container.textContent).not.toContain("↻");
    expect(container.textContent).not.toContain("↺");

    const region = screen.getByRole("region", { name: "Leadership and advisory team carousel" });
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(emblaMocks.scrollNext).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(emblaMocks.scrollPrev).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Show team group 2" }));
    expect(emblaMocks.scrollTo).toHaveBeenCalledWith(1);
  });

  it("renders a WebP cutout for every canonical member (no initials, no watermark text)", () => {
    const { container } = render(<ProfileFlipCarousel profiles={getCanonicalTeamProfiles()} />);

    const images = Array.from(container.querySelectorAll("img"));
    expect(images).toHaveLength(7);
    for (const img of images) expect(img.getAttribute("src")).toMatch(/^\/images\/team\/.+\.webp$/);

    // Seven flush slices cycling three contrasting tones.
    const fronts = container.querySelectorAll('[data-tone]');
    expect(fronts.length).toBe(14);
    const tones = Array.from(container.querySelectorAll('li > div > div > div > div[data-tone]')).map((n) => n.getAttribute("data-tone"));
    expect(new Set(tones).size).toBe(3);

    // Zero short-name initials anywhere
    for (const initials of ["BK", "JK", "VC", "CZ", "AA", "RA", "AF"]) {
      expect(screen.queryByText(initials)).not.toBeInTheDocument();
    }
    // Zero bordered credential chips
    expect(container.querySelector('li[class*="border"][class*="rounded"]')).toBeNull();
  });

  it("keeps rotating faces free of outer rings and borders (clean 3D anti-aliasing)", () => {
    const { container } = render(<ProfileFlipCarousel profiles={getCanonicalTeamProfiles()} />);
    const faces = Array.from(container.querySelectorAll<HTMLElement>("[data-tone]"));
    expect(faces).toHaveLength(14);
    for (const face of faces) {
      expect(face.className).not.toMatch(/\bring-|\bborder\b/);
      expect(face.style.clipPath).toBe("inset(0 round 18px)");
      expect(face.style.outline).toContain("transparent");
    }
    expect(container.querySelector('[class*="ring-"]')).toBeNull();
  });

  it("shows pointer-specific flip cues via CSS media variants", () => {
    const { container } = render(<ProfileFlipCarousel profiles={getCanonicalTeamProfiles()} />);
    const coarse = container.querySelector('[data-flip-cue="coarse"]')!;
    const fine = container.querySelector('[data-flip-cue="fine"]')!;
    expect(coarse.textContent).toBe("Tap for summary");
    expect(fine.textContent).toBe("Click for summary");
    expect(coarse.className).toContain("pointer-coarse:inline");
    expect(fine.className).toContain("pointer-fine:inline");
  });

  it("prints Jayaram's credentials in full without truncation classes", () => {
    const { container } = render(<ProfileFlipCarousel profiles={getCanonicalTeamProfiles()} />);
    const node = container.querySelector('[aria-label="Jayaram K. R. credentials"]')!;
    expect(node.textContent).toContain("PG Diploma in Data Science (IIIT-B)");
    expect(node.className).not.toMatch(/truncate|line-clamp/);
  });

  it("renders newly added CMS team members merged with canonical profiles", () => {
    const merged = mergeCmsTeamProfiles([
      {
        name: "Biju K. C.",
        slug: "biju-kc",
        role: "Co-founder & Principal Advisor",
        credentials: ["CAMS", "MBA"],
        bio: "Updated CMS bio.",
        focus_areas: ["Enterprise Risk Assessment"],
        tier: "leadership",
        sort_order: 1,
        published: true,
      },
      {
        name: "Tariq Al Suwaidi",
        slug: "tariq-al-suwaidi",
        role: "Sanctions & Screening Specialist",
        credentials: ["CGSS", "CAMS"],
        bio: "Leads sanctions governance and screening tuning across UAE entities.",
        focus_areas: ["TFS & CPF", "Sanctions Tuning"],
        tier: "associate",
        portrait_url: null,
        sort_order: 8,
        published: true,
      },
    ]);

    render(<ProfileFlipCarousel profiles={merged} />);
    expect(screen.getByRole("heading", { level: 4, name: "Tariq Al Suwaidi" })).toBeInTheDocument();
    expect(screen.queryByText("TA")).not.toBeInTheDocument();
  });
});
