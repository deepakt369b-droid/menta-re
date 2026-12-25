import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./Logo";

const paths = (tone: "original" | "white") => {
  const { container, unmount } = render(<Logo tone={tone} />);
  const svg = container.querySelector("svg")!;
  const out = {
    viewBox: svg.getAttribute("viewBox")!,
    shapes: [...svg.querySelectorAll("path")].map((p) => ({
      d: p.getAttribute("d"),
      transform: p.getAttribute("transform"),
      fill: p.getAttribute("fill"),
    })),
  };
  unmount();
  return out;
};

describe("Logo", () => {
  it("draws the client's 34 shapes in their three colours and proportions", () => {
    const { shapes, viewBox } = paths("original");
    expect(shapes).toHaveLength(34);
    expect(new Set(shapes.map((s) => s.fill))).toEqual(new Set(["#2e368e", "#faaf3b", "#4d4e4e"]));
    const [, , width, height] = viewBox.split(" ").map(Number);
    expect(width! / height!).toBeCloseTo(1090 / 229.4, 1);
  });

  it("changes only the colours in the white tone", () => {
    const original = paths("original");
    const white = paths("white");
    expect(white.viewBox).toBe(original.viewBox);
    expect(white.shapes.map(({ d, transform }) => ({ d, transform }))).toEqual(
      original.shapes.map(({ d, transform }) => ({ d, transform })),
    );
    expect(new Set(white.shapes.map((s) => s.fill))).toEqual(new Set(["currentColor"]));
  });

  it("names itself for screen readers only when asked to", () => {
    render(<Logo tone="original" title="Méntämark" />);
    expect(screen.getByRole("img", { name: "Méntämark" })).toBeInTheDocument();
  });
});
