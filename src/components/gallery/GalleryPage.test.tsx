import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { engagementShowcase } from "@/lib/content";
import { mergeGalleryDeckItems, Route } from "@/routes/gallery";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (options: unknown) => options,
  useSuspenseQuery: () => ({ data: [] }),
}));
vi.mock("@/lib/public.functions", () => ({ listGallery: async () => [] }));

const GalleryPage = (Route as unknown as { options: { component: ComponentType } }).options
  .component;

describe("/gallery programme reel", () => {
  it("says on the page that the stock photographs are illustrative", () => {
    render(<GalleryPage />);
    expect(screen.getAllByText(/not from our own sessions/i).length).toBeGreaterThan(0);
  });

  it("shows all eight programmes, each with its own photograph and details button", () => {
    render(<GalleryPage />);
    const reel = screen.getByRole("list", { name: "Programmes" });
    for (const programme of engagementShowcase) {
      expect(within(reel).getByRole("heading", { name: programme.title })).toBeInTheDocument();
      expect(
        within(reel).getByRole("button", { name: `View details: ${programme.title}` }),
      ).toBeInTheDocument();
    }
    expect(within(reel).getAllByRole("img")).toHaveLength(engagementShowcase.length);
  });

  it("brings a programme on screen when it takes keyboard focus while the reel is pinned", () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(<GalleryPage />);
    fireEvent.focus(screen.getAllByRole("button", { name: /View details/ })[3]!);
    expect(scrollTo).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("opens DetailDrawer with modules, format, illustrative note, Tab trap, Escape close, and focus restoration", () => {
    const { unmount } = render(<GalleryPage />);
    const viewBtn = screen.getAllByRole("button", { name: /View details/i })[0]!;
    viewBtn.focus();
    fireEvent.click(viewBtn);

    const programme = engagementShowcase[0]!;
    const dialogEl = screen.getByRole("dialog", { name: programme.title });
    const dialog = within(dialogEl);

    expect(dialogEl).toHaveAttribute("aria-modal", "true");
    expect(document.body.style.overflow).toBe("hidden");
    for (const mod of programme.modules) {
      expect(dialog.getByText(mod)).toBeInTheDocument();
    }
    expect(dialog.getByText(/Attendance records and completion certificates/i)).toBeInTheDocument();
    expect(dialog.getByText(/Illustrative photo/i)).toBeInTheDocument();
    expect(dialog.getByRole("link", { name: /Enquire about this programme/i })).toHaveAttribute(
      "href",
      "/contact",
    );

    // Tab trap stays inside drawer
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(dialogEl.contains(document.activeElement)).toBe(true);

    // Escape closes and returns focus
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    expect(viewBtn).toHaveFocus();

    // Backdrop click closes too
    fireEvent.click(viewBtn);
    fireEvent.click(screen.getByTestId("detail-backdrop"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Releases scroll lock on unmount while open
    fireEvent.click(viewBtn);
    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("prioritizes live CMS gallery_items with valid image_url and skips blank entries", () => {
    const merged = mergeGalleryDeckItems([
      {
        id: "empty-1",
        title: "Blank",
        category: "Workshops",
        caption: null,
        format: null,
        image_url: "   ",
        alt: null,
      },
      {
        id: "cms-1",
        title: "Dubai Executive AML Forum",
        category: "Executive Briefings",
        caption: "Live CMS photography from executive session.",
        format: "In-Person · DIFC",
        image_url: "/api/media/local/forum.webp",
        alt: "Dubai Executive AML Forum photo",
      },
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0]?.image.src).toBe("/api/media/local/forum.webp");
    expect(merged[0]?.image.illustrative).toBe(false);
  });
});
