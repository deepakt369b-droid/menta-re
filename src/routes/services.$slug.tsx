import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useRef } from "react";
import { SITE_URL, company, services } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
import { pageMeta, serializeJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/site/PageHero";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { ArrowUpRight, NIcon, type NIconName } from "@/components/icons/nvidia";
import { SERVICE_ID_BY_SLUG, ShadedServiceVisual } from "@/components/services/ShadedServiceVisual";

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
        meta: [
          { title: "Service unavailable" },
          { name: "robots", content: "noindex" },
        ],
      };
    return {
      meta: pageMeta(
        `${s.title} — Méntämark Global Consulting UAE`,
        s.plainSummary.slice(0, 160),
        {
          image: `${SITE_URL}/images/og/og-services.jpg`,
          imageAlt: `${s.title} — Méntämark Global Consulting`,
        },
      ),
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
  const stepIcons: NIconName[] =
    (service.steps ?? []).length === 5
      ? ["MagnifyingGlass", "Crosshair", "ListCheckmark", "Wrench", "CheckmarkBadge"]
      : ["Crosshair", "Sliders", "CheckCircle"];

  return (
    <div ref={ref} key={service.slug} className="overflow-x-clip">
      <PageHero
        eyebrow={service.title}
        parent={{ label: "Services", to: "/services" }}
        title={service.title}
        tone="brand"
        backdrop={
          SERVICE_ID_BY_SLUG[service.slug] ? (
            <ShadedServiceVisual serviceId={SERVICE_ID_BY_SLUG[service.slug]!} priority />
          ) : null
        }
        facts={[
          {
            value: String(service.items.length),
            label: "Deliverables within this scope",
          },
        ]}
      >
        {service.summary}
      </PageHero>

      {/* Scope & Deliverables */}
      <section className="bg-[#F8FAFC] py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="border-l-2 border-[#F5B335] pl-5 lg:sticky lg:top-28">
                <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
                  Scope &amp; deliverables
                </p>
                <h2 className="font-editorial mt-3 text-3xl font-semibold text-[#0C1440]">
                  What&apos;s included
                </h2>
                <p className="font-jakarta mt-3 text-sm leading-relaxed text-[#475569]">
                  {service.items.length} deliverables within this engagement
                  scope.
                </p>
              </div>
            </aside>

            <ul className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] lg:col-span-8">
              {service.items.map((it) => (
                <li
                  key={it}
                  className="flex items-start gap-3.5 py-5 font-jakarta text-base leading-relaxed text-[#0C1440]"
                  data-scrub
                >
                  <span
                    className="mt-2.5 h-[2px] w-3 shrink-0 bg-[#F5B335]"
                    aria-hidden
                  />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Methodology Steps (if present) */}
      {service.steps && (
        <section className="relative overflow-x-clip bg-[#0C1440] py-20 text-white lg:py-24">
          <SilkBackdrop
            variant="dark"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          />
          <div
            className="pointer-events-none absolute inset-0 z-[1] bg-[#0C1440]/45"
            aria-hidden
          />

          <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="mb-10">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
                <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
                  {service.steps.length === 5 ? "How it works" : "Our methodology"}
                </p>
              </div>
              <h2 className="font-editorial text-[clamp(2rem,3.5vw,3rem)] font-semibold leading-[1.1]">
                {service.steps.length === 5
                  ? "From inspection findings to closure."
                  : "Know your risks before the regulator does."}
              </h2>
            </div>

            <ol className="grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-3">
              {service.steps.map((t, i) => (
                <li key={t} className="border-l-2 border-[#F5B335] pl-4">
                  <NIcon
                    name={stepIcons[i] ?? "CheckCircle"}
                    size={20}
                    className="text-[#F5B335]"
                  />
                  <p className="font-editorial mt-3 text-xl font-semibold text-white">
                    {t}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Related Services */}
      {service.relatedServices.length > 0 && (
        <section className="bg-white py-16 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <h2 className="font-editorial mb-8 text-3xl font-semibold text-[#0C1440]">
              Related services
            </h2>
            <ul className="grid gap-8 border-t border-[#E2E8F0] pt-8 lg:grid-cols-3">
              {service.relatedServices.map((slug) => {
                const rel = services.find((x) => x.slug === slug);
                if (!rel) return null;
                return (
                  <li key={slug} data-reveal>
                    <Link
                      to="/services/$slug"
                      params={{ slug }}
                      className="group block border-l-2 border-[#CBD5E1] pl-5 transition-colors hover:border-[#F5B335]"
                    >
                      <p className="font-editorial text-xl font-semibold text-[#0C1440] group-hover:text-[#1E2A68]">
                        {rel.title}
                      </p>
                      <p className="font-jakarta mt-2 text-sm leading-relaxed text-[#475569]">
                        {rel.summary}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Next Service Footer */}
      <section className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-14">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>
            <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
              Next service
            </p>
            <Link
              to="/services/$slug"
              params={{ slug: next.slug }}
              className="font-editorial mt-2 inline-block text-2xl font-semibold text-[#0C1440] transition-colors hover:text-[#1E2A68] lg:text-3xl"
            >
              {next.title}
            </Link>
          </div>

          <Link
            to="/contact"
            search={{ service: service.slug }}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[4px] bg-[#F5B335] px-6 py-3 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424]"
          >
            Discuss this service
            <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
