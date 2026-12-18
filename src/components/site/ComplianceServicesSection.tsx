import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Blackboard,
  Briefcase,
  CheckmarkBadge,
  DocumentCheckmark,
  Eye,
  ScaleBalance,
  Shield,
  Wrench,
} from "@/components/icons/nvidia";
import { useSectionReveal } from "@/components/site/MotionPrimitives";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";

interface DisciplineItem {
  id: string;
  title: string;
  caption: string;
  Icon: typeof Shield;
}

const DISCIPLINES: DisciplineItem[] = [
  {
    id: "service-01",
    title: "AML/CFT/CPF Compliance Advisory",
    caption: "Frameworks, policies and expert guidance.",
    Icon: Shield,
  },
  {
    id: "service-02",
    title: "Outsourced Compliance",
    caption: "We run day-to-day compliance for you.",
    Icon: Briefcase,
  },
  {
    id: "service-03",
    title: "Risk Assessment & Advisory",
    caption: "Enterprise-wide, PF and sanctions risk.",
    Icon: ScaleBalance,
  },
  {
    id: "service-04",
    title: "Mandatory Training",
    caption: "Tailored, evidenced AML/CFT training.",
    Icon: Blackboard,
  },
  {
    id: "service-05",
    title: "Internal Audit",
    caption: "Risk-based assurance over controls.",
    Icon: Eye,
  },
  {
    id: "service-06",
    title: "AML AUP & Independent Audits",
    caption: "Independent agreed-upon procedures.",
    Icon: DocumentCheckmark,
  },
  {
    id: "service-07",
    title: "Gap Assessments & Remediation",
    caption: "Action plans against inspection findings.",
    Icon: Wrench,
  },
  {
    id: "service-08",
    title: "Regulatory Validations",
    caption: "Independent testing of systems & models.",
    Icon: CheckmarkBadge,
  },
];

const TAB_CLIP_PATH = "polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%)";

export function ComplianceServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const show = useSectionReveal(sectionRef);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  /** Phones: the card nearest the left edge is the active one; a gold track shows progress. */
  const syncTrack = useCallback(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(min-width: 768px)").matches) return;
    const first = track.firstElementChild as HTMLElement | null;
    if (!first) return;
    const step = first.offsetWidth + 16;
    const next = Math.min(DISCIPLINES.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    setActiveIndex((current) => (current === next ? current : next));
    const max = track.scrollWidth - track.clientWidth;
    const ratio = max > 0 ? track.scrollLeft / max : 0;
    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${Math.max(1 / DISCIPLINES.length, ratio)})`;
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncTrack);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, [syncTrack]);

  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => setEntered(true), 500);
    return () => window.clearTimeout(timer);
  }, [show]);

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-label="Compliance Services"
      className="relative z-10 overflow-x-clip pb-20 pt-8 lg:pb-28 lg:pt-12"
    >
      {/* Architectural Container */}
      <div className="relative z-[1] mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Balanced 2-Column Editorial Header */}
        <div className="grid grid-cols-1 items-end gap-8 pb-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p data-globe-avoid className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0C1440] sm:text-xs">
                COMPLIANCE SERVICES
              </p>
            </div>

            <h2 data-globe-avoid className="font-editorial text-[clamp(2.2rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
              <span className="block overflow-hidden">
                <span
                  style={{
                    transform: show ? "translateY(0%)" : "translateY(105%)",
                    transition: reducedMotion
                      ? "none"
                      : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="block text-[#0C1440]"
                >
                  Eight disciplines.
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  style={{
                    transform: show ? "translateY(0%)" : "translateY(105%)",
                    transition: reducedMotion
                      ? "none"
                      : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1) 90ms",
                  }}
                  className="block italic text-[#1E2A68]"
                >
                  One accountable team.
                </span>
              </span>
            </h2>
          </div>

          {/* Right Column */}
          <div
            style={{
              opacity: show ? 1 : 0,
              transform: show ? "translateY(0)" : "translateY(14px)",
              transition: reducedMotion
                ? "none"
                : "opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, transform 600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms",
            }}
            className="space-y-4 lg:col-span-6"
          >
            <p data-globe-avoid className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              From AML/CFT frameworks and outsourced compliance to internal
              audit and independent validations, one senior team covers the full
              regulatory lifecycle.
            </p>
            <p data-globe-avoid className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              Engage a single discipline or the whole programme — scoped to your
              size, sector and supervisor.
            </p>
            <div className="pt-2">
              <Link
                to="/services"
                className="group relative inline-flex -skew-x-[14deg] items-center overflow-hidden bg-[#F5B335] px-7 py-3.5 shadow-[0_12px_26px_-10px_rgba(245,179,53,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E5A424]"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-[200%]"
                />
                <span className="relative z-10 flex skew-x-[14deg] items-center gap-2 whitespace-nowrap font-jakarta text-sm font-semibold text-[#0C1440]">
                  Explore all 8 services
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Phones: snap-scroll strip. md+: the 4x2 architectural grid. */}
        <div
          ref={trackRef}
          role="group"
          aria-label="Compliance disciplines"
          className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 pt-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4 lg:gap-6 [&::-webkit-scrollbar]:hidden"
        >
          {DISCIPLINES.map((item, i) => {
            const isActive = activeIndex === i;
            const Icon = item.Icon;

            return (
              <Link
                key={item.id}
                to="/services"
                hash={item.id}
                onMouseEnter={() => setActiveIndex(i)}
                onFocus={() => setActiveIndex(i)}
                data-shown={show}
                style={{
                  // Short entrance stagger only; cleared afterwards so hover responds at once.
                  transitionDelay: reducedMotion || entered ? "0ms" : `${i * 20}ms`,
                }}
                className={`group relative flex min-h-[210px] w-[80%] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[12px] p-6 transition-[opacity,transform,background-color,border-color,color,box-shadow] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B335] data-[shown=false]:translate-y-[10px] data-[shown=false]:opacity-[0.92] md:min-h-[195px] md:w-auto md:shrink md:snap-align-none lg:min-h-[228px] lg:p-7 lg:data-[shown=false]:translate-y-[16px] lg:data-[shown=false]:opacity-0 motion-reduce:transition-none ${
                  isActive
                    ? "-translate-y-1 border border-[#2A3B8F]/80 bg-[#0C1440] text-white shadow-[0_22px_44px_-16px_rgba(12,20,64,0.45)]"
                    : "border border-[#CBD5E1]/90 bg-white/85 text-[#0C1440] shadow-[0_12px_30px_-16px_rgba(12,20,64,0.12)] backdrop-blur-md hover:-translate-y-1"
                }`}
              >
                {/* Slanted Top-Left Gold Accent Tab */}
                <span
                  style={{ clipPath: TAB_CLIP_PATH }}
                  className="absolute left-6 top-0 z-20 h-[10px] w-[56px] bg-[#F5B335]"
                  aria-hidden
                />

                {/* Active Dark Royal-Navy Silk Shader Handoff (Max 1 WebGL Context) */}
                {isActive && (
                  <>
                    <SilkBackdrop
                      variant="dark"
                      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
                    />
                    <span
                      className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0C1440]/60 via-transparent to-transparent"
                      aria-hidden
                    />
                  </>
                )}

                {/* Top Row: Icon & Arrow */}
                <div className="relative z-10 flex items-center justify-between pt-2">
                  <span
                    className={`grid size-10 place-items-center rounded-[8px] transition-colors duration-300 md:size-auto md:rounded-none md:bg-transparent ${
                      isActive ? "bg-white/10" : "bg-[#1E2A68]/[0.07]"
                    }`}
                  >
                    <Icon
                      size={22}
                      className={`transition-colors duration-300 ${
                        isActive ? "text-[#F5B335]" : "text-[#1E2A68]"
                      }`}
                      aria-hidden
                    />
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`font-jakarta text-xs font-semibold md:hidden ${
                        isActive ? "text-[#F5B335]" : "text-[#475569]"
                      }`}
                    >
                      Explore
                    </span>
                    <ArrowUpRight
                      size={18}
                      className={`transition-all duration-300 ${
                        isActive
                          ? "-translate-y-0.5 translate-x-0.5 text-[#F5B335]"
                          : "text-[#94A3B8]"
                      }`}
                      aria-hidden
                    />
                  </span>
                </div>

                {/* Bottom Copy Block */}
                <div className="relative z-10 mt-6">
                  <h3
                    className={`font-editorial text-[1.15rem] font-semibold leading-snug tracking-tight transition-colors duration-300 ${
                      isActive ? "text-white" : "text-[#0C1440]"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <div
                    className={`my-3 h-[2px] bg-[#F5B335] transition-all duration-300 ${
                      isActive ? "w-11 opacity-100" : "w-8 opacity-80"
                    }`}
                    aria-hidden
                  />
                  <p
                    className={`line-clamp-2 font-jakarta text-[13.5px] leading-relaxed transition-colors duration-300 md:line-clamp-none ${
                      isActive ? "text-[#E2E8F0]" : "text-[#475569]"
                    }`}
                  >
                    {item.caption}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-2 md:hidden">
          <div aria-hidden className="h-[2px] overflow-hidden bg-[#0C1440]/10">
            <div
              ref={progressRef}
              className="h-full origin-left bg-[#F5B335]"
              style={{ transform: `scaleX(${1 / DISCIPLINES.length})` }}
            />
          </div>
          <p className="mt-3 font-jakarta text-xs text-[#475569]">
            Swipe to explore all 8 disciplines
          </p>
        </div>
      </div>
    </section>
  );
}
