import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { RegulatorChapters } from "@/components/regulatory/RegulatorChapters";
import { PageCta } from "@/components/site/PageCta";
import { PageHero } from "@/components/site/PageHero";
import { SITE_URL, regulatoryPage } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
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
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        crumb="Regulators"
        title="Many regulators, one compliance framework"
        isPhotoWideOnly
        image={{
          src: "/images/stock/insight-03.webp",
          alt: "Two curved glass towers seen from below",
          width: 1000,
          height: 1000,
          position: "50% 50%",
        }}
      >
        {regulatoryPage.lead}
      </PageHero>
      <RegulatorChapters />
      <PageCta title="Know what applies, then put it to work">{regulatoryPage.bridge}</PageCta>
    </div>
  );
}
