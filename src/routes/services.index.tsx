import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { ScopeProposalModal } from "@/components/services/ScopeProposalModal";
import { ServiceCinemaStage } from "@/components/services/ServiceCinemaStage";
import { SERVICES_DOSSIERS, type ServiceDossier } from "@/components/services/ServicesDossierData";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SITE_URL } from "@/lib/content";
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
        imageAlt: "UAE Compliance Services — Méntämark Global Consulting",
      },
    ),
    links: [{ rel: "canonical", href: `${SITE_URL}/services` }],
    scripts: [{ type: "application/ld+json", children: serializeJsonLd(breadcrumbLd) }],
  }),
  component: ServicesPage,
});

function ServicesPage() {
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
      History.prototype.replaceState.call(window.history, window.history.state, "", `#${serviceId}`);
    }
  };

  return (
    <div className="overflow-x-clip">
      <ServiceCinemaStage
        activeId={activeId}
        onSelectService={handleSelectService}
        onActiveChange={setActiveId}
        onRequestProposal={setModalService}
      />

      {/* Clean alabaster closing bridge — avoids double dark wall onto dark SiteFooter */}
      <section
        aria-labelledby="services-cta-heading"
        className="relative overflow-x-clip bg-[#F6F8FC] py-14 lg:py-20"
      >
        <SilkBackdrop
          variant="light"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-[16px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-white/90 p-7 lg:flex-row lg:items-center lg:p-10">
            <div>
              <h2
                id="services-cta-heading"
                className="text-balance font-editorial text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.12] text-[#0C1440]"
              >
                Need a tailored regulatory roadmap?
              </h2>
              <p className="mt-2.5 max-w-xl text-pretty font-jakarta text-[15px] leading-relaxed text-[#475569]">
                Combine advisory, training, internal audit or validation into a single senior-led
                programme scoped to your UAE supervisor.
              </p>
            </div>
            <Link
              to="/contact"
              className="group relative inline-flex min-h-[48px] shrink-0 -skew-x-[14deg] items-center overflow-hidden rounded-[3px] bg-[#0C1440] px-7 text-white outline-none transition-[background-color,transform] duration-150 ease-out hover:bg-[#1E2A68] focus-visible:ring-2 focus-visible:ring-[#0C1440] focus-visible:ring-offset-2 active:scale-[0.96] motion-reduce:transition-none"
            >
              <span className="relative flex skew-x-[14deg] items-center gap-2 whitespace-nowrap font-jakarta text-sm font-semibold">
                Book a consultation
                <ArrowUpRight size={16} aria-hidden />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <ScopeProposalModal service={modalService} onClose={() => setModalService(null)} />
    </div>
  );
}
