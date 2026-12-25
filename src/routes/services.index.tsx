import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ScopeProposalModal } from "@/components/services/ScopeProposalModal";
import { ServiceCinemaStage } from "@/components/services/ServiceCinemaStage";
import { SERVICES_DOSSIERS, type ServiceDossier } from "@/components/services/ServicesDossierData";
import { PageCta } from "@/components/site/PageCta";
import { PageHero } from "@/components/site/PageHero";
import { SITE_URL } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
import { pageMeta, serializeJsonLd } from "@/lib/seo";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
  ],
};

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: pageMeta(
      "UAE Compliance Services: AML/CFT, Risk & Audit | Méntämark",
      "Explore eight UAE compliance services for financial institutions and DNFBPs: AML/CFT, risk, training, audit and validation. Request a scope.",
      {
        image: `${SITE_URL}/images/og/og-services.jpg`,
        imageAlt: "UAE Compliance Services, Méntämark Global Consulting",
      },
    ),
    links: [{ rel: "canonical", href: `${SITE_URL}/services` }],
    scripts: [{ type: "application/ld+json", children: serializeJsonLd(breadcrumbLd) }],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);
  const [activeId, setActiveId] = useState("service-01");
  const [modalService, setModalService] = useState<ServiceDossier | null>(null);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.slice(1);
      if (SERVICES_DOSSIERS.some((s) => s.id === hash)) {
        setActiveId(hash);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const handleSelectService = (serviceId: string) => {
    setActiveId(serviceId);
    if (window.location.hash !== `#${serviceId}`) {
      // The router patches history.replaceState and jumps to the hash, which
      // would cancel the smooth scroll. Update the URL without going through it.
      History.prototype.replaceState.call(
        window.history,
        window.history.state,
        "",
        `#${serviceId}`,
      );
    }
  };

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero crumb="Services" title="Eight services, handled by one team">
        Advisory, risk, audit and training for UAE financial institutions and DNFBPs.
      </PageHero>
      <ServiceCinemaStage
        activeId={activeId}
        onSelectService={handleSelectService}
        onActiveChange={setActiveId}
        onRequestProposal={setModalService}
      />
      <PageCta title="Need more than one service?">
        We can combine advisory, training, internal audit and validation into one programme, led by
        senior staff and scoped to your UAE supervisor.
      </PageCta>
      <ScopeProposalModal service={modalService} onClose={() => setModalService(null)} />
    </div>
  );
}
