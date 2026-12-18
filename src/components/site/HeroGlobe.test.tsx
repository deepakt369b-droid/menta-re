import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

let behaviour: "ready" | "failed" | "throw" | "pending" = "pending";
let report: ((state: "ready" | "failed") => void) | undefined;

vi.mock("@/components/site/MentamarkGlobe", () => ({
  MentamarkGlobe: ({ onStateChange }: { onStateChange: (s: "ready" | "failed") => void }) => {
    if (behaviour === "throw") throw new Error("chunk failed");
    report = onStateChange;
    return <div data-testid="globe" />;
  },
}));

import { HeroGlobe } from "./HeroGlobe";

afterEach(() => {
  cleanup();
  behaviour = "pending";
  report = undefined;
  vi.restoreAllMocks();
});

const fallback = () => screen.getByTestId("globe-fallback");

describe("HeroGlobe", () => {
  it("renders only the image when live rendering is off", () => {
    render(<HeroGlobe live={false} />);
    expect(screen.queryByTestId("globe")).toBeNull();
    expect(fallback()).toHaveAttribute("data-visible", "true");
  });

  it("keeps the image visible until the globe draws its first frame", async () => {
    render(<HeroGlobe live />);
    await screen.findByTestId("globe");
    expect(fallback()).toHaveAttribute("data-visible", "true");
    act(() => report?.("ready"));
    expect(fallback()).toHaveAttribute("data-visible", "false");
  });

  it("brings the image back when the scene fails or loses its context", async () => {
    render(<HeroGlobe live />);
    await screen.findByTestId("globe");
    act(() => report?.("ready"));
    act(() => report?.("failed"));
    expect(fallback()).toHaveAttribute("data-visible", "true");
  });

  it("contains a failed download inside its own error boundary", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    behaviour = "throw";
    render(<HeroGlobe live />);
    await waitFor(() => expect(fallback()).toHaveAttribute("data-visible", "true"));
    expect(screen.queryByTestId("globe")).toBeNull();
  });
});
