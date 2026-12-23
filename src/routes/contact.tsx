import { createFileRoute } from "@tanstack/react-router";
import { ContactRail } from "@/components/contact/ContactRail";
import { EnquiryQuestionnaire } from "@/components/contact/EnquiryQuestionnaire";
import { PageHero } from "@/components/site/PageHero";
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
      <PageHero crumb="Contact" title="When scrutiny comes, be ready">
        Tell us which obligation, inspection or deadline is in front of you, and who supervises your
        firm.
      </PageHero>
      <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-16 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8 lg:py-28">
        <section aria-labelledby="enquiry-heading" className="min-w-0 lg:col-span-7">
          <h2
            id="enquiry-heading"
            className="mb-8 text-4xl leading-tight tracking-tight text-brand lg:text-5xl"
          >
            Request a consultation
          </h2>
          <EnquiryQuestionnaire serviceSlug={service} variant="page" />
        </section>
        <ContactRail />
      </div>
    </div>
  );
}
