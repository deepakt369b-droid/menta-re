import { Link, useRouterState } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

const nav = [
  { to: "/", label: "Home", exact: true },
  { to: "/services", label: "Services", exact: false },
  { to: "/uae-regulators", label: "Regulators", exact: false },
  { to: "/about", label: "About", exact: false },
  { to: "/insights", label: "Insights", exact: false },
  { to: "/gallery", label: "Gallery", exact: false },
  { to: "/contact", label: "Contact", exact: false },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const navContainerRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  // Close mobile drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Entrance & reduced-motion detection (client-only)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    setMounted(true);

    const onMotionChange = (e?: MediaQueryListEvent) =>
      setReducedMotion(e?.matches ?? mq.matches);
    mq.addEventListener("change", onMotionChange);
    return () => mq.removeEventListener("change", onMotionChange);
  }, []);

  // Scroll elevation
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile drawer when switching to desktop
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Body scroll lock when mobile drawer is open
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const activeRoute =
    nav.find((item) =>
      item.exact ? pathname === item.to : pathname.startsWith(item.to),
    )?.to ?? null;

  const targetPath = hoveredPath ?? activeRoute;

  const updateIndicator = useCallback(() => {
    const container = navContainerRef.current;
    if (!container || !targetPath) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const linkEl = linkRefs.current[targetPath];
    if (!linkEl) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    setIndicator({
      left: linkEl.offsetLeft,
      width: linkEl.offsetWidth,
      visible: true,
    });
  }, [targetPath]);

  useEffect(() => {
    updateIndicator();
    const container = navContainerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => updateIndicator());
    ro.observe(container);
    return () => ro.disconnect();
  }, [updateIndicator]);

  const wingEntranceStyle: React.CSSProperties =
    reducedMotion || mounted
      ? {
          transform: "skewX(-18deg) translateX(0)",
          opacity: 1,
          transition: reducedMotion
            ? undefined
            : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)",
        }
      : {
          transform: "skewX(-18deg) translateX(-12px)",
          opacity: 0,
        };

  const barEntranceStyle: React.CSSProperties =
    reducedMotion || mounted
      ? {
          transform: "skewX(-18deg) translateX(0)",
          opacity: 1,
          transition: reducedMotion
            ? undefined
            : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)",
        }
      : {
          transform: "skewX(-18deg) translateX(12px)",
          opacity: 0,
        };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 overflow-x-clip transition-[padding,filter] duration-300 ${
        scrolled
          ? "pt-2 drop-shadow-[0_14px_28px_rgba(7,14,46,0.38)]"
          : "pt-2.5 lg:pt-3.5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-stretch px-3 sm:px-6 lg:px-8">
        {/* 1. Brand Logo Wing (Left Slanted Parallelogram) */}
        <div
          style={{
            ...wingEntranceStyle,
            background:
              "linear-gradient(135deg, #1E337D 0%, #0D1847 58%, #070E2E 100%)",
            borderTop: "1px solid rgba(255, 255, 255, 0.22)",
          }}
          className="relative z-10 flex shrink-0 items-center px-5 py-2.5 shadow-[0_8px_20px_rgba(7,14,46,0.32)] lg:px-7 lg:py-3"
        >
          <Link
            to="/"
            onClick={() => setOpen(false)}
            style={{ transform: "skewX(18deg)" }}
            className="block whitespace-nowrap text-lg font-bold tracking-tight text-white lg:text-[1.15rem]"
          >
            Méntämark
          </Link>
        </div>

        {/* 2. Interlocking Metallic Silver Frame & Main Navy Bar */}
        <div
          style={{
            ...barEntranceStyle,
            background:
              "linear-gradient(180deg, #E5E9F0 0%, #B8C2D1 50%, #9BA6B8 100%)",
          }}
          className="-ml-1.5 flex min-w-0 flex-1 items-stretch py-[3px] pl-[9px] pr-0 shadow-[0_8px_24px_rgba(7,14,46,0.28)]"
        >
          <div
            style={{
              background:
                "linear-gradient(90deg, #162566 0%, #0E1A4D 55%, #091136 100%)",
            }}
            className="flex min-w-0 flex-1 items-center justify-end px-3 lg:justify-between lg:px-6"
          >
            {/* Desktop Navigation Links */}
            <nav
              aria-label="Primary"
              className="hidden items-center lg:flex"
              style={{ transform: "skewX(18deg)" }}
            >
              <div
                ref={navContainerRef}
                className="relative flex items-center gap-1 xl:gap-2"
                onMouseLeave={() => setHoveredPath(null)}
              >
                {/* Gliding Warm-Gold Underline Bar */}
                <span
                  aria-hidden
                  style={{
                    height: "2.5px",
                    background: "#F5B335",
                    width: `${indicator.width}px`,
                    transform: `translateX(${indicator.left}px) skewX(-18deg)`,
                    opacity: indicator.visible ? 1 : 0,
                    transition: reducedMotion
                      ? "none"
                      : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease",
                  }}
                  className="pointer-events-none absolute -bottom-1 left-0 will-change-transform"
                />

                {nav.map((item) => {
                  const isActive = item.exact
                    ? pathname === item.to
                    : pathname.startsWith(item.to);

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      {...(item.exact ? { activeOptions: { exact: true } } : {})}
                      ref={(el) => {
                        linkRefs.current[item.to] = el;
                      }}
                      onMouseEnter={() => setHoveredPath(item.to)}
                      className={`group relative whitespace-nowrap px-2.5 py-2 text-sm font-medium transition-colors duration-200 xl:px-3 ${
                        isActive
                          ? "text-white"
                          : "text-[#CBD5E1] hover:text-white"
                      }`}
                    >
                      {/* Subtle slanted hover pill */}
                      <span
                        aria-hidden
                        style={{ transform: "skewX(-18deg)" }}
                        className="pointer-events-none absolute inset-0 rounded-[2px] bg-white/0 transition-colors duration-200 group-hover:bg-white/[0.08]"
                      />
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </nav>

            {/* Desktop Right CTA Button */}
            <div
              className="hidden items-center lg:flex"
              style={{ transform: "skewX(18deg)" }}
            >
              <Link
                to="/contact"
                style={{ transform: "skewX(-18deg)" }}
                className="group relative overflow-hidden bg-[#F5B335] px-6 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors duration-200 hover:bg-[#E5A424]"
              >
                {/* Diagonal metallic sheen sweep on hover */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-[350%]"
                />
                <span
                  style={{ transform: "skewX(18deg)" }}
                  className="relative z-10 block whitespace-nowrap"
                >
                  Book a consultation
                </span>
              </Link>
            </div>

            {/* Mobile Menu / Close Button */}
            <div
              className="flex items-center lg:hidden"
              style={{ transform: "skewX(18deg)" }}
            >
              <button
                type="button"
                className="relative flex h-11 w-11 items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B335]"
                aria-expanded={open}
                aria-controls="mobile-nav-drawer"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((v) => !v)}
              >
                <span className="sr-only">
                  {open ? "Close menu" : "Open menu"}
                </span>
                <div className="flex h-4 w-5 flex-col justify-between">
                  <span
                    className={`block h-0.5 w-full bg-current transition-transform duration-200 ${
                      open ? "translate-y-[7px] rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`block h-0.5 w-full bg-current transition-opacity duration-200 ${
                      open ? "opacity-0" : "opacity-100"
                    }`}
                  />
                  <span
                    className={`block h-0.5 w-full bg-current transition-transform duration-200 ${
                      open ? "-translate-y-[7px] -rotate-45" : ""
                    }`}
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {open && (
        <div className="fixed inset-0 top-[62px] z-40 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 top-[62px] bg-[#03061A]/75 backdrop-blur-[2px]"
            aria-hidden
            onClick={() => setOpen(false)}
          />

          {/* Drawer Card */}
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile"
            className="relative z-10 mx-3 mt-2 flex max-h-[calc(100dvh-5rem)] flex-col overflow-y-auto overscroll-contain border border-l-2 border-t-2 border-white/15 border-l-[#CBD5E1] border-t-[#CBD5E1] bg-[#0B143D] p-4 shadow-[0_24px_56px_-8px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.04)] scrollbar-y"
          >
            <div className="flex flex-col divide-y divide-white/10">
              {nav.map((item) => {
                const isActive = item.exact
                  ? pathname === item.to
                  : pathname.startsWith(item.to);

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    {...(item.exact ? { activeOptions: { exact: true } } : {})}
                    onClick={() => setOpen(false)}
                    className={`relative flex min-h-[48px] items-center pl-4 pr-3 text-base font-medium transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-[#CBD5E1] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden
                        className="absolute inset-y-2 left-0 w-[3px] bg-[#F5B335]"
                      />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 pt-2">
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                style={{ transform: "skewX(-18deg)" }}
                className="flex min-h-[48px] w-full items-center justify-center bg-[#F5B335] px-6 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#E5A424]"
              >
                <span style={{ transform: "skewX(18deg)" }}>
                  Book a consultation
                </span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
