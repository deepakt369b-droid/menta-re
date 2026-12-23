import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { SiteHeader } from "./SiteHeader";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, className }: { children: ReactNode; to: string; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
  useRouterState: () => "/",
  useLocation: () => ({ pathname: "/", hash: "" }),
}));

it("gives the header logo a 44px touch target", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: "Méntämark" })).toHaveClass("min-h-11");
});
