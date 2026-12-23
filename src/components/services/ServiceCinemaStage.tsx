import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { company } from "@/lib/content";
import { cn } from "@/lib/utils";
import { PhotoChapter } from "@/components/site/PhotoChapter";
import { SERVICE_VISUALS } from "./serviceVisuals";
import { SERVICES_DOSSIERS, type ServiceDossier } from "./ServicesDossierData";

interface MethodMeta {
  heading: string;
  items: { title: string; caption?: string }[];
}

const METHODOLOGY_BY_ID: Partial<Record<string, MethodMeta>> = {
  "service-03": {
    heading: "Three-stage risk methodology",
    items: [
      { title: "Inherent Risk", caption: "Exposure before controls." },
      { title: "Control Effectiveness", caption: "Strength of existing mitigations." },
      { title: "Residual Risk", caption: "Remaining risk driving action priorities." },
    ],
  },
  "service-04": {
    heading: "Role tracks",
    items: [
      { title: "Board & Senior Management", caption: "Oversight, accountability & risk appetite." },
      { title: "MLRO & Compliance Teams", caption: "Advanced technical & regulatory execution." },
      { title: "Front-Line & Operations", caption: "CDD, red flags & escalation." },
      { title: "New Joiners", caption: "Induction & annual refresher training." },
    ],
  },
  "service-06": {
    heading: "Assurance outputs",
    items: [
      { title: "Risk-Rated Findings" },
      { title: "Root-Cause Analysis" },
      { title: "Management Action Plans" },
      { title: "Audit Committee Reporting" },
    ],
  },
  "service-07": {
    heading: "Remediation track",
    items: [
      {
        title: "Baseline Review",
        caption: "Map current controls against supervisory expectations",
      },
      { title: "Gap Analysis", caption: "Rate each gap by risk and urgency" },
      {
        title: "Remedial Action Plan",
        caption: "Assign owners, deadlines and the evidence required",
      },
      { title: "Implementation", caption: "Put policies, systems and training in place" },
      { title: "Closure & Response", caption: "Evidence each fix and answer the regulator" },
    ],
  },
  "service-08": {
    heading: "Testing domains",
    items: [
      { title: "Transaction Monitoring", caption: "Scenarios & thresholds" },
      { title: "Sanctions Screening", caption: "List coverage & fuzzy matching" },
      { title: "Customer Risk-Rating Models", caption: "Factors & weightings" },
      { title: "Data Integrity & Lineage", caption: "Source-to-system completeness" },
      { title: "Look-Back & File Reviews", caption: "Retrospective customer/tx testing" },
      { title: "Remediation Closure", caption: "Evidence of resolved findings" },
    ],
  },
};

const SLUG_BY_ID: Partial<Record<string, string>> = {
  "service-01": "aml-cft-cpf-compliance-advisory",
  "service-02": "outsourced-compliance-function",
  "service-03": "risk-assessment-advisory",
  "service-04": "mandatory-training",
  "service-05": "internal-audit",
  "service-06": "aml-aup-audits",
  "service-07": "gap-assessments-remediation",
  "service-08": "regulatory-validations",
};

interface ServiceCinemaStageProps {
  activeId: string;
  /** A rail button was pressed. */
  onSelectService: (serviceId: string) => void;
  /** Scrolling brought another discipline into the reading position. */
  onActiveChange: (serviceId: string) => void;
  onRequestProposal: (service: ServiceDossier) => void;
}

function scrollToService(serviceId: string, smooth: boolean) {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(serviceId)
    ?.scrollIntoView?.({ behavior: smooth && !reduce ? "smooth" : "auto" });
}

export function ServiceCinemaStage({
  activeId,
  onSelectService,
  onActiveChange,
  onRequestProposal,
}: ServiceCinemaStageProps) {
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (SERVICES_DOSSIERS.some((s) => s.id === hash)) scrollToService(hash, false);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    // A thin band 40% down the viewport: whichever section crosses it is current.
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) onActiveChange(hit.target.id);
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const s of SERVICES_DOSSIERS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [onActiveChange]);

  // Keep the current label in view in the horizontal rail. Scrolls the rail only,
  // so it never interrupts the page's own smooth scroll.
  useEffect(() => {
    const rail = railRef.current;
    const current = rail?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!rail || !current) return;
    rail.scrollTo?.({
      left: current.offsetLeft - (rail.clientWidth - current.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [activeId]);

  return (
    <section aria-label="Our services" className="chapter-under-rail">
      <nav
        aria-label="Compliance lifecycle service navigation"
        className="sticky top-16 z-20 border-b border-border bg-white"
      >
        <div
          ref={railRef}
          className="relative mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 lg:justify-between lg:gap-3 lg:px-8 [&::-webkit-scrollbar]:hidden"
        >
          {SERVICES_DOSSIERS.map((s) => {
            const isActive = s.id === activeId;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={isActive || undefined}
                onClick={() => {
                  onSelectService(s.id);
                  scrollToService(s.id, true);
                }}
                className={cn(
                  "relative min-h-12 shrink-0 whitespace-nowrap text-sm font-medium transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:bg-brand after:transition-transform after:duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
                  isActive
                    ? "text-brand after:scale-x-100"
                    : "text-muted-foreground after:scale-x-0 hover:text-brand",
                )}
              >
                {s.railLabel}
              </button>
            );
          })}
        </div>
      </nav>

      {SERVICES_DOSSIERS.map((s) => (
        <ServiceSection key={s.id} service={s} onRequestProposal={onRequestProposal} />
      ))}
    </section>
  );
}

function ServiceSection({
  service,
  onRequestProposal,
}: {
  service: ServiceDossier;
  onRequestProposal: (service: ServiceDossier) => void;
}) {
  const method = METHODOLOGY_BY_ID[service.id];
  return (
    <PhotoChapter
      id={service.id}
      labelledBy={`${service.id}-title`}
      image={SERVICE_VISUALS[service.id]!}
      className="scroll-mt-28"
    >
      <header data-reveal>
        <h2
          id={`${service.id}-title`}
          className="text-balance text-[2.25rem] leading-[1.04] tracking-tight text-brand lg:text-[clamp(2.75rem,4vw,4rem)]"
        >
          {service.title}
        </h2>
        <p className="mt-5 text-pretty text-lg leading-relaxed text-foreground">
          {service.summary}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          <button
            type="button"
            onClick={() => onRequestProposal(service)}
            className="inline-flex min-h-12 items-center bg-signal px-6 font-bold text-foreground transition-colors hover:bg-signal-deep"
          >
            Request scope proposal
          </button>
          <Link
            to="/services/$slug"
            params={{ slug: SLUG_BY_ID[service.id] ?? "regulatory-validations" }}
            className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
          >
            Full service details
          </Link>
        </div>
      </header>

      <h3 className="mt-14 text-xl text-brand">What you receive</h3>
      <ul data-stagger className="mt-4 border-b border-border">
        {service.deliverables.map((item) => (
          <li key={item} className="border-t border-border py-4 text-lg leading-snug">
            {item}
          </li>
        ))}
      </ul>

      {method && (
        <>
          <h3 className="mt-12 text-xl text-brand">{method.heading}</h3>
          <ol data-stagger className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {method.items.map((step) => (
              <li key={step.title}>
                <p className="font-bold">{step.title}</p>
                {step.caption && (
                  <p className="mt-1 leading-relaxed text-muted-foreground">{step.caption}</p>
                )}
              </li>
            ))}
          </ol>
        </>
      )}

      <h3 className="mt-12 text-xl text-brand">Our approach</h3>
      <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
        {service.approachDetails}
      </p>
      <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <Fact term="Who it is for">{service.sectors.join(", ")}</Fact>
        <Fact term="Supervisors">{service.supervisors.split(" \u00b7 ").join(", ")}</Fact>
        <Fact term="Typical engagement">{service.duration}</Fact>
      </dl>
      {service.id === "service-02" && (
        <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
          {company.outsourcingDisclaimer}
        </p>
      )}
    </PhotoChapter>
  );
}

function Fact({ term, children }: { term: string; children: string }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{term}</dt>
      <dd className="mt-1 font-medium leading-snug">{children}</dd>
    </div>
  );
}
