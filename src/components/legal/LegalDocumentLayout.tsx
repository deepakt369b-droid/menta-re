import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { HairlineDraw } from "@/components/site/MotionPrimitives";
import { PageHero } from "@/components/site/PageHero";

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
  title: string;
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
  title,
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
        crumb={breadcrumbLabel}
        title={title}
        footer={<p className="mt-6 text-white/85">Last updated: {lastUpdated}</p>}
      >
        {lead}
      </PageHero>

      <section className="bg-background py-16 lg:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Quick-jump section index (sticky on desktop, clean stacked list on mobile) */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="font-jakarta text-xl font-bold text-brand">Contents</p>
              <nav aria-label={navAriaLabel} className="mt-3 flex flex-col gap-0.5">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="inline-flex min-h-[44px] items-center py-1 font-jakarta text-sm text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                  >
                    {section.heading}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Editorial legal prose measure (<= 780px) */}
          <div className="max-w-[780px] lg:col-span-8">
            <div>
              {sections.map((section, idx) => (
                <article
                  key={section.id}
                  id={section.id}
                  className={idx === 0 ? "scroll-mt-28 pb-8" : "scroll-mt-28 py-8"}
                >
                  {idx > 0 && <HairlineDraw className="-mt-8 mb-8 bg-border" />}

                  <h2 className="font-jakarta text-balance text-2xl font-bold text-brand">
                    {section.heading}
                  </h2>

                  {section.callout && (
                    <div className="mt-5 bg-secondary p-6 sm:p-8">
                      <p className="font-jakarta text-xs font-semibold text-brand-deep">
                        {section.callout.label}
                      </p>
                      <p className="mt-2.5 text-pretty font-jakarta text-[15px] font-medium leading-[1.7] text-brand">
                        {section.callout.body}
                      </p>
                      {section.callout.note && (
                        <p className="mt-3 border-t border-border pt-3 text-pretty font-jakarta text-xs leading-relaxed text-muted-foreground">
                          {section.callout.note}
                        </p>
                      )}
                    </div>
                  )}

                  {section.paragraphs?.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 48)}
                      className="mt-4 text-pretty font-jakarta text-[15.5px] leading-[1.75] text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-4 space-y-2.5">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet.slice(0, 48)}
                          className="ml-5 list-disc text-pretty font-jakarta text-[15px] leading-[1.7] text-muted-foreground"
                        >
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.subsections?.map((sub) => (
                    <div key={sub.heading} className="mt-6">
                      <h3 className="font-jakarta text-lg font-bold text-brand">{sub.heading}</h3>
                      {sub.body.map((paragraph) => (
                        <p
                          key={paragraph.slice(0, 48)}
                          className="mt-2 text-pretty font-jakarta text-[15px] leading-[1.75] text-muted-foreground"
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
            <aside className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-border pt-10 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-jakarta text-xl font-bold text-brand">{crossLink.heading}</h2>
                <p className="mt-1.5 text-pretty font-jakarta text-sm text-muted-foreground">
                  {crossLink.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={crossLink.to}
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-jakarta text-sm font-semibold text-brand-deep underline decoration-signal decoration-2 underline-offset-4 hover:text-brand"
                >
                  <span>{crossLink.label}</span>
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[46px] shrink-0 items-center rounded-[3px] bg-brand px-6 text-white transition-colors hover:bg-brand-deep"
                >
                  <span className="flex items-center gap-2 font-jakarta text-sm font-semibold">
                    Contact us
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
