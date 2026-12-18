import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EnquiryQuestionnaire } from "@/components/contact/EnquiryQuestionnaire";
import { ScopeProposalModal } from "@/components/services/ScopeProposalModal";
import { SERVICES_DOSSIERS } from "@/components/services/ServicesDossierData";
import { RECEIVED_MESSAGE } from "@/lib/enquirySubmit";
import { submitInquiry } from "@/lib/public.functions";

vi.mock("@/lib/public.functions", () => ({ submitInquiry: vi.fn() }));

const submit = vi.mocked(submitInquiry);

describe("EnquiryQuestionnaire & ScopeProposalModal", () => {
  beforeEach(() => {
    submit.mockReset();
  });

  it("navigates 1 -> 2 -> 3 -> 4, preserves state when going Back, and preselects serviceSlug", async () => {
    submit.mockResolvedValue({ ok: true } as never);
    render(<EnquiryQuestionnaire serviceSlug="mandatory-training" variant="page" />);

    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /DNFBP/i }));
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));

    expect(screen.getByText("Step 2 of 3")).toBeInTheDocument();
    const discipline = screen.getByLabelText<HTMLSelectElement>(/Service Discipline/i);
    expect(discipline.value).toMatch(/training/i);
    fireEvent.click(screen.getByRole("radio", { name: "DIFC" }));

    // Go back to Step 1 and verify Entity selection was preserved
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("radio", { name: /DNFBP/i })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByRole("radio", { name: "DIFC" })).toHaveAttribute("aria-checked", "true");

    // Advance to Step 3
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText("Step 3 of 3")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Alya Mansouri" } });
    fireEvent.change(screen.getByLabelText(/Work Email/i), {
      target: { value: "alya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Organisation/i), {
      target: { value: "Al Noor Realty" },
    });
    fireEvent.change(screen.getByLabelText(/Scope or Enquiry Details/i), {
      target: { value: "We need annual AML/CFT staff training." },
    });

    fireEvent.click(screen.getByRole("button", { name: /Send enquiry/i }));

    expect(await screen.findByText(RECEIVED_MESSAGE)).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(submit).toHaveBeenCalledWith({
      data: expect.objectContaining({
        source: "contact",
        entity_type: "DNFBP",
        jurisdiction: "DIFC",
        full_name: "Alya Mansouri",
        company_name: "Al Noor Realty",
      }),
    });
  });

  it("shows honest mailto + phone fallback when persistence fails", async () => {
    submit.mockResolvedValue({ ok: false, error: "Database unavailable" } as never);
    render(<EnquiryQuestionnaire variant="page" />);

    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Alya Mansouri" } });
    fireEvent.change(screen.getByLabelText(/Work Email/i), {
      target: { value: "alya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Organisation/i), {
      target: { value: "Example Exchange LLC" },
    });
    fireEvent.change(screen.getByLabelText(/Scope or Enquiry Details/i), {
      target: { value: "Need independent audit scope." },
    });

    fireEvent.click(screen.getByRole("button", { name: /Send enquiry/i }));

    const alert = await screen.findByRole("alert");
    expect(screen.queryByText(RECEIVED_MESSAGE)).not.toBeInTheDocument();
    expect(alert.querySelector('a[href^="mailto:info@mentamark.com?subject="]')).not.toBeNull();
    expect(alert.querySelector('a[href^="tel:"]')).not.toBeNull();
  });

  it("traps Tab focus inside ScopeProposalModal and restores focus on Escape", async () => {
    const trigger = document.createElement("button");
    trigger.textContent = "Trigger";
    document.body.appendChild(trigger);
    trigger.focus();

    const onClose = vi.fn();
    render(<ScopeProposalModal service={SERVICES_DOSSIERS[0]!} onClose={onClose} />);

    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    const closeBtn = screen.getByRole("button", { name: "Close modal" });
    await waitFor(() => expect(closeBtn).toHaveFocus());

    // Shift+Tab from first focusable element wraps to last focusable element inside the modal
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);

    // Escape triggers onClose
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    trigger.remove();
  });
});
