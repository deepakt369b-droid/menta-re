import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useRef } from "react";
import { SITE_URL, company, services } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
import { pageMeta, serializeJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/site/PageHero";
import { SERVICE_ID_BY_SLUG, SERVICE_VISUALS } from "@/components/services/serviceVisuals";

const HEADING =
  "text-balance text-[2.25rem] leading-[1.04] tracking-tight lg:text-[clamp(2.75rem,4.6vw,4.5rem)]";

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const service = services.find((s) => s.slug === params.slug);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.service;
    if (!s)
      return {
        meta: [{ title: "Service unavailable" }, { name: "robots", content: "noindex" }],
      };
    return {
      meta: pageMeta(`${s.title} — Méntämark Global Consulting UAE`, s.plainSummary.slice(0, 160), {
        image: `${SITE_URL}/images/og/og-services.jpg`,
        imageAlt: `${s.title} — Méntämark Global Consulting`,
      }),
      links: [
        {
          rel: "canonical",
          href: `${SITE_URL}/services/${s.slug}`,
        },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: SITE_URL,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Services",
                item: `${SITE_URL}/services`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: s.title,
                item: `${SITE_URL}/services/${s.slug}`,
              },
            ],
          }),
        },
        {
          type: "application/ld+json",
          children: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.title,
            description: s.outcome,
            provider: {
              "@type": "Organization",
              "@id": `${company.url}/#organization`,
            },
            areaServed: {
              "@type": "Country",
              name: "United Arab Emirates",
            },
            serviceType: s.whoItsFor.join(", "),
          }),
        },
      ],
    };
  },
  component: ServicePage,
});

function ServicePage() {
  const { service } = Route.useLoaderData();
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref, [service.slug]);
  const idx = services.findIndex((s) => s.slug === service.slug);
  const next = services[(idx + 1) % services.length]!;
  const photo = SERVICE_VISUALS[SERVICE_ID_BY_SLUG[service.slug] ?? ""];
  const isRemediation = service.steps?.length === 5;

  return (
    <div ref={ref} key={service.slug} className="overflow-x-clip">
      <PageHero
        crumb={service.title}
        parent={{ label: "Services", to: "/services" }}
        title={service.title}
        image={photo}
      >
        {service.summary}
      </PageHero>

      <section className="bg-background py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className={`text-brand lg:sticky lg:top-32 ${HEADING}`}>What&apos;s included</h2>
          </div>
          <ul className="mt-10 border-b border-border lg:col-span-7 lg:mt-0">
            {service.items.map((item) => (
              <li
                key={item}
                className="border-t border-border py-6 text-xl leading-snug lg:text-2xl"
                data-reveal
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {service.steps && (
        <section className="bg-brand py-20 text-white lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className={`max-w-4xl ${HEADING}`} data-clip>
              {isRemediation
                ? "From inspection findings to closure"
                : "Know your risks before the regulator does"}
            </h2>
            <ol className="mt-14 lg:mt-20">
              {service.steps.map((step, i) => (
                <li
                  key={step}
                  data-scrub
                  className="relative flex items-baseline gap-6 border-t border-white/25 py-6 font-jakarta text-2xl font-bold lg:gap-16 lg:py-8 lg:text-5xl"
                >
                  <span
                    data-scrub-bar
                    aria-hidden
                    className="absolute inset-x-0 -top-px h-0.5 origin-left bg-signal"
                  />
                  <span className="w-8 shrink-0 tabular-nums text-signal lg:w-14">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {service.relatedServices.length > 0 && (
        <section className="bg-background py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className={`text-brand ${HEADING}`}>Related services</h2>
            <ul className="mt-10 border-b border-border lg:mt-14">
              {service.relatedServices.map((slug) => {
                const related = services.find((candidate) => candidate.slug === slug);
                if (!related) return null;
                return (
                  <li key={slug} className="border-t border-border" data-reveal>
                    <Link
                      to="/services/$slug"
                      params={{ slug }}
                      className="group grid gap-2 py-7 lg:grid-cols-12 lg:gap-8"
                    >
                      <span className="font-jakarta text-2xl font-bold leading-tight text-brand underline-offset-4 group-hover:underline lg:col-span-5">
                        {related.title}
                      </span>
                      <span className="leading-relaxed text-muted-foreground lg:col-span-7">
                        {related.summary}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-10 text-lg">
              Next service:{" "}
              <Link
                to="/services/$slug"
                params={{ slug: next.slug }}
                className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
              >
                {next.title}
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className="bg-signal py-20 text-foreground lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className={`max-w-4xl ${HEADING}`} data-clip>
            Discuss {service.title}
          </h2>
          <Link
            to="/contact"
            search={{ service: service.slug }}
            className="mt-10 inline-flex min-h-14 items-center bg-brand px-8 text-lg font-bold text-white transition-colors hover:bg-brand-deep"
            data-fab-avoid
          >
            Book a consultation
          </Link>
        </div>
      </section>
    </div>
  );
}
