import { createFileRoute } from "@tanstack/react-router";
import { ContactRail } from "@/components/contact/ContactRail";
import { EnquiryQuestionnaire } from "@/components/contact/EnquiryQuestionnaire";
import { MaskedLineReveal } from "@/components/site/MotionPrimitives";
import { PageHero } from "@/components/site/PageHero";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SITE_URL } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

type ContactSearch = { service?: string };

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch =>
    typeof search["service"] === "string" ? { service: search["service"] } : {},
  head: () => ({
    meta: pageMeta(
      "Contact UAE AML & Regulatory Compliance Advisors | Méntämark",
      "Contact our senior AML/CFT advisors in Sharjah about audits, remediation, risk assessments or inspection readiness. Send us your scope today.",
      {
        image: `${SITE_URL}/images/og/og-contact.jpg`,
        imageAlt: "Contact Méntämark Global Consulting",
      },
    ),
    links: [{ rel: "canonical", href: `${SITE_URL}/contact` }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { service } = Route.useSearch();

  return (
    <div className="overflow-x-clip">
      <PageHero
        tone="ink"
        eyebrow="Contact"
        label="Contact · Advisory enquiries"
        title={
          <>
            <MaskedLineReveal className="text-white">When scrutiny comes,</MaskedLineReveal>{" "}
            <MaskedLineReveal delayMs={90} className="italic text-[#F5B335]">
              be ready.
            </MaskedLineReveal>
          </>
        }
      >
        Tell us which obligation, inspection or deadline is in front of you, and who supervises
        your firm.
      </PageHero>

      <div className="relative isolate overflow-x-clip bg-[#F6F8FC]">
        <SilkBackdrop
          variant="light"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        />
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-7 px-6 py-14 lg:grid-cols-12 lg:items-start lg:px-10 lg:py-20">
          <ContactRail />
          <section
            aria-labelledby="enquiry-heading"
            className="relative min-w-0 rounded-[14px] border border-[#CBD5E1]/90 bg-white/[0.92] p-7 backdrop-blur-md sm:p-9 lg:col-span-7"
          >
            <span
              aria-hidden
              className="absolute left-7 top-0 h-[7px] w-16 bg-[#F5B335] sm:left-9"
              style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)" }}
            />
            <h2
              id="enquiry-heading"
              className="font-editorial mb-5 mt-1 text-2xl font-semibold text-[#0C1440] lg:text-3xl"
            >
              Request a consultation
            </h2>
            <EnquiryQuestionnaire serviceSlug={service} variant="page" />
          </section>
        </div>
      </div>
    </div>
  );
}
