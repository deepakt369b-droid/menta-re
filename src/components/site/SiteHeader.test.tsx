import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteHeader } from "./SiteHeader";

vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => "/",
  Link: ({
    to,
    hash,
    children,
    onClick,
    className,
    "aria-label": label,
  }: {
    "aria-label"?: string;
    to: string;
    hash?: string;
    children: ReactNode;
    onClick?: () => void;
    className?: string;
  }) => (
    <a
      href={hash ? `${to}#${hash}` : to}
      onClick={onClick}
      className={className}
      aria-label={label}
    >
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

it("names the home link after the brand", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: "Méntämark home" })).toBeInTheDocument();
});

it("lists the navigation in order, with the logo linking home", () => {
  render(<SiteHeader />);
  const primary = screen.getByRole("navigation", { name: "Primary" });
  const links = Array.from(primary.querySelectorAll("a"), (a) => a.textContent?.trim());
  expect(links).toEqual([
    "Services",
    "Industries",
    "Regulators",
    "About",
    "Insights",
    "Gallery",
    "Contact",
  ]);
  expect(screen.getByRole("link", { name: "Méntämark home" })).toHaveAttribute("href", "/");
});

it("points Industries at the home section from any page", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: "Industries" })).toHaveAttribute("href", "/#industries");
});

it("opens the mobile menu, follows a link and releases the scroll lock", () => {
  render(<SiteHeader />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  expect(document.body.style.overflow).toBe("hidden");
  const mobile = screen.getByRole("navigation", { name: "Mobile" });
  const industries = Array.from(mobile.querySelectorAll("a")).find(
    (a) => a.textContent?.trim() === "Industries",
  )!;
  fireEvent.click(industries);
  expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();
  expect(document.body.style.overflow).toBe("");
});
