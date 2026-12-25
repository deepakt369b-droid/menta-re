import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { expect, it, vi } from "vitest";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, ...props }: ComponentProps<"a"> & { to: string }) => <a href={to} {...props} />,
  useRouterState: () => "/",
  useLocation: () => ({ pathname: "/", hash: "" }),
}));

it("shows the client's logo, not typed text, in a 44px home link", () => {
  render(<SiteHeader />);
  const home = screen.getByRole("link", { name: "Méntämark home" });
  expect(home).toHaveClass("min-h-11");
  expect(home.textContent).toBe("");
  expect(home.querySelectorAll("path")).toHaveLength(34);
  expect(home.querySelector('path[fill="#2e368e"]')).not.toBeNull();
});

it("shows the same logo in white in the footer", () => {
  const { container } = render(<SiteFooter />);
  const logo = container.querySelector("svg.footer-logo")!;
  expect(logo.querySelectorAll("path")).toHaveLength(34);
  expect(logo.querySelectorAll('path[fill="currentColor"]')).toHaveLength(34);
  expect(screen.queryByText("Méntämark")).toBeNull();
});
