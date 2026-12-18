import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SITE_URL, leadership } from "@/lib/content";
import { listTeam } from "@/lib/public.functions";
import { pageMeta, serializeJsonLd } from "@/lib/seo";
import { mergeCmsTeamProfiles, type CmsTeamInput } from "@/lib/team";
import { PageHero } from "@/components/site/PageHero";
import { MaskedLineReveal } from "@/components/site/MotionPrimitives";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";
import {
  CredentialStrip,
  PurposeSection,
  WhySection,
} from "@/components/about/AboutSections";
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
  const { data: cmsTeam } = useSuspenseQuery(teamQuery);
  const profiles = mergeCmsTeamProfiles(cmsTeam as unknown as readonly CmsTeamInput[]);

  return (
    <div className="overflow-x-clip">
      <PageHero
        eyebrow="About"
        label="About Méntämark · Who we are"
        tone="ink"
        title={
          <>
            <MaskedLineReveal className="text-white">
              Insight into supervisory expectations.
            </MaskedLineReveal>{" "}
            <MaskedLineReveal delayMs={90} className="italic text-[#F5B335]">
              Practicality in execution.
            </MaskedLineReveal>
          </>
        }
        footer={<CredentialStrip />}
      >
        We help UAE financial institutions and DNFBPs build compliance that holds up when a
        supervisor examines it.
      </PageHero>

      <div className="relative isolate overflow-x-clip bg-[#F6F8FC]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <SilkBackdrop variant="light" className="absolute inset-0 h-full w-full" />
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            <SilkShaderCanvas
              variant="light"
              desktopOnly
              slotId="about-light-silk"
              slotPriority={50}
              className="h-full w-full"
            />
          </div>
        </div>
        <PurposeSection />
        <WhySection />
        <AboutTeamDirectory profiles={profiles} />
      </div>
    </div>
  );
}
