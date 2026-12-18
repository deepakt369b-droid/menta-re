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
vi.mock("@/components/site/SilkShaderCanvas", () => ({ SilkShaderCanvas: () => null }));

const GalleryPage = (Route as unknown as { options: { component: ComponentType } }).options
  .component;

describe("/gallery 3D Coverflow deck", () => {
  it("renders clean 1 / 8 status with zero boxed arrow buttons and zero 01 / 08 slop badge", () => {
    render(<GalleryPage />);
    expect(screen.queryByRole("group", { name: "Filter programmes by category" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next programme" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Previous programme" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("coverflow-counter")).not.toBeInTheDocument();

    expect(screen.getByRole("status")).toHaveTextContent(`1 / ${engagementShowcase.length}`);
  });

  it("cycles cards via ArrowRight/ArrowLeft keyboard navigation, flanking cards, and hairline track", () => {
    render(<GalleryPage />);
    const stage = screen.getByRole("region", { name: "Engagement programmes Coverflow carousel" });

    fireEvent.keyDown(stage, { key: "ArrowRight" });
    expect(screen.getByRole("status")).toHaveTextContent("2 / 8");

    fireEvent.keyDown(stage, { key: "ArrowRight" });
    expect(screen.getByRole("status")).toHaveTextContent("3 / 8");

    fireEvent.keyDown(stage, { key: "ArrowLeft" });
    expect(screen.getByRole("status")).toHaveTextContent("2 / 8");

    fireEvent.keyDown(stage, { key: "ArrowLeft" });
    expect(screen.getByRole("status")).toHaveTextContent("1 / 8");

    // Wraps backward to last programme
    fireEvent.keyDown(stage, { key: "ArrowLeft" });
    expect(screen.getByRole("status")).toHaveTextContent("8 / 8");

    // Flanking card click focuses it
    const secondTitle = engagementShowcase[1]!.title;
    fireEvent.click(screen.getByRole("button", { name: `Focus programme: ${secondTitle}` }));
    expect(screen.getByRole("status")).toHaveTextContent("2 / 8");
  });

  it("opens DetailDrawer with modules, format, illustrative note, Tab trap, Escape close, and focus restoration", () => {
    const { unmount } = render(<GalleryPage />);
    const viewBtn = screen.getByRole("button", { name: /View details/i });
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
    expect(dialog.getByText(/Attendance records & completion certificates/i)).toBeInTheDocument();
    expect(dialog.getByText(/Illustrative placeholder/i)).toBeInTheDocument();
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
