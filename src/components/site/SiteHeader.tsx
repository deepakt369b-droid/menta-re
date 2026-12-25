import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { NavIcon } from "./NavIcon";
import { PrimaryNav } from "./PrimaryNav";
import { isCurrent, navItems, navLinkProps } from "./nav-items";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  // The menu's turning icons load the first time it opens, then stay.
  const [hasOpened, setHasOpened] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      toggleRef.current?.focus();
      setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-2 pt-1.5 text-brand"
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      {open && (
        <div
          data-testid="menu-scrim"
          aria-hidden
          onClick={() => setOpen(false)}
          className="nav-scrim pointer-events-auto fixed inset-0 bg-brand-deep/45 lg:hidden"
        />
      )}

      <div className="nav-glass pointer-events-auto relative mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 rounded-[1.75rem] pr-1.5 pl-3 min-[360px]:pl-4 sm:pl-5">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          aria-label="Méntämark home"
          className="inline-flex min-h-11 shrink-0 items-center"
        >
          <Logo tone="original" className="h-[30px] w-auto sm:h-9" />
        </Link>

        <PrimaryNav pathname={pathname} />

        <div className="flex items-center gap-1.5">
          <Link
            to="/contact"
            onClick={() => setOpen(false)}
            aria-label="Book a consultation"
            className="nav-cta nav-link flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold min-[360px]:pr-4 min-[360px]:pl-2.5 whitespace-nowrap text-foreground"
          >
            <NavIcon name="calendar" canTurn={hasOpened} className="max-[359px]:hidden" />
            <span>
              Book<span className="max-sm:hidden"> a consultation</span>
            </span>
          </Link>

          <button
            ref={toggleRef}
            type="button"
            className="nav-bead relative size-11 rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => {
              setHasOpened(true);
              setOpen((value) => !value);
            }}
          >
            {["-translate-y-[3.5px]", "translate-y-[3.5px]"].map((apart, i) => (
              <span
                key={apart}
                aria-hidden
                className={cn(
                  "absolute top-1/2 left-1/2 -mt-px -ml-[9px] h-0.5 w-[18px] rounded-full bg-current transition-transform duration-300 ease-out motion-reduce:transition-none",
                  open ? (i ? "-rotate-45" : "rotate-45") : apart,
                )}
              />
            ))}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav-drawer"
        aria-label="Mobile"
        hidden={!open}
        data-fab-avoid
        className="nav-glass nav-sheet pointer-events-auto relative mx-auto mt-2 grid max-h-[calc(100svh-5rem)] max-w-xl grid-cols-2 gap-2 overflow-y-auto overscroll-contain rounded-[1.75rem] p-2.5 lg:hidden landscape:max-w-none landscape:grid-cols-4"
      >
        {navItems.map((item, i) => (
          <Link
            key={item.label}
            {...navLinkProps(item)}
            onClick={() => setOpen(false)}
            data-current={isCurrent(item, pathname) ? "" : undefined}
            style={{ "--i": i } as React.CSSProperties}
            className={cn(
              "nav-tile flex flex-col items-center justify-center gap-1 rounded-[1.125rem] px-2 py-2.5 text-base font-semibold",
              i === 0 && "col-span-2 flex-row gap-3 text-xl",
            )}
          >
            <NavIcon name={item.icon} canTurn={hasOpened} />
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
