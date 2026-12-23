import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { company, SITE_URL } from "@/lib/content";
import { useScrollMotion, useGlobeJourney } from "@/lib/motion";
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
        href: "/images/hero-globe-static.webp",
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
  useGlobeJourney(ref);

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
      {/* On phones the hero boxes dissolve, so the globe is held at the top of this
          wrapper while the authority names slide away beneath it. */}
      <div className="phone:bg-brand">
        {/* z-10 lets the globe pass in front of the next section on its way to the dock. */}
        <section
          className="relative z-10 flex flex-col phone:contents justify-center bg-brand pb-12 pt-28 text-white sm:pt-32 lg:min-h-svh lg:pb-16 lg:pt-24"
          data-home-section="hero"
        >
          <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-4 sm:px-6 phone:contents lg:grid-cols-12 lg:px-8">
            <div className="text-white lg:col-span-6 phone:px-4 phone:pb-6 phone:pt-20">
              <h1
                className="text-[2.25rem] leading-[1.1] text-white phone:text-[clamp(1.75rem,min(9.2vw,4.5svh),4rem)] phone:leading-[1.1] lg:text-[clamp(2.75rem,min(4.3vw,7.4vh),4.25rem)] lg:tracking-tight"
                data-clip
              >
                {company.heroHeadline}
              </h1>
              <p className="mt-6 max-w-xl text-lg text-white/90">{company.heroSupport}</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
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
            </div>
            <div
              className="pointer-events-none mx-auto aspect-square w-64 sm:w-80 phone:sticky phone:top-16 phone:z-10 phone:flex phone:aspect-auto phone:h-[40svh] phone:w-full phone:justify-center phone:bg-brand lg:col-span-6 lg:mr-0 lg:w-full lg:max-w-[min(620px,72vh)]"
              data-globe-slot="hero"
              data-fab-avoid
            >
              <div className="h-full w-full phone:aspect-square phone:w-auto" data-globe>
                <HeroGlobe live={globe === "live"} />
              </div>
            </div>
          </div>
        </section>

        <div data-home-section="regulators">
          <RegulatorRollCall stillGlobe={globe === "still"} />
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
