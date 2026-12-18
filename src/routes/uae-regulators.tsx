import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { CinematicRegulatorBands } from "@/components/regulatory/CinematicRegulatorBands";
import { MaskedLineReveal, StaggerReveal } from "@/components/site/MotionPrimitives";
import { PageHero } from "@/components/site/PageHero";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SITE_URL, regulatoryPage } from "@/lib/content";
import { pageMeta, serializeJsonLd } from "@/lib/seo";

const DESCRIPTION =
  "How CBUAE, CMA, DFSA, FSRA, VARA, the Ministry of Economy, the Ministry of Justice, the UAE FIU and the EOCN supervise regulated businesses in the UAE.";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "UAE Regulators",
      item: `${SITE_URL}/uae-regulators`,
    },
  ],
};

export const Route = createFileRoute("/uae-regulators")({
  head: () => ({
    meta: pageMeta("UAE Regulators & AML/CFT Supervisors | Méntämark", DESCRIPTION, {
      image: `${SITE_URL}/images/og/og-regulators.jpg`,
      imageAlt: "UAE Regulatory Landscape — CBUAE, CMA, DFSA, FSRA, VARA, MOE, MOJ, FIU & EOCN",
    }),
    links: [{ rel: "canonical", href: `${SITE_URL}/uae-regulators` }],
    scripts: [
      {
        type: "application/ld+json",
        children: serializeJsonLd({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "UAE Regulatory Landscape",
          url: `${SITE_URL}/uae-regulators`,
          description: DESCRIPTION,
        }),
      },
      {
        type: "application/ld+json",
        children: serializeJsonLd(breadcrumbLd),
      },
    ],
  }),
  component: UaeRegulatorsPage,
});

function UaeRegulatorsPage() {
  return (
    <div className="overflow-x-clip">
      <PageHero
        tone="ink"
        eyebrow="Regulators"
        label="UAE Regulatory Landscape"
        title={
          <>
            <MaskedLineReveal className="text-white">Multiple regulators,</MaskedLineReveal>{" "}
            <MaskedLineReveal delayMs={90} className="italic text-[#F5B335]">
              one compliance framework.
            </MaskedLineReveal>
          </>
        }
      >
        {regulatoryPage.lead}
      </PageHero>

      <section aria-label="Supervisory bands and regulated sectors">
        <CinematicRegulatorBands mode="full" />
      </section>

      <section
        aria-labelledby="regulator-bridge-heading"
        className="relative overflow-x-clip bg-[#F6F8FC] py-16 lg:py-20"
      >
        <SilkBackdrop
          variant="light"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
          <StaggerReveal className="flex flex-col justify-between gap-8 rounded-[14px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-white/90 p-7 lg:flex-row lg:items-center lg:p-10">
            <div className="max-w-3xl">
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A6807]">
                Unified Supervisory Alignment
              </p>
              <h2
                id="regulator-bridge-heading"
                className="mt-2 font-editorial text-pretty text-2xl font-semibold leading-snug text-[#0C1440] lg:text-[28px]"
              >
                {regulatoryPage.bridge}
              </h2>
            </div>

            <Link
              to="/contact"
              className="group relative inline-flex min-h-[48px] shrink-0 -skew-x-[14deg] items-center justify-center overflow-hidden rounded-[3px] bg-[#0C1440] px-7 text-white outline-none transition-[background-color,scale] duration-150 ease-out hover:bg-[#1E2A68] focus-visible:ring-2 focus-visible:ring-[#0C1440] focus-visible:ring-offset-2 active:scale-[0.96] motion-reduce:transition-none"
            >
              <span className="relative flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
                Book a consultation
                <ArrowUpRight size={16} aria-hidden />
              </span>
            </Link>
          </StaggerReveal>
        </div>
      </section>
    </div>
  );
}
