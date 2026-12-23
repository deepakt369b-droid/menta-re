import type { ReactNode } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IndustriesScene } from "@/components/scenes/IndustriesScene";
import { ServicesScene } from "@/components/scenes/ServicesScene";
import { RemediationBanner } from "./HomeSections";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

describe("home photographs", () => {
  afterEach(cleanup);

  it("are described, sized and lazy", () => {
    const { container } = render(
      <>
        <ServicesScene />
        <IndustriesScene />
        <RemediationBanner />
      </>,
    );
    const images = [...container.querySelectorAll("img")];
    expect(images).toHaveLength(6);
    for (const image of images) {
      expect(image.alt).not.toBe("");
      expect(image.getAttribute("width")).toBeTruthy();
      expect(image.getAttribute("height")).toBeTruthy();
      expect(image.getAttribute("loading")).toBe("lazy");
    }
  });
});
