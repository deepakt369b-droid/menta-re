import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CinematicRegulatorBands } from "./CinematicRegulatorBands";

describe("cinematic regulator bands (full)", () => {
  it("renders all four sticky scroll-overlapping bands without 01-04 slop numbers or legacy filter pills", () => {
    const { container } = render(<CinematicRegulatorBands mode="full" />);

    expect(screen.queryByRole("button", { name: "All authorities" })).not.toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\b0[1-4]\b/);

    const bands = container.querySelectorAll("[data-regulator-band]");
    expect(bands).toHaveLength(4);
    expect(bands[0]?.className).toContain("sticky");

    const toggles = screen.getAllByRole("button", { name: /Explore framework/i });
    expect(toggles).toHaveLength(4);
    for (const btn of toggles) {
      expect(btn).toHaveAttribute("aria-expanded", "false");
    }
  });

  it("reveals CMA, PSTRs, and all 7 FI + 5 DNFBP sectors on Explore framework clicks", () => {
    render(<CinematicRegulatorBands mode="full" />);

    const toggles = screen.getAllByRole("button", { name: /Explore framework/i });

    // Financial Sector Supervisors (CMA)
    fireEvent.click(toggles[0]!);
    expect(toggles[0]).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("CMA")).toBeInTheDocument();

    // Cross-Cutting Obligations (PSTRs)
    fireEvent.click(toggles[2]!);
    expect(toggles[2]).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/STRs, SARs, PSTRs/i)).toBeInTheDocument();

    // Regulated Sectors We Serve (7 FIs + 5 DNFBPs)
    fireEvent.click(toggles[3]!);
    expect(toggles[3]).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("7 sectors")).toBeInTheDocument();
    expect(screen.getByText("5 sectors")).toBeInTheDocument();
    expect(screen.getByText("Banks")).toBeInTheDocument();
    expect(screen.getByText("Real Estate Brokers & Agents")).toBeInTheDocument();
  });
});
