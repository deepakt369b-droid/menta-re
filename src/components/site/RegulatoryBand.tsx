import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { CinematicRegulatorBands } from "@/components/regulatory/CinematicRegulatorBands";
import { MaskedLineReveal, StaggerReveal } from "./MotionPrimitives";
import { SilkBackdrop } from "./SilkBackdrop";

export function RegulatoryBand() {
  return (
    <section
      aria-labelledby="regulatory-band-heading"
      className="relative overflow-x-clip bg-[#0C1440] pt-20 text-white lg:pt-28"
    >
      <SilkBackdrop
        variant="dark"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 pb-12 lg:px-10 lg:pb-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-center gap-3">
              <span aria-hidden className="h-[2px] w-6 shrink-0 bg-[#F5B335]" />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
                UAE Supervisory Architecture
              </p>
            </div>
            <h2
              id="regulatory-band-heading"
              className="font-editorial text-balance text-[clamp(2.15rem,4vw,3.5rem)] font-semibold leading-[1.08]"
            >
              <MaskedLineReveal delayMs={0} className="text-white">
                Multiple regulators, one challenge:
              </MaskedLineReveal>{" "}
              <MaskedLineReveal delayMs={90} className="italic text-[#F5B335]">
                staying compliant.
              </MaskedLineReveal>
            </h2>
          </div>

          <StaggerReveal index={2} className="lg:col-span-5">
            <p className="font-jakarta max-w-md text-pretty text-[15px] leading-relaxed text-[#CBD5E1]">
              One business can answer to mainland supervisors, a financial free zone and federal
              mandates at once. Your controls have to satisfy each of them without contradicting
              the others.
            </p>
            <Link
              to="/uae-regulators"
              className="group relative mt-6 inline-flex min-h-[48px] -skew-x-[14deg] items-center overflow-hidden rounded-[3px] bg-[#F5B335] px-6 text-[#0C1440] outline-none transition-[background-color,scale] duration-150 ease-out hover:bg-[#E5A424] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1440] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -translate-x-[110%] bg-gradient-to-r from-transparent via-white/45 to-transparent group-hover:translate-x-[110%] group-hover:transition-transform group-hover:duration-700 group-hover:ease-out motion-reduce:hidden"
              />
              <span className="relative flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
                View full UAE regulator guide
                <ArrowUpRight size={16} aria-hidden />
              </span>
            </Link>
          </StaggerReveal>
        </div>
      </div>

      <div className="relative z-10">
        <CinematicRegulatorBands mode="teaser" />
      </div>
    </section>
  );
}
