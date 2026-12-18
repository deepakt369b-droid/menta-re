import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { ProfileFlipCarousel } from "@/components/team/ProfileFlipCarousel";
import { faqs, testimonials } from "@/lib/content";
import { listTeam } from "@/lib/public.functions";
import { mergeCmsTeamProfiles, type CmsTeamInput } from "@/lib/team";
import { cn } from "@/lib/utils";
import { SectionHead, WordReveal } from "./PageHero";
import { SilkBackdrop } from "./SilkBackdrop";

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

  return (
    <div className="bg-background">
      <ProfileFlipCarousel profiles={profiles} showAboutLink />
    </div>
  );
}

// Testimonials — renders only approved, real quotes
export function Testimonials() {
  const approved = testimonials.filter((t) => t.approved);
  if (approved.length === 0) return null;
  return (
    <section className="bg-background" aria-label="Client testimonials">
      <div className="container-x py-s8 lg:py-s10">
        <SectionHead eyebrow="" title={<WordReveal text="What clients say." />} />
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
        <SectionHead eyebrow="" title={<WordReveal text="Frequently asked questions." />} />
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
                      "shrink-0 text-[#1E2A68] transition-transform duration-200 ease-out motion-reduce:transition-none",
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
    <section className="relative overflow-x-clip border-t border-[#E2E8F0] bg-[#F6F8FC] py-14 text-[#0C1440] lg:py-20">
      <SilkBackdrop
        variant="light"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-8 rounded-[16px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-white/95 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
          <div className="lg:col-span-8" data-reveal>
            <p className="font-jakarta text-xs font-semibold text-[#9A6807]">Advisory consultation</p>
            <h2 className="mt-2 font-editorial max-w-3xl text-[clamp(1.85rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]">
              Let&apos;s build compliance that{" "}
              <span className="italic text-[#1E2A68]">stands up to scrutiny.</span>
            </h2>
            <p className="font-jakarta mt-3 max-w-xl text-[15px] leading-[1.65] text-[#475569]">
              Talk to us about your next inspection, risk assessment, audit or compliance programme.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right" data-reveal data-fab-avoid>
            <Link
              to="/contact"
              className="group flex min-h-[48px] w-full -skew-x-[14deg] items-center justify-center rounded-[4px] sm:inline-flex sm:w-auto bg-[#F5B335] px-7 py-3.5 text-[#0C1440] transition-colors hover:bg-[#E5A424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1440]"
            >
              <span className="flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
                Book a consultation
                <ArrowUpRight size={16} aria-hidden />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
