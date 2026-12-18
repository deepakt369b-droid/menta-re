import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { company, SITE_URL } from "@/lib/content";
import { RECEIVED_MESSAGE } from "@/lib/enquirySubmit";
import { submitInquiry } from "@/lib/public.functions";
import { Route } from "@/routes/contact";

let search: { service?: string } = {};

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options, useSearch: () => search }),
  getRouteApi: () => ({ useLoaderData: () => ({ settings: null }) }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/public.functions", () => ({ submitInquiry: vi.fn() }));
vi.mock("@/components/site/SilkShaderCanvas", () => ({ SilkShaderCanvas: () => null }));

const { options } = Route as unknown as {
  options: {
    component: ComponentType;
    head: () => {
      meta: Record<string, string>[];
      links: { rel: string; href: string }[];
    };
  };
};
const ContactPage = options.component;
const submit = vi.mocked(submitInquiry);

function advanceToStep3(optionsArg?: { entity?: RegExp; jurisdiction?: string }) {
  if (optionsArg?.entity) {
    fireEvent.click(screen.getByRole("radio", { name: optionsArg.entity }));
  }
  fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
  if (optionsArg?.jurisdiction) {
    fireEvent.click(screen.getByRole("radio", { name: optionsArg.jurisdiction }));
  }
  fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
}

function fillStep3Valid() {
  const set = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  set(/Full Name/, "Alya Mansouri");
  set(/Work Email/, "alya@example.com");
  set(/Organisation/, "Example Exchange LLC");
  set(/Scope or Enquiry Details/, "We need an independent AML/CFT review.");
}

const send = () => fireEvent.click(screen.getByRole("button", { name: /Send enquiry/i }));

describe("/contact", () => {
  beforeEach(() => {
    search = {};
    submit.mockReset();
  });

  it("shows email, all three phone lines, office and coverage", () => {
    render(<ContactPage />);
    expect(screen.getByRole("link", { name: company.email })).toBeInTheDocument();
    expect(company.phones).toHaveLength(3);
    for (const phone of company.phones) {
      expect(screen.getByRole("link", { name: phone.label }).getAttribute("href")).toMatch(/^tel:/);
    }
    expect(screen.getByText(company.coverage)).toBeInTheDocument();
  });

  it("flags invalid fields accessibly on Step 3 and does not submit", () => {
    render(<ContactPage />);
    advanceToStep3();
    send();
    expect(screen.getByText("Enter your full name")).toBeInTheDocument();
    const name = screen.getByLabelText(/Full Name/);
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAttribute("aria-describedby");
    expect(submit).not.toHaveBeenCalled();
  });

  it("sends the full payload through the multi-step questionnaire and shows the confirmation step", async () => {
    submit.mockResolvedValue({ ok: true } as never);
    render(<ContactPage />);
    advanceToStep3({ entity: /Financial Institution/i, jurisdiction: "DIFC" });
    fillStep3Valid();
    send();
    expect(await screen.findByText(RECEIVED_MESSAGE)).toBeInTheDocument();
    expect(submit).toHaveBeenCalledWith({
      data: expect.objectContaining({
        source: "contact",
        full_name: "Alya Mansouri",
        email: "alya@example.com",
        company_name: "Example Exchange LLC",
        entity_type: "Financial Institution",
        jurisdiction: "DIFC",
        message: "We need an independent AML/CFT review.",
        website: "",
      }),
    });
  });

  it("preselects the discipline from the service search param on Step 2", () => {
    search = { service: "mandatory-training" };
    render(<ContactPage />);
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    const select = screen.getByLabelText<HTMLSelectElement>(/Service Discipline/);
    expect(select.value).toMatch(/training/i);
  });

  it("forwards the honeypot value for the server to discard", async () => {
    submit.mockResolvedValue({ ok: true } as never);
    const { container } = render(<ContactPage />);
    advanceToStep3();
    fillStep3Valid();
    fireEvent.change(container.querySelector("#website")!, { target: { value: "spam.example" } });
    send();
    await waitFor(() =>
      expect(submit).toHaveBeenCalledWith({
        data: expect.objectContaining({ website: "spam.example" }),
      }),
    );
  });

  it.each([
    ["a structured failure", () => submit.mockResolvedValue({ ok: false, error: "x" } as never)],
    ["a thrown request", () => submit.mockRejectedValue(new Error("offline"))],
    ["an empty response", () => submit.mockResolvedValue(undefined as never)],
  ])("never reports success on %s, and offers mailto + phone", async (_label, arrange) => {
    arrange();
    render(<ContactPage />);
    advanceToStep3();
    fillStep3Valid();
    send();
    const alert = await screen.findByRole("alert");
    expect(screen.queryByText(RECEIVED_MESSAGE)).not.toBeInTheDocument();
    const mail = alert.querySelector('a[href^="mailto:info@mentamark.com?subject="]');
    expect(mail?.getAttribute("href")).toContain(encodeURIComponent("Example Exchange LLC"));
    expect(alert.querySelector('a[href^="tel:"]')).not.toBeNull();
  });

  it("makes no response-time promise", () => {
    const { container } = render(<ContactPage />);
    expect(container).not.toHaveTextContent(/business day/i);
  });

  it("publishes a canonical, a short title and a bounded description", () => {
    const head = options.head();
    expect(head.links).toContainEqual({ rel: "canonical", href: `${SITE_URL}/contact` });
    const title = head.meta.find((m) => "title" in m)!["title"]!;
    const description = head.meta.find((m) => m["name"] === "description")!["content"]!;
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeGreaterThanOrEqual(135);
    expect(description.length).toBeLessThanOrEqual(155);
  });
});
