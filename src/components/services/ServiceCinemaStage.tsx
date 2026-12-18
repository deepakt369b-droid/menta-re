import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";
import { company } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ShadedServiceVisual } from "./ShadedServiceVisual";
import { SERVICES_DOSSIERS, type ServiceDossier } from "./ServicesDossierData";

interface MethodMeta {
  heading: string;
  sublabel: string;
  items: { title: string; caption?: string }[];
}

const METHODOLOGY_BY_ID: Partial<Record<string, MethodMeta>> = {
  "service-03": {
    heading: "Three-stage risk methodology",
    sublabel: "Inherent -> Control -> Residual",
    items: [
      { title: "Inherent Risk", caption: "Exposure before controls." },
      { title: "Control Effectiveness", caption: "Strength of existing mitigations." },
      { title: "Residual Risk", caption: "Remaining risk driving action priorities." },
    ],
  },
  "service-04": {
    heading: "Role tracks",
    sublabel: "Classroom · Virtual · Blended",
    items: [
      { title: "Board & Senior Management", caption: "Oversight, accountability & risk appetite." },
      { title: "MLRO & Compliance Teams", caption: "Advanced technical & regulatory execution." },
      { title: "Front-Line & Operations", caption: "CDD, red flags & escalation." },
      { title: "New Joiners", caption: "Induction & annual refresher training." },
    ],
  },
  "service-06": {
    heading: "Assurance outputs",
    sublabel: "Risk-rated deliverables",
    items: [
      { title: "Risk-Rated Findings" },
      { title: "Root-Cause Analysis" },
      { title: "Management Action Plans" },
      { title: "Audit Committee Reporting" },
    ],
  },
  "service-07": {
    heading: "Remediation track",
    sublabel: "Baseline through closure",
    items: [
      { title: "Baseline Review", caption: "Map current controls against supervisory expectations" },
      { title: "Gap Analysis", caption: "Rate each gap by risk and urgency" },
      { title: "Remedial Action Plan", caption: "Assign owners, deadlines and the evidence required" },
      { title: "Implementation", caption: "Put policies, systems and training in place" },
      { title: "Closure & Response", caption: "Evidence each fix and answer the regulator" },
    ],
  },
  "service-08": {
    heading: "Testing domains",
    sublabel: "Systems, models & closure",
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
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  useScrollMotion(sectionRef);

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
    <section
      ref={sectionRef}
      aria-label="UAE regulatory compliance services showcase"
      className="relative isolate overflow-x-clip bg-[linear-gradient(180deg,#080E2C_0%,#0C1440_52%,#0B1239_100%)] pb-8 pt-24 text-white sm:pt-28"
    >
      {/* Top-centre light crest: silk texture with a centred gold bloom above it */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] overflow-hidden"
        style={{
          maskImage: "linear-gradient(to bottom, black 58%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, black 58%, transparent)",
        }}
      >
        <SilkBackdrop variant="dark" className="absolute inset-0 h-full w-full opacity-90" />
        <SilkShaderCanvas
          variant="dark"
          desktopOnly
          slotId="services-cinema-stage"
          slotPriority={50}
          className="absolute inset-0 h-full w-full opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 72% at 50% 0%, rgba(50,75,181,0.34) 0%, rgba(28,44,120,0.16) 46%, transparent 82%), radial-gradient(28% 18% at 50% 0%, rgba(245,179,53,0.18) 0%, transparent 72%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 font-jakarta text-xs font-medium text-[#CBD5E1]/85 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B335]"
        >
          <span aria-hidden>←</span>
          <span>Home</span>
        </Link>
        <h1 className="mx-auto mb-10 mt-6 max-w-4xl text-balance text-center font-editorial text-[clamp(2rem,4.6vw,3.9rem)] font-semibold leading-[1.08] tracking-tight text-white lg:mb-14 lg:mt-10">
          Eight disciplines. <em className="text-[#F5B335]">One accountable team.</em>
        </h1>
      </div>

      <nav
        aria-label="Compliance lifecycle service navigation"
        className="sticky top-[76px] z-20 border-y border-white/12 bg-[#0A113A]/95"
      >
        <div
          ref={railRef}
          className="relative mx-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex max-w-[1160px] items-center gap-5 overflow-x-auto px-5 [mask-image:linear-gradient(90deg,#000_0,#000_calc(100%-40px),transparent_100%)] sm:px-6 lg:justify-between lg:gap-3 lg:px-8 lg:[mask-image:none]"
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
                  "relative min-h-[48px] shrink-0 whitespace-nowrap font-jakarta text-xs font-medium transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#F5B335] after:transition-transform after:duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F5B335] motion-reduce:after:transition-none",
                  isActive
                    ? "text-white after:scale-x-100"
                    : "text-[#CBD5E1]/75 after:scale-x-0 hover:text-white",
                )}
              >
                {s.railLabel}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 lg:px-8">
        {SERVICES_DOSSIERS.map((s) => (
          <ServiceSection key={s.id} service={s} onRequestProposal={onRequestProposal} />
        ))}
      </div>
    </section>
  );
}

const PANEL_HEADING = "font-jakarta text-xs font-semibold text-[#F5B335]";
const CARD = "rounded-[14px] border border-white/10 bg-white/[0.04] p-5 sm:p-6";

function ServiceSection({
  service,
  onRequestProposal,
}: {
  service: ServiceDossier;
  onRequestProposal: (service: ServiceDossier) => void;
}) {
  const method = METHODOLOGY_BY_ID[service.id];
  return (
    <article
      id={service.id}
      aria-labelledby={`${service.id}-title`}
      className="scroll-mt-[124px] border-b border-white/10 py-12 last:border-b-0 lg:py-16"
    >
      <div data-scrub aria-hidden className="mb-8 h-px overflow-hidden bg-white/10">
        <div data-scrub-bar className="h-full origin-left bg-[#F5B335]" />
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <header data-reveal className="flex min-w-0 flex-col lg:col-span-5">
          <p className={PANEL_HEADING}>{service.categoryTag}</p>
          <h2
            id={`${service.id}-title`}
            className="mt-3 text-balance font-editorial text-[clamp(1.75rem,3vw,2.6rem)] font-semibold leading-[1.1] text-white"
          >
            {service.title}
          </h2>
          <p className="mt-4 text-pretty font-jakarta text-[15px] leading-relaxed text-[#CBD5E1]">
            {service.summary}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => onRequestProposal(service)}
              className="inline-flex min-h-[46px] items-center border border-[#F5B335]/60 bg-[#F5B335]/14 px-6 font-jakarta text-xs font-semibold text-white transition-[background-color,color,border-color,transform] duration-200 hover:border-[#F5B335] hover:bg-[#F5B335] hover:text-[#0C1440] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-[0.98] motion-reduce:transition-none"
            >
              Request scope proposal
            </button>
            <Link
              to="/services/$slug"
              params={{ slug: SLUG_BY_ID[service.id] ?? "regulatory-validations" }}
              className="inline-flex min-h-[44px] items-center font-jakarta text-xs font-medium text-[#CBD5E1] underline decoration-white/25 underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B335]"
            >
              Full discipline specification
            </Link>
          </div>
          <ShadedServiceVisual
            variant="compact"
            serviceId={service.id}
            priority={service.id === "service-01"}
          />
        </header>

        <div data-stagger className="min-w-0 space-y-4 lg:col-span-7">
          <div className={CARD}>
            <h3 className={PANEL_HEADING}>Core deliverables</h3>
            <ul className="mt-4 space-y-3">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span aria-hidden className="mt-2.5 h-[1.5px] w-3 shrink-0 bg-[#F5B335]" />
                  <span className="text-pretty font-jakarta text-sm leading-relaxed text-[#E2E8F0]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <dl className={cn(CARD, "grid grid-cols-1 gap-5 sm:grid-cols-2")}>
            <div>
              <dt className={PANEL_HEADING}>Entity sectors served</dt>
              <dd className="mt-2 font-jakarta text-sm leading-relaxed text-[#E2E8F0]">
                {service.sectors.join(", ")}
              </dd>
            </div>
            <div>
              <dt className={PANEL_HEADING}>Supervisory alignment</dt>
              <dd className="mt-2 font-jakarta text-sm leading-relaxed text-[#E2E8F0]">
                {service.supervisors}
              </dd>
            </div>
            <div>
              <dt className={PANEL_HEADING}>Typical engagement</dt>
              <dd className="mt-2 font-jakarta text-sm leading-relaxed text-[#E2E8F0]">
                {service.duration}
              </dd>
            </div>
            <div>
              <dt className={PANEL_HEADING}>Approach</dt>
              <dd className="mt-2 text-pretty font-jakarta text-sm leading-relaxed text-[#CBD5E1]">
                {service.approachDetails}
              </dd>
            </div>
          </dl>

          {method && (
            <div className={CARD}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className={PANEL_HEADING}>{method.heading}</h3>
                <p className="font-jakarta text-xs text-[#CBD5E1]">{method.sublabel}</p>
              </div>
              <ol className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                {method.items.map((step) => (
                  <li key={step.title} className="border-t border-[#F5B335]/45 pt-3">
                    <p className="font-editorial text-base font-semibold text-white">{step.title}</p>
                    {step.caption && (
                      <p className="mt-1 font-jakarta text-xs leading-relaxed text-[#CBD5E1]">
                        {step.caption}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {service.id === "service-02" && (
            <p className="border-l-2 border-[#F5B335] bg-[#F5B335]/[0.07] px-4 py-3 font-jakarta text-xs italic leading-relaxed text-[#E2E8F0]">
              {company.outsourcingDisclaimer}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
