import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SERVICES_DOSSIERS } from "@/components/services/ServicesDossierData";
import { company, SITE_URL } from "@/lib/content";
import { submitInquiry } from "@/lib/public.functions";
import { Route } from "@/routes/services.index";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/public.functions", () => ({ submitInquiry: vi.fn() }));

const { options } = Route as unknown as {
  options: {
    component: ComponentType;
    head: () => {
      meta: Record<string, string>[];
      links: { rel: string; href: string }[];
      scripts: { type: string; children: string }[];
    };
  };
};
const ServicesPage = options.component;

function renderPage() {
  return render(<ServicesPage />);
}

describe("/services", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("renders all 8 disciplines as scroll-animated sections behind one rail, without Phase boxes or 01-08 slop", () => {
    const { container } = renderPage();

    expect(
      screen.queryByRole("group", { name: "Filter services by entity" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Phase I/i)).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\b0[1-8]\b/);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

    const nav = screen.getByRole("navigation", { name: "Compliance lifecycle service navigation" });
    expect(within(nav).getAllByRole("button")).toHaveLength(8);

    for (const s of SERVICES_DOSSIERS) {
      const section = document.getElementById(s.id)!;
      expect(within(section).getByRole("heading", { level: 2, name: s.title })).toBeInTheDocument();
      expect(section.querySelector("[data-reveal]")).not.toBeNull();
      expect(section.querySelector("[data-stagger]")).not.toBeNull();
    }
  });

  it("scrolls to the discipline on click, marks it current and writes the hash", () => {
    const scrollIntoView = vi.fn();
    renderPage();
    const section = document.getElementById("service-05")!;
    section.scrollIntoView = scrollIntoView;

    const nav = screen.getByRole("navigation", { name: "Compliance lifecycle service navigation" });
    const button = within(nav).getByRole("button", { name: "Internal Audit" });
    fireEvent.click(button);

    expect(scrollIntoView).toHaveBeenCalled();
    expect(button).toHaveAttribute("aria-current", "true");
    expect(window.location.hash).toBe("#service-05");
  });

  it("activates deep-linked fragments and shows the disclaimer and methodologies", () => {
    window.history.replaceState(null, "", "#service-02");
    renderPage();

    const nav = screen.getByRole("navigation", { name: "Compliance lifecycle service navigation" });
    expect(within(nav).getByRole("button", { name: "Outsourced Compliance" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByText(company.outsourcingDisclaimer)).toBeInTheDocument();
    expect(screen.getByText("Inherent Risk")).toBeInTheDocument();
    expect(screen.getByText("Residual Risk")).toBeInTheDocument();
  });

  it("publishes canonical, bounded SEO metadata and BreadcrumbList JSON-LD", () => {
    const head = options.head();
    expect(head.links).toContainEqual({ rel: "canonical", href: `${SITE_URL}/services` });
    const title = head.meta.find((m) => "title" in m)!["title"]!;
    const description = head.meta.find((m) => m["name"] === "description")!["content"]!;
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(description.length).toBeGreaterThanOrEqual(130);
    expect(description.length).toBeLessThanOrEqual(160);

    const ld = JSON.parse(head.scripts[0]!.children);
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement).toHaveLength(2);
  });

  it("opens the focus-trapped proposal modal pre-selected to the active discipline and closes on Escape", async () => {
    renderPage();
    fireEvent.click(
      within(document.getElementById("service-07")!).getByRole("button", {
        name: /Request scope proposal/i,
      }),
    );
    const dialogEl = screen.getByRole("dialog");
    const dialog = within(dialogEl);

    await waitFor(() => expect(dialog.getByRole("button", { name: "Close modal" })).toHaveFocus());

    // Tabbing wraps cleanly inside dialog
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(dialogEl.contains(document.activeElement)).toBe(true);

    for (const phone of company.phones) {
      expect(dialog.getByRole("link", { name: phone.label })).toBeInTheDocument();
    }
    expect(dialog.getByRole("link", { name: company.email })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    // Advance to Step 2 and verify pre-selected discipline
    fireEvent.click(dialog.getByRole("button", { name: /Continue/i }));
    const service = SERVICES_DOSSIERS.find((s) => s.id === "service-07")!;
    expect(dialog.getByLabelText("Service Discipline")).toHaveValue(service.title);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  function fillProposal() {
    fireEvent.click(screen.getAllByRole("button", { name: /Request scope proposal/i })[0]!);
    const dialog = within(screen.getByRole("dialog"));
    fireEvent.click(dialog.getByRole("button", { name: /Continue/i }));
    fireEvent.click(dialog.getByRole("button", { name: /Continue/i }));

    const dialogEl = screen.getByRole("dialog");
    const set = (id: string, value: string) =>
      fireEvent.change(dialogEl.querySelector(`#${id}`)!, { target: { value } });
    set("full_name", "Alya Mansouri");
    set("email", "alya@example.com");
    set("message", "We need support closing inspection findings.");
    return dialogEl;
  }

  it("sends the proposal through the shared path", async () => {
    vi.mocked(submitInquiry).mockResolvedValue({ ok: true } as never);
    renderPage();
    fillProposal();
    fireEvent.click(screen.getByRole("button", { name: /Send enquiry/i }));
    expect(
      await screen.findByText(
        "Your enquiry has been received. Our senior advisory team will review your scope and follow up directly.",
      ),
    ).toBeInTheDocument();
  });

  it("shows one described photograph per discipline", () => {
    const { container } = renderPage();
    for (const s of SERVICES_DOSSIERS) {
      const photos = within(container.querySelector<HTMLElement>(`#${s.id}`)!).getAllByRole("img");
      expect(photos).toHaveLength(1);
      expect(photos[0]!.getAttribute("alt")).toBeTruthy();
    }
  });

  it("keeps the seated man's whole face in the outsourced compliance crop", () => {
    renderPage();
    const photo = within(document.getElementById("service-02")!).getByRole("img");
    // His face spans 51-83% across and 35-64% down the photograph.
    const [x, y] = photo.style.objectPosition.split(" ").map(parseFloat) as [number, number];
    expect(x).toBeGreaterThanOrEqual(65);
    expect(y).toBeGreaterThanOrEqual(40);
    expect(y).toBeLessThanOrEqual(60);
  });

  it("sits the discipline rail flush under the site header, with nothing showing through", () => {
    renderPage();
    const nav = screen.getByRole("navigation", { name: "Compliance lifecycle service navigation" });
    expect(nav).toHaveClass("sticky", "top-16", "bg-white");
  });

  it("shows mailto fallback on proposal failure", async () => {
    vi.mocked(submitInquiry).mockResolvedValue({ ok: false, error: "x" } as never);
    renderPage();
    fillProposal();
    fireEvent.click(screen.getByRole("button", { name: /Send enquiry/i }));
    const alert = await screen.findByRole("alert");
    expect(alert.querySelector('a[href^="mailto:info@mentamark.com?subject="]')).not.toBeNull();
  });
});
