import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { PageHero } from "./PageHero";
import { PhotoChapter } from "./PhotoChapter";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

const image = { src: "/a.webp", alt: "A colonnade", width: 1200, height: 800, position: "75% 45%" };

describe("PhotoChapter", () => {
  it("frames one described photograph at its focal point beside the text", () => {
    render(
      <PhotoChapter id="one" labelledBy="one-title" image={image}>
        <h2 id="one-title">One</h2>
      </PhotoChapter>,
    );
    const photo = screen.getByRole("img", { name: "A colonnade" });
    expect(photo).toHaveStyle({ objectPosition: "75% 45%" });
    expect(photo).toHaveAttribute("loading", "lazy");
    expect(photo.parentElement).toHaveClass("chapter-window");
    expect(screen.getByRole("article", { name: "One" })).toHaveAttribute("id", "one");
  });
});

describe("PhotoChapter on phones", () => {
  it("holds the photograph while the text slides over it", () => {
    render(
      <PhotoChapter id="two" labelledBy="two-title" image={image}>
        <h2 id="two-title">Two</h2>
      </PhotoChapter>,
    );
    const frame = screen.getByRole("img", { name: "A colonnade" }).parentElement!;
    expect(frame).toHaveClass("cover-under");
    expect(frame.nextElementSibling).toHaveClass("cover-over", "bg-background");
  });
});

describe("PageHero", () => {
  it("can leave its photograph to wide screens, where a chapter photo follows on phones", () => {
    render(<PageHero crumb="Regulators" title="Many regulators" image={image} isPhotoWideOnly />);
    const photo = screen.getByRole("img", { name: "A colonnade" });
    expect(photo.parentElement).toHaveClass("max-lg:hidden");
    // A hidden photograph should not be downloaded.
    expect(photo).toHaveAttribute("loading", "lazy");
  });

  it("opens with the headline: breadcrumb, h1 and lead, with no label above", () => {
    render(
      <PageHero crumb="Gallery" title="Board briefings, training and workshops">
        Sessions for boards.
      </PageHero>,
    );
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("Board briefings, training and workshops");
    expect(heading.previousElementSibling).toBeNull();
    // The class merge drops a line height that comes before the size.
    expect(heading.className).toContain("leading-[1.04]");
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Gallery");
  });
});
