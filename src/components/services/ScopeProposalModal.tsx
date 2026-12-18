import { lockScroll } from "@/lib/scroll-lock";
import { useEffect, useRef } from "react";
import { Close } from "@/components/icons/nvidia";
import { EnquiryQuestionnaire } from "@/components/contact/EnquiryQuestionnaire";
import { type ServiceDossier } from "@/components/services/ServicesDossierData";
import { company } from "@/lib/content";

interface ScopeProposalModalProps {
  service: ServiceDossier | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ScopeProposalModal({ service, onClose }: ScopeProposalModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!service) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockScroll();

    // Move focus into the modal on open
    const focusTimer = window.setTimeout(() => {
      const container = dialogRef.current;
      if (!container) return;
      const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? container).focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.tabIndex !== -1 && !el.closest("[aria-hidden='true']"));

      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      unlockScroll();
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scope-proposal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#070E2E]/70 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden
      />

      {/* Modal Card */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        data-lenis-prevent
        className="relative z-10 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-[14px] border border-[#CBD5E1] bg-white shadow-[0_24px_60px_-15px_rgba(7,14,46,0.55)] outline-none scrollbar-y"
      >
        {/* Royal-Navy Top Header */}
        <div className="relative bg-[#0C1440] px-6 py-5 text-white sm:px-8">
          <span
            style={{
              clipPath: "polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%)",
            }}
            className="absolute left-6 top-0 h-[8px] w-[72px] bg-[#F5B335] sm:left-8"
            aria-hidden
          />
          <div className="flex items-start justify-between gap-4 pt-2">
            <div>
              <p className="font-jakarta text-xs font-semibold text-[#F5B335]">
                Scope proposal request
              </p>
              <h2
                id="scope-proposal-title"
                className="font-editorial mt-1 text-2xl font-semibold text-white"
              >
                Request a tailored scope
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Close size={20} />
            </button>
          </div>
        </div>

        {/* Guided 4-step Questionnaire Body */}
        <div className="p-6 sm:p-8">
          <EnquiryQuestionnaire
            serviceSlug={service.title}
            variant="modal"
            onClose={onClose}
          />

          {/* Direct Contact Strip */}
          <address className="mt-6 flex flex-wrap justify-center gap-x-5 border-t border-[#E2E8F0] pt-2 font-jakarta text-xs not-italic text-[#475569]">
            {[
              { label: company.email, href: `mailto:${company.email}` },
              ...company.phones.map((p) => ({ label: p.label, href: `tel:${p.href}` })),
            ].map((c) => (
              <a
                key={c.href}
                href={c.href}
                className="inline-flex min-h-[44px] items-center hover:text-[#0C1440]"
              >
                {c.label}
              </a>
            ))}
          </address>
        </div>
      </div>
    </div>
  );
}
