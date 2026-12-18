import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteHeader } from "./SiteHeader";

vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => "/",
  Link: ({
    to,
    children,
    onClick,
    className,
  }: {
    to: string;
    children: ReactNode;
    onClick?: () => void;
    className?: string;
  }) => (
    <a href={to} onClick={onClick} className={className}>
      {children}
    </a>
  ),
}));
afterEach(() => {
  vi.unstubAllGlobals();
});

it("releases the mobile menu scroll lock when the screen changes to desktop", () => {
  const listeners = new Set<() => void>();
  const media = {
    matches: false,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal("matchMedia", () => media);
  const view = render(<SiteHeader />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  expect(document.body.style.overflow).toBe("hidden");
  act(() => {
    media.matches = true;
    listeners.forEach((listener) => listener());
  });
  expect(document.body.style.overflow).toBe("");
  expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();
  view.unmount();
  expect(listeners.size).toBe(0);
});

it("renders the Méntämark brand name correctly", () => {
  render(<SiteHeader />);
  expect(screen.getByText("Méntämark")).toBeInTheDocument();
});

it("links the navigation back to the home page and includes Regulators and Contact", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "Regulators" })).toHaveAttribute(
    "href",
    "/uae-regulators",
  );
  expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
  expect(screen.queryByRole("link", { name: "Regulatory landscape" })).toBeNull();
});
