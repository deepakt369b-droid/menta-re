import { useRef } from "react";
import { useSectionReveal } from "@/components/site/MotionPrimitives";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";

const TAB_CLIP_PATH = "polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%)";

/** Hidden state: dimmed (never blank) on phones, fully hidden from lg up. */
const CARD_MOTION =
  "transition-[transform,opacity] duration-500 ease-out data-[shown=false]:translate-y-[10px] data-[shown=false]:opacity-[0.92] lg:data-[shown=false]:translate-y-[18px] lg:data-[shown=false]:opacity-0 motion-reduce:transition-none";

export function CredentialsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const shown = useSectionReveal(gridRef);

  const delay = (index: number): React.CSSProperties => ({ transitionDelay: `${index * 80}ms` });

  return (
    <section
      id="credentials"
      aria-label="Experience"
      className="relative z-10 overflow-x-clip pb-12 pt-20 lg:pb-16 lg:pt-28"
    >
      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Editorial Section Header */}
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
          <p data-globe-avoid className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0C1440] sm:text-xs">
            INSTITUTIONAL CREDENTIALS
          </p>
        </div>

        <h2 data-globe-avoid className="mb-10 font-editorial text-[clamp(2.1rem,3.8vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.02em] lg:mb-12">
          <span className="text-[#0C1440]">Your partner in </span>
          <span className="italic text-[#1E2A68]">regulatory compliance.</span>
        </h2>

        {/* Three-Column Architectural Card Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-2 gap-3.5 lg:grid-cols-3 lg:gap-8"
        >
          {/* Card 1 — 70+ */}
          <div
            data-shown={shown}
            style={delay(0)}
            className={`relative col-span-2 flex min-h-[190px] flex-col justify-end overflow-hidden rounded-[12px] border border-[#CBD5E1]/90 bg-white/80 p-6 shadow-[0_14px_34px_-16px_rgba(12,20,64,0.12)] backdrop-blur-md hover:-translate-y-1 lg:col-span-1 lg:min-h-[320px] lg:p-10 ${CARD_MOTION}`}
          >
            <div
              style={{ clipPath: TAB_CLIP_PATH }}
              className="absolute left-5 top-0 z-20 h-[16px] w-[76px] lg:left-7 bg-[#F5B335]"
              aria-hidden
            />
            <div className="font-editorial text-[clamp(3.25rem,4.5vw,4.5rem)] font-semibold leading-none tracking-tight">
              <span className="sr-only">70+</span>
              <span aria-hidden="true">
                <span className="text-[#0C1440]">70</span>
                <span className="font-light text-[#F5B335]">+</span>
              </span>
            </div>
            <div className="my-5 h-[2px] w-11 bg-[#F5B335]" aria-hidden />
            <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              Combined senior years in regulation, banking and audit
            </p>
          </div>

          {/* Card 2 — Ex-Regulator (Featured Dark Silk Shader Centerpiece) */}
          <div
            data-shown={shown}
            style={delay(1)}
            className={`relative flex min-h-[170px] flex-col justify-end overflow-hidden rounded-[12px] border border-[#2A3B8F]/70 bg-[#0C1440] p-5 shadow-[0_22px_48px_-18px_rgba(12,20,64,0.45)] hover:-translate-y-1 lg:min-h-[320px] lg:p-10 ${CARD_MOTION}`}
          >
            <div
              style={{ clipPath: TAB_CLIP_PATH }}
              className="absolute left-5 top-0 z-20 h-[16px] w-[76px] lg:left-7 bg-[#F5B335]"
              aria-hidden
            />
            <SilkBackdrop
              variant="dark"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            />
            <div
              className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0C1440]/55 via-transparent to-transparent"
              aria-hidden
            />
            <div className="relative z-10">
              <div className="font-editorial text-[1.15rem] font-semibold leading-tight lg:text-[clamp(2.25rem,3.1vw,3rem)] text-white">
                Ex-Regulator
              </div>
              <div className="my-5 h-[2px] w-11 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[13.5px] leading-relaxed text-[#E2E8F0] lg:text-[15px]">
                Advisory led by a former Central Bank examiner
              </p>
            </div>
          </div>

          {/* Card 3 — End-to-End */}
          <div
            data-shown={shown}
            style={delay(2)}
            className={`relative flex min-h-[170px] flex-col justify-end overflow-hidden rounded-[12px] border border-[#CBD5E1]/90 bg-white/80 p-5 shadow-[0_14px_34px_-16px_rgba(12,20,64,0.12)] backdrop-blur-md hover:-translate-y-1 lg:min-h-[320px] lg:p-10 ${CARD_MOTION}`}
          >
            <div
              style={{ clipPath: TAB_CLIP_PATH }}
              className="absolute left-5 top-0 z-20 h-[16px] w-[76px] lg:left-7 bg-[#F5B335]"
              aria-hidden
            />
            <div className="font-editorial text-[1.15rem] font-semibold leading-tight lg:text-[clamp(2.25rem,3.1vw,3rem)] text-[#0C1440]">
              End-to-End
            </div>
            <div className="my-5 h-[2px] w-11 bg-[#F5B335]" aria-hidden />
            <p className="font-jakarta text-[13.5px] leading-relaxed text-[#334155] lg:text-[15px]">
              One team, from first advisory to independent audit
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
