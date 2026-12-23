export type NavIconName =
  | "services"
  | "industries"
  | "regulators"
  | "about"
  | "insights"
  | "gallery"
  | "contact"
  | "calendar";

export type NavItem = { label: string; to: string; hash?: string; icon: NavIconName };

export const navItems: readonly NavItem[] = [
  { label: "Services", to: "/services", icon: "services" },
  { label: "Industries", to: "/", hash: "industries", icon: "industries" },
  { label: "Regulators", to: "/uae-regulators", icon: "regulators" },
  { label: "About", to: "/about", icon: "about" },
  { label: "Insights", to: "/insights", icon: "insights" },
  { label: "Gallery", to: "/gallery", icon: "gallery" },
  { label: "Contact", to: "/contact", icon: "contact" },
];

/** A hash link is a place on the home page, never the current page. */
export const isCurrent = (item: NavItem, pathname: string) =>
  !item.hash && pathname.startsWith(item.to);

export const navLinkProps = (item: NavItem) =>
  item.hash
    ? { to: item.to, hash: item.hash, activeOptions: { includeHash: true } }
    : { to: item.to };
