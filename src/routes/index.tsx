import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { SITE_URL } from "@/lib/content";
import { useScrollMotion, useGlobeJourney } from "@/lib/motion";
import { pageMeta } from "@/lib/seo";
import {
  CTABand,
  FAQSection,
  TeamGrid,
  Testimonials,
} from "@/components/site/Sections";
import { ComplianceServicesSection } from "@/components/site/ComplianceServicesSection";
import { CredentialsSection } from "@/components/site/CredentialsSection";
import { HeroGlobe } from "@/components/site/HeroGlobe";
import { MinimalHeroShader } from "@/components/site/MinimalHeroShader";
import { RegulatoryBand } from "@/components/site/RegulatoryBand";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";

const LazyEngagementStackSection = lazy(() =>
  import("@/components/site/EngagementStackSection").then((m) => ({
    default: m.EngagementStackSection,
  })),
);

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "Méntämark Global Consulting — UAE AML/CFT Compliance & Risk Advisory",
      "AML/CFT/CPF compliance advisory, risk assessment, training, internal audit and regulatory validation for UAE financial institutions and DNFBPs, led by a former Central Bank examiner.",
      {
        image: `${SITE_URL}/images/og/og-home.jpg`,
        imageAlt: "Méntämark Global Consulting — UAE AML/CFT Compliance & Risk Advisory",
      },
    ),
    links: [
      { rel: "canonical", href: SITE_URL },
      { rel: "preload", as: "image", href: "/images/hero-globe-static.webp", type: "image/webp", fetchPriority: "high" },
    ],
  }),
  component: Home,
});

function Home() {
  const ref = useRef<HTMLDivElement>(null);
  // null until hydrated; afterwards exactly one slot mounts the live globe.
  const [liveSlot, setLiveSlot] = useState<"desktop" | "mobile" | null>(null);
  useScrollMotion(ref);
  useGlobeJourney(ref);

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as { connection?: { saveData?: boolean } }).connection;

    const evaluate = () => {
      if (mqReduced.matches || conn?.saveData) setLiveSlot(null);
      else setLiveSlot(mqDesktop.matches ? "desktop" : "mobile");
    };
    evaluate();
    mqDesktop.addEventListener("change", evaluate);
    mqReduced.addEventListener("change", evaluate);
    return () => {
      mqDesktop.removeEventListener("change", evaluate);
      mqReduced.removeEventListener("change", evaluate);
    };
  }, []);

  return (
    <div ref={ref}>
      <div className="relative">
        {/* ─── Globe overlay — desktop sticky 3D stage (never loaded on mobile/reduced-motion/saveData) ── */}
        <div
          className="pointer-events-none absolute inset-0 z-[5] hidden lg:block"
          aria-hidden
          data-globe-overlay
        >
          <div className="sticky top-0 flex h-[min(100vh,740px)] items-center justify-end pt-12">
            <div
              className="mr-[8vw] flex h-[min(44vw,550px)] w-[min(44vw,550px)] items-center justify-center"
              data-globe
              data-globe-pos
            >
              <div className="h-full w-full transition-opacity duration-200" data-globe-dim>
                <HeroGlobe live={liveSlot === "desktop"} />
              </div>
            </div>
          </div>
        </div>

        {/* ─── Hero ─────────────────────────────────────────── */}
        <section
          className="relative flex min-h-0 flex-col justify-between overflow-x-clip pb-8 pt-24 text-ink-foreground sm:min-h-[600px] sm:pb-10 sm:pt-32 lg:max-h-[800px] lg:min-h-[660px] lg:pb-14 lg:pt-36"
          style={{
            background: "linear-gradient(135deg, #0C1440 0%, #1E2A68 100%)",
          }}
          data-globe-stage="hero"
        >
          <MinimalHeroShader />
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-3 sm:px-6 lg:px-8">
            <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="font-jakarta lg:col-span-6">
                <div className="mb-4 flex items-center gap-3">
                  <span
                    className="h-[1.5px] w-6 shrink-0 bg-[#F5B335]"
                    aria-hidden
                  />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5B335]">
                    AML/CFT/CPF COMPLIANCE, RISK ADVISORY, TRAINING, INTERNAL AUDIT
                  </p>
                </div>

                <h1
                  className="font-editorial text-[clamp(2.85rem,4.8vw,4.65rem)] font-semibold leading-[1.06] tracking-[-0.02em]"
                  data-clip
                >
                  <span className="block text-white">Compliant.</span>
                  <span className="block whitespace-nowrap text-white">
                    Inspection-ready.
                  </span>
                  <span className="block italic text-[#F5B335]">
                    Protected.
                  </span>
                </h1>

                <p
                  className="mt-5 max-w-md text-base text-[#CBD5E1] lg:text-lg"
                  data-reveal
                >
                  Regulatory compliance advisory for UAE financial institutions
                  and DNFBPs.
                </p>

                <div data-fab-avoid className="mt-7 flex flex-wrap gap-3.5" data-reveal>
                  <Link
                    to="/contact"
                    className="rounded-[4px] bg-[#F5B335] px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#E5A424]"
                  >
                    Book a consultation
                  </Link>
                  <Link
                    to="/services"
                    className="rounded-[4px] border border-white/45 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white"
                  >
                    Explore our services
                  </Link>
                </div>
              </div>

              {/* Right — globe slot (desktop: sticky overlay; mobile: inline) */}
              <div className="relative flex items-center justify-center lg:col-span-6 lg:justify-end">
                <div
                  className="hidden h-[460px] w-full max-w-[480px] items-center justify-center lg:flex"
                  aria-hidden
                />
                <div
                  className="relative mx-auto mt-6 aspect-square h-[250px] w-[250px] shrink-0 sm:h-[300px] sm:w-[300px] lg:hidden"
                  data-globe-mobile
                  data-fab-avoid
                >
                  <div
                    aria-hidden
                    className="absolute inset-[12%] rounded-full bg-[#F5B335]/15 blur-3xl"
                  />
                  <div
                    className="relative h-full w-full"
                    style={{
                      maskImage: "radial-gradient(circle at center, #000 56%, transparent 74%)",
                      WebkitMaskImage: "radial-gradient(circle at center, #000 56%, transparent 74%)",
                    }}
                  >
                    <HeroGlobe live={liveSlot === "mobile"} />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Architectural Anchor Strip */}
            <div data-globe-avoid className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-[11px] uppercase tracking-[0.16em] text-[#CBD5E1]/75 lg:mt-12">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold text-[#F5B335]">
                  UAE Supervisory Alignment
                </span>
                <span>CBUAE · DFSA · FSRA · VARA · CMA · MOE</span>
              </div>
              <a
                href="#credentials"
                className="hidden items-center gap-2 transition-colors hover:text-white sm:flex"
              >
                <span>Scroll to explore</span>
                <span aria-hidden>↓</span>
              </a>
            </div>
          </div>
        </section>

        {/* ─── Sections 2, 3 & 4: Shared Light Silk Shader Backdrop ── */}
        <div className="relative overflow-x-clip bg-[#F6F8FC]">
          <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
            <SilkBackdrop variant="light" className="absolute inset-0 h-full w-full" />
            <div className="sticky top-0 h-screen w-full overflow-hidden">
              <SilkShaderCanvas
                variant="light"
                desktopOnly
                slotId="home-light-silk"
                slotPriority={50}
                className="h-full w-full"
              />
            </div>
          </div>
          <div data-globe-stop="credentials">
            <CredentialsSection />
          </div>
          <div data-globe-stop="services">
            <ComplianceServicesSection />
          </div>
          <div data-globe-stop="engagement">
            <Suspense fallback={<div className="min-h-[600px]" />}>
              <LazyEngagementStackSection />
            </Suspense>
          </div>
        </div>
        <div data-globe-fade aria-hidden />
      </div>

      {/* ─── Regulatory matrix (globe has faded out above) ── */}
      <RegulatoryBand />

      {/* ─── Team ─────────────────────────────────────────── */}
      <TeamGrid />

      {/* ─── Testimonials — hidden until approved quotes exist ── */}
      <Testimonials />

      {/* ─── FAQ ──────────────────────────────────────────── */}
      <FAQSection />

      {/* ─── Closing CTA ──────────────────────────────────── */}
      <CTABand />
    </div>
  );
}
