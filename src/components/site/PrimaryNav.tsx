import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { NavIcon } from "./NavIcon";
import { isCurrent, navItems, navLinkProps } from "./nav-items";

/** Moves the glass drop under a link. The edge facing the way it travels arrives first. */
function placeDrop(nav: HTMLElement, link: HTMLElement | null) {
  if (!link) {
    nav.removeAttribute("data-drop");
    return;
  }
  const left = link.offsetLeft;
  const right = nav.offsetWidth - left - link.offsetWidth;
  const isShown = nav.hasAttribute("data-drop");
  const set = (l: number, r: number) => {
    nav.style.setProperty("--drop-l", `${l}px`);
    nav.style.setProperty("--drop-r", `${r}px`);
  };
  if (!isShown) {
    // A new drop forms as a bead in the middle of the link, then spreads.
    const half = link.offsetWidth / 2;
    nav.setAttribute("data-dir", "still");
    set(left + half, right + half);
    nav.getBoundingClientRect();
  }
  const previous = parseFloat(nav.style.getPropertyValue("--drop-l")) || 0;
  nav.setAttribute("data-dir", left >= previous ? "right" : "left");
  set(left, right);
  nav.setAttribute("data-drop", "");
}

/** Desktop links: 3D icon over label, with one glass drop shared between them. */
export function PrimaryNav({ pathname }: { pathname: string }) {
  const ref = useRef<HTMLElement>(null);
  const [canTurn, setCanTurn] = useState(false);

  const rest = useCallback(() => {
    if (ref.current) placeDrop(ref.current, ref.current.querySelector("[data-current]"));
  }, []);
  const follow = (target: EventTarget) => {
    const link = (target as HTMLElement).closest("a");
    if (ref.current && link) placeDrop(ref.current, link);
  };

  useEffect(() => {
    rest();
    window.addEventListener("resize", rest, { passive: true });
    return () => window.removeEventListener("resize", rest);
  }, [rest, pathname]);

  return (
    <nav
      ref={ref}
      aria-label="Primary"
      className="nav-links relative hidden h-full lg:flex"
      onPointerEnter={() => setCanTurn(true)}
      onPointerOver={(event) => follow(event.target)}
      onPointerLeave={rest}
      onFocus={(event) => {
        setCanTurn(true);
        follow(event.target);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) rest();
      }}
    >
      <span aria-hidden className="nav-drop" />
      {navItems.map((item) => (
        <Link
          key={item.label}
          {...navLinkProps(item)}
          data-current={isCurrent(item, pathname) ? "" : undefined}
          className="nav-link relative flex w-[4.75rem] flex-col items-center justify-center text-xs/4 font-medium whitespace-nowrap text-white xl:w-24"
        >
          <NavIcon name={item.icon} canTurn={canTurn} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
