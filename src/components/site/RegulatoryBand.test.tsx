import { type ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { RegulatoryBand } from "./RegulatoryBand";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("./SilkShaderCanvas", () => ({ SilkShaderCanvas: () => null }));

it("renders the three sticky scroll-overlapping supervisory bands without 01-04 numbers or legacy filter pills", () => {
  const { container } = render(<RegulatoryBand />);

  expect(screen.queryByRole("group", { name: "Filter authorities by jurisdiction" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "All authorities" })).not.toBeInTheDocument();
  expect(container.textContent).not.toMatch(/\b0[1-4]\b/);

  const bands = container.querySelectorAll("[data-regulator-band]");
  expect(bands).toHaveLength(3);
  expect(bands[0]?.className).toContain("sticky");

  const toggles = screen.getAllByRole("button", { name: /Explore framework/i });
  expect(toggles).toHaveLength(3);
  expect(toggles[0]).toHaveAttribute("aria-expanded", "false");

  fireEvent.click(toggles[0]!);
  expect(toggles[0]).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("CMA")).toBeVisible();

  fireEvent.click(toggles[2]!);
  expect(toggles[2]).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText(/PSTRs/i)).toBeVisible();

  expect(screen.getByRole("link", { name: /View full UAE regulator guide/i })).toHaveAttribute(
    "href",
    "/uae-regulators",
  );
});
