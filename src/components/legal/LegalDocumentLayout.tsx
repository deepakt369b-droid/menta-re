import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { HairlineDraw, MaskedLineReveal } from "@/components/site/MotionPrimitives";
import { PageHero } from "@/components/site/PageHero";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";

export interface LegalSubsection {
  heading: string;
  body: readonly string[];
}

export interface LegalSectionSpec {
  id: string;
  heading: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  subsections?: readonly LegalSubsection[];
  callout?: {
    label: string;
    body: string;
    note?: string;
  };
}

interface LegalDocumentLayoutProps {
  breadcrumbLabel: string;
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  lead: string;
  lastUpdated: string;
  navAriaLabel: string;
  sections: readonly LegalSectionSpec[];
  crossLink: {
    heading: string;
    description: string;
    label: string;
    to: "/privacy" | "/terms";
  };
  footerMeta?: ReactNode;
}

export function LegalDocumentLayout({
  breadcrumbLabel,
  eyebrow,
  titlePrefix,
  titleAccent,
  lead,
  lastUpdated,
  navAriaLabel,
  sections,
  crossLink,
  footerMeta,
}: LegalDocumentLayoutProps) {
  return (
    <div className="overflow-x-clip">
      <PageHero
        eyebrow={breadcrumbLabel}
        label={eyebrow}
        tone="ink"
        title={
          <>
            <MaskedLineReveal className="text-white">{titlePrefix}</MaskedLineReveal>{" "}
            <MaskedLineReveal delayMs={90} className="italic text-[#F5B335]">
              {titleAccent}
            </MaskedLineReveal>
          </>
        }
        footer={
          <p className="mt-8 border-t border-white/12 pt-5 font-jakarta text-xs text-[#CBD5E1]">
            Last updated: {lastUpdated}
          </p>
        }
      >
        {lead}
      </PageHero>

      <section className="relative overflow-x-clip bg-[#F6F8FC] py-14 lg:py-20">
        <SilkBackdrop
          variant="light"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />

        <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
          {/* Quick-jump section index (sticky on desktop, clean stacked list on mobile) */}
          <aside className="lg:col-span-4">
            <div className="border-l-2 border-[#F5B335] pl-5 lg:sticky lg:top-28">
              <p className="font-jakarta text-xs font-semibold text-[#1E2A68]">Contents</p>
              <nav aria-label={navAriaLabel} className="mt-3 flex flex-col gap-0.5">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="inline-flex min-h-[44px] items-center py-1 font-jakarta text-sm text-[#475569] transition-colors hover:text-[#0C1440] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2A68]"
                  >
                    {section.heading}
                  </a>
                ))}
              </nav>
              <p className="mt-5 font-jakarta text-xs text-[#64748B]">
                Last updated: {lastUpdated}
              </p>
            </div>
          </aside>

          {/* Editorial legal prose measure (<= 780px) */}
          <div className="max-w-[780px] lg:col-span-8">
            <div className="rounded-[16px] border border-[#CBD5E1]/90 bg-white/[0.94] p-7 shadow-[0_18px_42px_-24px_rgba(12,20,64,0.2)] backdrop-blur-sm sm:p-10">
              {sections.map((section, idx) => (
                <article
                  key={section.id}
                  id={section.id}
                  className={idx === 0 ? "scroll-mt-28 pb-8" : "scroll-mt-28 py-8"}
                >
                  {idx > 0 && <HairlineDraw className="-mt-8 mb-8 bg-[#E2E8F0]" />}

                  <h2 className="font-editorial text-balance text-2xl font-semibold text-[#0C1440]">
                    {section.heading}
                  </h2>

                  {section.callout && (
                    <div className="mt-5 rounded-[12px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-[#F8FAFC] p-5 sm:p-6">
                      <p className="font-jakarta text-xs font-semibold text-[#1E2A68]">
                        {section.callout.label}
                      </p>
                      <p className="mt-2.5 text-pretty font-jakarta text-[15px] font-medium leading-[1.7] text-[#0C1440]">
                        {section.callout.body}
                      </p>
                      {section.callout.note && (
                        <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-pretty font-jakarta text-xs italic leading-relaxed text-[#475569]">
                          {section.callout.note}
                        </p>
                      )}
                    </div>
                  )}

                  {section.paragraphs?.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 48)}
                      className="mt-4 text-pretty font-jakarta text-[15.5px] leading-[1.75] text-[#334155]"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-4 space-y-2.5">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet.slice(0, 48)}
                          className="flex items-start gap-3 text-pretty font-jakarta text-[15px] leading-[1.7] text-[#334155]"
                        >
                          <span
                            aria-hidden
                            className="mt-2.5 h-[2px] w-3 shrink-0 bg-[#F5B335]"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.subsections?.map((sub) => (
                    <div key={sub.heading} className="mt-6">
                      <h3 className="font-editorial text-lg font-semibold text-[#0C1440]">
                        {sub.heading}
                      </h3>
                      {sub.body.map((paragraph) => (
                        <p
                          key={paragraph.slice(0, 48)}
                          className="mt-2 text-pretty font-jakarta text-[15px] leading-[1.75] text-[#334155]"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  ))}
                </article>
              ))}

              {footerMeta}
            </div>

            {/* Clean cross-link & consultation bridge */}
            <aside className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[14px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-white/95 p-7 sm:flex-row sm:items-center lg:p-8">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#0C1440]">
                  {crossLink.heading}
                </h2>
                <p className="mt-1.5 text-pretty font-jakarta text-sm text-[#475569]">
                  {crossLink.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={crossLink.to}
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-jakarta text-sm font-semibold text-[#1E2A68] underline decoration-[#F5B335] decoration-2 underline-offset-4 hover:text-[#0C1440]"
                >
                  <span>{crossLink.label}</span>
                  <ArrowUpRight size={15} aria-hidden />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[46px] shrink-0 -skew-x-[14deg] items-center rounded-[3px] bg-[#0C1440] px-6 text-white transition-colors hover:bg-[#1E2A68]"
                >
                  <span className="flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
                    Contact us
                    <ArrowUpRight size={15} aria-hidden />
                  </span>
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
