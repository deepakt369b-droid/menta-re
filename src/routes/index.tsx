import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { company, SITE_URL } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
import { pageMeta } from "@/lib/seo";
import { CTABand, FAQSection, TeamGrid, Testimonials } from "@/components/site/Sections";
import { CredentialsSection } from "@/components/site/CredentialsSection";
import { HeroGlobe } from "@/components/site/HeroGlobe";
import { RemediationBanner } from "@/components/site/HomeSections";
import { EngagementScene } from "@/components/scenes/EngagementScene";
import { IndustriesScene } from "@/components/scenes/IndustriesScene";
import { RegulatorRollCall } from "@/components/scenes/RegulatorRollCall";
import { ServicesScene } from "@/components/scenes/ServicesScene";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "Méntämark Global Consulting — Compliance, Risk, Audit & Training Advisory in the UAE",
      "Compliance advisory, risk assessment, training, internal audit and regulatory validation for UAE financial institutions and DNFBPs, led by a former Central Bank examiner.",
      {
        image: `${SITE_URL}/images/og/og-home.jpg`,
        imageAlt: "Méntämark Global Consulting",
      },
    ),
    links: [
      { rel: "canonical", href: SITE_URL },
      {
        rel: "preload",
        as: "image",
        href: "/images/hero-globe-still.webp",
        type: "image/webp",
        fetchPriority: "high",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const ref = useRef<HTMLDivElement>(null);
  // "pending" until hydrated, so the server never renders WebGL or a second still.
  const [globe, setGlobe] = useState<"pending" | "live" | "still">("pending");
  useScrollMotion(ref);

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as { connection?: { saveData?: boolean } }).connection;
    const evaluate = () => setGlobe(mqReduced.matches || conn?.saveData ? "still" : "live");
    evaluate();
    mqReduced.addEventListener("change", evaluate);
    return () => mqReduced.removeEventListener("change", evaluate);
  }, []);

  return (
    <div ref={ref}>
      {/* The globe is held on screen behind both sections while their text scrolls past. */}
      <div className="relative text-white" data-globe-track>
        <HeroGlobe live={globe === "live"} />
        <section
          className="relative z-10 min-h-svh px-4 pb-40 pt-[clamp(5.75rem,11.5svh,8rem)] text-center sm:px-6 lg:px-8 lg:pt-[clamp(6.5rem,16svh,11rem)]"
          data-home-section="hero"
        >
          <h1
            className="mx-auto max-w-[16.5em] text-balance text-[clamp(1.75rem,min(9.7vw,5svh),4rem)] leading-[1.08] tracking-tight text-white lg:text-[clamp(2.75rem,min(5.3vw,8.4svh),6.25rem)]"
            data-clip
          >
            {company.heroHeadline}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-lg lg:max-w-[48vw] lg:mt-6 lg:text-xl">
            {company.heroSupport}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 lg:mt-8">
            <Link
              to="/contact"
              className="inline-flex min-h-12 items-center bg-signal px-6 font-bold text-foreground transition-colors hover:bg-signal-deep"
            >
              Book a consultation
            </Link>
            <Link
              to="/services"
              className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4"
            >
              Explore our services
            </Link>
          </div>
        </section>

        <div className="relative z-10" data-home-section="regulators">
          <RegulatorRollCall />
        </div>
      </div>
      <div data-home-section="services">
        <ServicesScene />
      </div>
      <div data-home-section="industries">
        <IndustriesScene />
      </div>
      <div data-home-section="engagement">
        <EngagementScene />
      </div>
      <div data-home-section="remediation">
        <RemediationBanner />
      </div>
      <div data-home-section="credentials">
        <CredentialsSection />
      </div>
      <div data-home-section="team">
        <TeamGrid />
      </div>

      {/* Testimonials stay hidden until approved quotes exist */}
      <Testimonials />

      <div data-home-section="faq">
        <FAQSection />
      </div>
      <div data-home-section="cta">
        <CTABand />
      </div>
    </div>
  );
}
