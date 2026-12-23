import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SiteHeader } from "./SiteHeader";

let pathname = "/";
vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => pathname,
  Link: ({
    to,
    hash,
    activeOptions: _activeOptions,
    ...props
  }: ComponentProps<"a"> & { to: string; hash?: string; activeOptions?: object }) => (
    <a href={hash ? `${to}#${hash}` : to} {...props} />
  ),
}));

const LINK_WIDTH = 80;
beforeEach(() => {
  pathname = "/";
  // jsdom has no layout: give the links a row of equal boxes.
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.tagName === "A" ? LINK_WIDTH : LINK_WIDTH * 7;
  });
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return (
      Array.from(this.parentElement?.querySelectorAll("a") ?? []).indexOf(
        this as HTMLAnchorElement,
      ) * LINK_WIDTH
    );
  });
});
afterEach(() => {
  vi.restoreAllMocks();
});

const primary = () => screen.getByRole("navigation", { name: "Primary" });
const link = (name: string) => within(primary()).getByRole("link", { name });
const edges = () => [
  primary().style.getPropertyValue("--drop-l"),
  primary().style.getPropertyValue("--drop-r"),
];

it("rests the drop on the current page", () => {
  pathname = "/about";
  render(<SiteHeader />);
  expect(primary()).toHaveAttribute("data-drop");
  expect(edges()).toEqual(["240px", "240px"]);
});

it("shows no drop on the home page until a link is pointed at", () => {
  render(<SiteHeader />);
  expect(primary()).not.toHaveAttribute("data-drop");
  fireEvent.pointerOver(link("Regulators"));
  expect(primary()).toHaveAttribute("data-drop");
  expect(edges()).toEqual(["160px", "320px"]);
  fireEvent.pointerLeave(primary());
  expect(primary()).not.toHaveAttribute("data-drop");
});

it("leads with the edge that faces the direction of travel, for pointer and keyboard", () => {
  pathname = "/about";
  render(<SiteHeader />);
  act(() => link("Gallery").focus());
  expect(edges()).toEqual(["400px", "80px"]);
  expect(primary()).toHaveAttribute("data-dir", "right");
  fireEvent.pointerOver(link("Services"));
  expect(primary()).toHaveAttribute("data-dir", "left");
});

it("keeps the icons out of the accessible names", () => {
  render(<SiteHeader />);
  for (const image of primary().querySelectorAll("img")) {
    expect(image).toHaveAttribute("alt", "");
  }
  expect(link("Services").querySelector('img[src="/images/nav/services.webp"]')).not.toBeNull();
});

it("only downloads the turning pictures once somebody reaches for the bar", () => {
  render(<SiteHeader />);
  expect(document.querySelector('img[src$="-turn.webp"]')).toBeNull();
  fireEvent.pointerEnter(primary());
  const turn = primary().querySelector('img[src="/images/nav/services-turn.webp"]')!;
  expect(turn).not.toBeNull();
  expect(turn.closest("[data-ready]")).toBeNull();
  fireEvent.load(turn);
  expect(turn.closest("[data-ready]")).not.toBeNull();
});

it("closes the phone menu with Escape and hands focus back to its button", () => {
  render(<SiteHeader />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const menu = screen.getByRole("navigation", { name: "Mobile" });
  within(menu).getByRole("link", { name: "Gallery" }).focus();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();
  expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
});

it("closes the phone menu when the page behind it is tapped", () => {
  render(<SiteHeader />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  fireEvent.click(screen.getByTestId("menu-scrim"));
  expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();
});

it("closes the phone menu when keyboard focus leaves the header", () => {
  render(
    <>
      <SiteHeader />
      <button type="button">Page</button>
    </>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const menu = screen.getByRole("navigation", { name: "Mobile" });
  act(() => within(menu).getByRole("link", { name: "Gallery" }).focus());
  act(() => screen.getByRole("button", { name: "Page" }).focus());
  expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();
});
