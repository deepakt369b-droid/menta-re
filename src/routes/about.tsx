import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SITE_URL, leadership } from "@/lib/content";
import { listTeam } from "@/lib/public.functions";
import { pageMeta, serializeJsonLd } from "@/lib/seo";
import { mergeCmsTeamProfiles, type CmsTeamInput } from "@/lib/team";
import { useScrollMotion } from "@/lib/motion";
import { PageHero } from "@/components/site/PageHero";
import { CredentialStrip, PurposeSection, WhySection } from "@/components/about/AboutSections";
import { AboutTeamDirectory } from "@/components/about/AboutTeamDirectory";

const personLd = {
  "@context": "https://schema.org",
  "@graph": leadership.map((p) => ({
    "@type": "Person",
    name: p.name,
    jobTitle: p.role,
    hasCredential: p.credentials,
    description: p.bio,
    worksFor: { "@id": `${SITE_URL}/#organization` },
  })),
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about` },
  ],
};

const teamQuery = queryOptions({
  queryKey: ["team"],
  queryFn: async () => {
    try {
      return await listTeam();
    } catch {
      return [];
    }
  },
});

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(teamQuery),
  head: () => ({
    meta: pageMeta(
      "UAE Compliance Advisors & Senior Leadership | Méntämark",
      "Meet the former Central Bank examiner and senior banking, audit and AML practitioners behind Méntämark's UAE compliance advisory. Book a call.",
      {
        image: `${SITE_URL}/images/og/og-about.jpg`,
        imageAlt: "Senior Leadership — Méntämark Global Consulting",
      },
    ),
    links: [{ rel: "canonical", href: `${SITE_URL}/about` }],
    scripts: [
      { type: "application/ld+json", children: serializeJsonLd(personLd) },
      { type: "application/ld+json", children: serializeJsonLd(breadcrumbLd) },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);
  const { data: cmsTeam } = useSuspenseQuery(teamQuery);
  const profiles = mergeCmsTeamProfiles(cmsTeam as unknown as readonly CmsTeamInput[]);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        crumb="About"
        title="Insight into supervisory expectations, practicality in execution"
        image={{
          src: "/images/stock/insight-02.webp",
          alt: "Glass office buildings and palm trees in Dubai",
          width: 1134,
          height: 756,
          position: "70% 50%",
        }}
        footer={<CredentialStrip />}
      >
        We help UAE financial institutions and DNFBPs build compliance that holds up when a
        supervisor examines it.
      </PageHero>
      <PurposeSection />
      <WhySection />
      <AboutTeamDirectory profiles={profiles} />
    </div>
  );
}
