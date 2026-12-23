import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { lockScroll } from "@/lib/scroll-lock";
import { Close } from "@/components/icons/nvidia";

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

export function DetailDrawer({ item, onClose }: { item: GalleryDeckItem; onClose: () => void }) {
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
        className="absolute inset-0 bg-brand-deep/80"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative z-10 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t border border-border bg-white scrollbar-y sm:rounded"
      >
        <div className="relative h-56 overflow-hidden bg-brand sm:h-72">
          <img
            src={item.image.src}
            alt={item.image.alt}
            width={item.image.width}
            height={item.image.height}
            className="h-full w-full object-cover object-[50%_35%]"
          />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close programme drawer"
            className="absolute right-4 top-4 flex size-11 items-center justify-center bg-brand-deep text-white transition-colors hover:bg-brand"
          >
            <Close size={20} aria-hidden />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <h2 id="gallery-drawer-title" className="text-balance text-3xl leading-tight text-brand">
            {item.title}
          </h2>
          <p className="mt-4 text-pretty leading-relaxed">{item.caption}</p>

          <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-border pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Delivery formats</dt>
              <dd className="mt-1 leading-snug">{item.format}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Documentation</dt>
              <dd className="mt-1 leading-snug">Attendance records and completion certificates</dd>
            </div>
            {item.audience.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-sm text-muted-foreground">Target audience</dt>
                <dd className="mt-1 leading-snug">{item.audience.join(", ")}</dd>
              </div>
            )}
            {(item.location || item.eventDate) && (
              <div className="sm:col-span-2">
                <dt className="text-sm text-muted-foreground">Session record</dt>
                <dd className="mt-1 leading-snug">
                  {[item.location, item.eventDate].filter(Boolean).join(", ")}
                </dd>
              </div>
            )}
          </dl>

          {item.modules.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xl text-brand">Session focus</h3>
              <ul className="mt-3">
                {item.modules.map((mod) => (
                  <li key={mod} className="border-t border-border py-3 leading-snug">
                    {mod}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.image.illustrative && (
            <p className="mt-5 font-jakarta text-sm text-muted-foreground">
              Illustrative photo, not from our own sessions.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            <Link
              to="/contact"
              className="group relative inline-flex min-h-[48px] items-center rounded-[4px] bg-signal px-6 text-foreground transition-colors hover:bg-signal-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className="flex items-center gap-2 font-jakarta text-sm font-semibold">
                Enquire about this programme
              </span>
            </Link>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded border border-border px-4 font-jakarta text-xs font-semibold text-muted-foreground transition-colors hover:border-brand hover:text-brand"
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
