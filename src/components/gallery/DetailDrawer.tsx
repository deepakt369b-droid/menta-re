import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { lockScroll } from "@/lib/scroll-lock";
import { ArrowUpRight, Close } from "@/components/icons/nvidia";

export interface ImageSlot {
  src: string;
  alt: string;
  width: number;
  height: number;
  illustrative?: boolean;
}

export interface GalleryDeckItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  format: string;
  location?: string | null;
  eventDate?: string | null;
  audience: string[];
  modules: string[];
  image: ImageSlot;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapTab(event: KeyboardEvent, panel: HTMLElement) {
  const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.tabIndex !== -1 && !el.closest("[aria-hidden='true']"),
  );
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  } else if (!panel.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  }
}

export function DetailDrawer({
  item,
  onClose,
}: {
  item: GalleryDeckItem;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const unlockScroll = lockScroll();
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        trapTab(event, panelRef.current);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
      opener?.focus?.();
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-drawer-title"
    >
      <div
        aria-hidden
        data-testid="detail-backdrop"
        className="absolute inset-0 bg-[#070E2E]/70 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative z-10 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[16px] border border-[#CBD5E1] bg-white shadow-[0_24px_60px_-15px_rgba(7,14,46,0.55)] scrollbar-y sm:rounded-[16px]"
      >
        <div className="relative h-56 overflow-hidden bg-[#0C1440] sm:h-64">
          <img
            src={item.image.src}
            alt={item.image.alt}
            width={item.image.width}
            height={item.image.height}
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,20,64,0.28)_0%,rgba(12,20,64,0.88)_100%)]"
          />
          <span
            aria-hidden
            className="absolute left-6 top-0 h-[8px] w-[72px] bg-[#F5B335] sm:left-8"
            style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%)" }}
          />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close programme drawer"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-[8px] border border-white/25 bg-[#0C1440]/80 text-white backdrop-blur-sm transition-colors hover:bg-[#0C1440] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Close size={20} aria-hidden />
          </button>

          <div className="absolute inset-x-6 bottom-5 sm:inset-x-8">
            <p className="font-jakarta text-xs font-semibold text-[#F5B335]">{item.category}</p>
            <h2
              id="gallery-drawer-title"
              className="mt-1 font-editorial text-2xl font-semibold leading-tight text-white"
            >
              {item.title}
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <p className="text-pretty font-jakarta text-[15px] leading-relaxed text-[#334155]">
            {item.caption}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
            <div>
              <dt className="font-jakarta text-xs font-semibold text-[#1E2A68]">Delivery formats</dt>
              <dd className="mt-1 font-jakarta text-sm text-[#0C1440]">{item.format}</dd>
            </div>
            <div>
              <dt className="font-jakarta text-xs font-semibold text-[#1E2A68]">Documentation</dt>
              <dd className="mt-1 font-jakarta text-sm text-[#0C1440]">
                Attendance records &amp; completion certificates
              </dd>
            </div>
            {item.audience.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="font-jakarta text-xs font-semibold text-[#1E2A68]">
                  Target audience
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.audience.map((role) => (
                    <span
                      key={role}
                      className="rounded-[4px] border border-[#CBD5E1] bg-white px-2.5 py-1 font-jakarta text-xs font-medium text-[#0C1440]"
                    >
                      {role}
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {(item.location || item.eventDate) && (
              <div className="sm:col-span-2">
                <dt className="font-jakarta text-xs font-semibold text-[#1E2A68]">Session record</dt>
                <dd className="mt-1 font-jakarta text-sm text-[#0C1440]">
                  {[item.location, item.eventDate].filter(Boolean).join(" · ")}
                </dd>
              </div>
            )}
          </dl>

          {item.modules.length > 0 && (
            <div className="mt-6">
              <h3 className="font-jakarta text-xs font-semibold text-[#1E2A68]">Session focus</h3>
              <ul className="mt-3 space-y-2.5">
                {item.modules.map((mod) => (
                  <li key={mod} className="flex items-start gap-2.5">
                    <span aria-hidden className="mt-2 h-[1.5px] w-3 shrink-0 bg-[#F5B335]" />
                    <span className="font-jakarta text-sm leading-relaxed text-[#1E293B]">
                      {mod}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.image.illustrative && (
            <p className="mt-5 font-jakarta text-[11px] italic text-[#475569]">
              Illustrative placeholder — client photography pending.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-5">
            <Link
              to="/contact"
              className="group relative inline-flex min-h-[48px] -skew-x-[14deg] items-center rounded-[4px] bg-[#F5B335] px-6 text-[#0C1440] transition-colors hover:bg-[#E5A424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1440]"
            >
              <span className="flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
                Enquire about this programme
                <ArrowUpRight size={15} aria-hidden />
              </span>
            </Link>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-[6px] border border-[#CBD5E1] px-4 font-jakarta text-xs font-semibold text-[#334155] transition-colors hover:border-[#0C1440] hover:text-[#0C1440]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
