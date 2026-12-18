import { Link } from "@tanstack/react-router";
import { company } from "@/lib/content";
import { SilkBackdrop } from "./SilkBackdrop";

const COMPANY_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Regulators", to: "/uae-regulators" },
  { label: "Insights", to: "/insights" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
] as const;

/* Minimal brand glyphs (24×24, currentColor) — no icon dependency. */
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5A2.49 2.49 0 1 1 0 3.5a2.49 2.49 0 0 1 4.98 0zM.4 8.2h4.2V23.5H.4V8.2zm7.1 0h4v2.1h.06c.56-1.06 1.93-2.18 3.97-2.18 4.25 0 5.03 2.8 5.03 6.44v8.94h-4.2v-7.93c0-1.9-.03-4.33-2.64-4.33-2.64 0-3.05 2.06-3.05 4.2v8.06H7.5V8.2z" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.46l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.34h2.04L6.49 3.24H4.3l13.31 17.25z" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
      <rect
        x="2.8"
        y="2.8"
        width="18.4"
        height="18.4"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" />
    </svg>
  );
}
function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  linkedin: <LinkedInIcon />,
  x: <XIcon />,
  instagram: <InstagramIcon />,
  youtube: <YouTubeIcon />,
} as const;

export type FooterSocialSettings = {
  social_linkedin?: string | null;
  social_x?: string | null;
  social_instagram?: string | null;
  social_youtube?: string | null;
} | null;

function isValidSocialHref(href: string | null | undefined): href is string {
  return typeof href === "string" && href.trim().startsWith("https://");
}

export function SiteFooter({ settings }: { settings?: FooterSocialSettings } = {}) {
  const cmsByIcon: Record<"linkedin" | "x" | "instagram" | "youtube", string | null | undefined> = {
    linkedin: settings?.social_linkedin,
    x: settings?.social_x,
    instagram: settings?.social_instagram,
    youtube: settings?.social_youtube,
  };
  const socials = company.socials
    .map((s) => ({
      ...s,
      href: isValidSocialHref(cmsByIcon[s.icon]) ? cmsByIcon[s.icon]! : s.href,
    }))
    .filter((s) => isValidSocialHref(s.href));

  return (
    <footer className="relative overflow-hidden bg-[#0A0E26] text-ink-foreground">
      <SilkBackdrop variant="dark" className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      {/* Legibility scrim — light enough that the gradient visibly breathes */}
      <div
        aria-hidden
        className="absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,14,38,0.42) 0%, rgba(10,14,38,0.16) 50%, rgba(10,14,38,0.6) 100%)",
        }}
      />
      {/* One warm accent glow, low right — brand amber, barely there */}
      <div
        aria-hidden
        className="absolute -right-32 bottom-24 z-[1] h-[420px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(245,179,53,0.16), rgba(38,50,124,0.12) 60%, transparent)",
          filter: "blur(24px)",
        }}
      />

      <div className="container-x relative z-10 pb-s4 pt-s6 lg:pb-s5 lg:pt-s7">
        {/* Tagline + socials stacked above the single CTA */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <p className="display max-w-md text-2xl leading-snug lg:col-span-7 lg:text-3xl">
            {company.plainIntro}
          </p>
          <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:items-end">
            {socials.length > 0 && (
              <ul className="flex gap-3" aria-label="Social media">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      aria-label={s.label}
                      className="flex size-11 items-center justify-center rounded-full border border-ink-border text-ink-muted transition-colors duration-200 hover:border-signal hover:text-signal motion-reduce:transition-none"
                    >
                      {SOCIAL_ICONS[s.icon]}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/contact" className="btn btn-signal">
              Book a consultation
            </Link>
          </div>
        </div>

        {/* Link columns */}
        <div className="mt-s5 grid gap-10 sm:grid-cols-2 lg:mt-s6 lg:grid-cols-12 lg:gap-12">
          <nav className="lg:col-span-7" aria-label="Company">
            <p className="mb-3 text-sm text-ink-muted">Company</p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-0.5 text-sm">
              {COMPANY_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="link-underline inline-flex min-h-[44px] items-center text-ink-muted hover:text-ink-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-5">
            <p className="mb-3 text-sm text-ink-muted">Direct contact</p>
            <address className="space-y-0.5 text-sm not-italic leading-relaxed text-ink-muted">
              <p>
                <a
                  className="link-underline inline-flex min-h-[44px] items-center hover:text-ink-foreground"
                  href={`mailto:${company.email}`}
                >
                  {company.email}
                </a>
              </p>
              {company.phones.map((p) => (
                <p key={p.href}>
                  <a
                    className="link-underline inline-flex min-h-[44px] items-center hover:text-ink-foreground"
                    href={`tel:${p.href}`}
                  >
                    {p.label}
                  </a>
                </p>
              ))}
              <p className="py-2">{company.location}</p>
              <p>
                <a
                  className="link-underline inline-flex min-h-[44px] items-center hover:text-ink-foreground"
                  href={company.url}
                >
                  mentamark.com
                </a>
              </p>
            </address>
          </div>
        </div>

        {/* Giant 3D-glass wordmark — same glass-glyph language as the globe */}
        <p
          className="footer-wordmark mt-s5 select-none text-center text-[clamp(2.75rem,13vw,12rem)] lg:mt-s6"
          aria-hidden
        >
          Méntämark
        </p>
      </div>

      {/* Slim hairline-bordered bottom legal bar — includes mobile clearance above fixed bottom FABs */}
      <div className="container-x relative z-10 border-t border-white/10 pb-24 pt-5 text-xs text-ink-muted sm:pb-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {company.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <button
              type="button"
              onClick={() => {
                const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
              }}
              className="link-underline inline-flex min-h-[44px] items-center text-ink-muted transition-colors hover:text-[#F5B335] md:hidden"
            >
              Back to top
            </button>
            <Link
              to="/privacy"
              className="link-underline inline-flex min-h-[44px] items-center text-ink-muted transition-colors hover:text-[#F5B335]"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="link-underline inline-flex min-h-[44px] items-center text-ink-muted transition-colors hover:text-[#F5B335]"
            >
              Terms &amp; Conditions
            </Link>
            <span className="inline-flex items-center gap-1 text-ink-muted/80">
              <span>Powered by</span>
              <a
                href="https://algoplusit.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline inline-flex min-h-[44px] items-center text-ink-muted hover:text-[#F5B335]"
              >
                www.algoplusit.com
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
