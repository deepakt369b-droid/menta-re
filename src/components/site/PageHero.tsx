import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";

type HeroTone = "paper" | "ink" | "brand";

/**
 * Inner-page hero in the Royal Navy Editorial system.
 * Dark tones carry the shared SilkShaderCanvas gradient behind the content.
 */
export function PageHero({
  eyebrow,
  title,
  children,
  tone = "paper",
  parent,
  facts,
  label,
  footer,
  backdrop,
}: {
  /** Eyebrow text, when it should differ from the breadcrumb name. */
  label?: string;
  /** Optional full-width row under the headline. */
  footer?: ReactNode;
  /** Optional decorative layer rendered behind the content (needs z-0 and absolute inset-0). */
  backdrop?: ReactNode;
  /** Current page name, shown as the last breadcrumb. */
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  tone?: HeroTone;
  /** Optional parent section, linked between Home and the current page. */
  parent?: { label: string; to: string };
  /** Optional short facts, each a value and one line. */
  facts?: { value: string; label: string }[];
}) {
  const dark = tone !== "paper";
  const muted = dark ? "text-[#CBD5E1]" : "text-[#475569]";
  const surface = dark
    ? "bg-[#0C1440] text-white border-b border-white/10"
    : "bg-[#F8FAFC] text-[#0C1440] border-b border-[#E2E8F0]";

  return (
    <section
      className={`${surface} relative overflow-x-clip pb-14 pt-28 sm:pt-32 lg:pb-16 lg:pt-36`}
    >
      {backdrop}
      {dark && (
        <>
          <SilkShaderCanvas
            variant="dark"
            desktopOnly
            slotId="page-hero-silk"
            slotPriority={60}
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(62%_100%_at_18%_50%,rgba(9,14,46,0.44),transparent_72%),linear-gradient(180deg,rgba(9,14,46,0.28)_0%,transparent_45%,rgba(9,14,46,0.56)_100%)]"
          />
        </>
      )}
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <nav aria-label="Breadcrumb" className={`font-jakarta text-xs ${muted}`}>
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <Link
                to="/"
                className="transition-colors hover:text-white"
                activeOptions={{ exact: true }}
              >
                Home
              </Link>
            </li>
            {parent && (
              <>
                <li aria-hidden>/</li>
                <li>
                  <Link
                    to={parent.to}
                    className="transition-colors hover:text-white"
                  >
                    {parent.label}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden>/</li>
            <li
              aria-current="page"
              className={`min-w-0 max-w-[260px] truncate sm:max-w-[420px] ${dark ? "font-medium text-[#F5B335]" : "font-medium text-[#1E2A68]"}`}
            >
              {eyebrow}
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p
                className={`font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] ${
                  dark ? "text-[#F5B335]" : "text-[#1E2A68]"
                }`}
              >
                {label ?? eyebrow}
              </p>
            </div>
            <h1 className="font-editorial text-[clamp(2.25rem,4.2vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-balance">
              {typeof title === "string" ? <WordReveal text={title} intro /> : title}
            </h1>
          </div>

          {children && (
            <div className="lg:col-span-5">
              <p className={`font-jakarta text-[15.5px] leading-relaxed ${muted}`}>
                {children}
              </p>
            </div>
          )}
        </div>

        {footer}

        {facts && facts.length > 0 && (
          <dl
            className={`mt-10 grid gap-6 border-t pt-6 sm:grid-cols-3 ${
              dark ? "border-white/12" : "border-[#E2E8F0]"
            }`}
          >
            {facts.map((f) => (
              <div key={f.label}>
                <dt
                  className={`font-editorial text-2xl font-semibold tabular-nums leading-none lg:text-3xl ${
                    dark ? "text-[#F5B335]" : "text-[#0C1440]"
                  }`}
                >
                  {f.value}
                </dt>
                <dd className={`font-jakarta mt-2 max-w-xs text-sm leading-relaxed ${muted}`}>
                  {f.label}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  invert,
}: {
  eyebrow: string;
  title: ReactNode;
  invert?: boolean;
}) {
  return (
    <div className="mb-12 grid gap-6 lg:grid-cols-12" data-reveal>
      <div className="lg:col-span-3">
        {eyebrow && (
          <p className={`doc-ref ${invert ? "text-signal" : "text-primary"}`}>{eyebrow}</p>
        )}
      </div>
      <h2 className="display text-4xl lg:col-span-8 lg:text-5xl">
        {typeof title === "string" ? <WordReveal text={title} /> : title}
      </h2>
    </div>
  );
}

/** Splits a headline into words that brighten one by one while scrolling (data-words); `intro` plays on load instead. */
export function WordReveal({ text, intro }: { text: string; intro?: boolean }) {
  return (
    <span data-words={intro ? "intro" : ""} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden data-word className="inline-block">
          {w}
          {"\u00a0"}
        </span>
      ))}
    </span>
  );
}
