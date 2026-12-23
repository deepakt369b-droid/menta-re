import { useEffect, useState } from "react";
import { TeamScene } from "@/components/scenes/TeamScene";
import { faqs, testimonials } from "@/lib/content";
import { listTeam } from "@/lib/public.functions";
import { mergeCmsTeamProfiles, type CmsTeamInput } from "@/lib/team";
import { cn } from "@/lib/utils";
import { PageCta } from "./PageCta";
import { SectionHead, WordReveal } from "./PageHero";

export function TeamGrid() {
  const [cmsRows, setCmsRows] = useState<readonly CmsTeamInput[]>([]);

  useEffect(() => {
    let cancelled = false;
    listTeam()
      .then((rows) => {
        if (cancelled) return;
        setCmsRows(rows as readonly CmsTeamInput[]);
      })
      .catch(() => {
        // Keep canonical team profiles when offline/unseeded
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const profiles = mergeCmsTeamProfiles(cmsRows);

  return <TeamScene profiles={profiles} />;
}

// Testimonials — renders only approved, real quotes
export function Testimonials() {
  const approved = testimonials.filter((t) => t.approved);
  if (approved.length === 0) return null;
  return (
    <section className="bg-background" aria-label="Client testimonials">
      <div className="container-x py-s8 lg:py-s10">
        <SectionHead title={<WordReveal text="What clients say" />} />
        <ul className="grid gap-12 lg:grid-cols-3">
          {approved.map((t) => (
            <li key={t.name} data-reveal>
              <blockquote className="text-xl font-normal leading-snug lg:text-2xl">
                “{t.quote}”
              </blockquote>
              <p className="mt-6 font-medium">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.org}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="bg-background">
      <div className="container-x pt-s6 lg:pt-s7 pb-s5 lg:pb-s6">
        <SectionHead title={<WordReveal text="Frequently asked questions" />} />
        <ol>
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <li key={faq.q} className="py-2" data-reveal>
                <button
                  onClick={() => setOpen((v) => (v === i ? null : i))}
                  aria-expanded={isOpen}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                >
                  <p className="text-xl font-normal lg:text-2xl">{faq.q}</p>
                  <svg
                    viewBox="0 0 18 18"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden
                    className={cn(
                      "shrink-0 text-brand-deep transition-transform duration-200 ease-out motion-reduce:transition-none",
                      isOpen && "rotate-45",
                    )}
                  >
                    <path d="M9 2v14M2 9h14" />
                  </svg>
                </button>
                {isOpen && (
                  <p className="max-w-2xl pb-6 leading-relaxed text-muted-foreground">{faq.a}</p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function CTABand() {
  return (
    <PageCta title="Let's build compliance that stands up to scrutiny">
      Talk to us about your next inspection, risk assessment, audit or compliance programme.
    </PageCta>
  );
}
