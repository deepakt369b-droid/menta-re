import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, NIcon, type NIconName } from "@/components/icons/nvidia";
import { regulatoryMatrix, regulatoryPage } from "@/lib/content";
import { cn } from "@/lib/utils";

export interface ImageSlot {
  src: string;
  alt: string;
  width: number;
  height: number;
  illustrative?: boolean;
}

interface RegulatoryBandMeta {
  key: string;
  icon: NIconName;
  summary: string;
  image: ImageSlot;
}

const MATRIX_META: readonly RegulatoryBandMeta[] = [
  {
    key: "financial-supervisors",
    icon: "Bank",
    summary:
      "Federal prudential, capital markets, financial free-zone, and virtual-asset supervision governing banks, insurers, brokerages, fintechs, and VASPs.",
    image: {
      src: "/images/placeholders/regulators-financial.webp",
      alt: "Modern glass financial district towers illuminated softly at dusk against deep midnight sky",
      width: 1280,
      height: 720,
      illustrative: true,
    },
  },
  {
    key: "dnfbp-supervisors",
    icon: "Briefcase",
    summary:
      "Dedicated AML/CFT oversight across real estate, precious metals and stones, corporate service providers, auditors, and independent legal professionals.",
    image: {
      src: "/images/placeholders/regulators-dnfbp.webp",
      alt: "Refined architectural limestone boardroom colonnade with warm brushed brass detail",
      width: 1280,
      height: 720,
      illustrative: true,
    },
  },
  {
    key: "cross-cutting-obligations",
    icon: "ScaleBalance",
    summary:
      "Statutory UAE FIU reporting through goAML, Targeted Financial Sanctions compliance, proliferation financing controls, and national risk alignment.",
    image: {
      src: "/images/placeholders/regulators-federal.webp",
      alt: "Architectural steel and satin brass security facade in deep midnight shadow",
      width: 1280,
      height: 720,
      illustrative: true,
    },
  },
];

const SECTORS_BAND_IMAGE: ImageSlot = {
  src: "/images/placeholders/regulators-sectors.webp",
  alt: "UAE financial district glass skyline illuminated at twilight blue hour",
  width: 1280,
  height: 720,
  illustrative: true,
};

function AuthorityDisclosure({
  id,
  expanded,
  label,
  children,
}: {
  id: string;
  expanded: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      role="region"
      aria-label={label}
      aria-hidden={!expanded}
      inert={!expanded ? true : undefined}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
        expanded ? "mt-7 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

export function CinematicRegulatorBands({ mode }: { mode: "teaser" | "full" }) {
  const baseId = useId();
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);
  const [oversizedKeys, setOversizedKeys] = useState<Record<string, boolean>>({});
  const bandRefs = useRef<(HTMLDivElement | null)[]>([]);
  const veilRefs = useRef<(HTMLDivElement | null)[]>([]);

  const totalBands = mode === "full" ? regulatoryMatrix.length + 1 : regulatoryMatrix.length;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const bandKeyFor = (idx: number) =>
      idx < regulatoryMatrix.length
        ? (MATRIX_META[idx]?.key ?? `band-${idx}`)
        : "regulated-sectors";

    const measureStickyFit = () => {
      const isDesktop = window.innerWidth >= 1024;
      const next: Record<string, boolean> = {};
      for (let i = 0; i < totalBands; i++) {
        const el = bandRefs.current[i];
        if (!el) continue;
        const stickyTop = isDesktop ? 84 + i * 20 : 70 + i * 12;
        const key = bandKeyFor(i);
        // Pin only chapters that fit cleanly inside the viewport so Safari & tall disclosures stay reachable.
        next[key] = el.scrollHeight + stickyTop + 20 > window.innerHeight;
      }
      setOversizedKeys((prev) => {
        const keys = Object.keys(next);
        if (keys.length === Object.keys(prev).length && keys.every((k) => prev[k] === next[k])) {
          return prev;
        }
        return next;
      });
    };

    measureStickyFit();
    const timer = window.setTimeout(measureStickyFit, 320);

    if (reducedMotion) {
      bandRefs.current.forEach((el) => {
        if (el) el.style.transform = "";
      });
      veilRefs.current.forEach((veil) => {
        if (veil) veil.style.opacity = "0";
      });
      return () => window.clearTimeout(timer);
    }

    let rafId = 0;
    let lastComputeY = window.scrollY;
    const SCROLL_DELTA_THRESHOLD = 3;

    const updateBands = () => {
      rafId = 0;
      lastComputeY = window.scrollY;
      const isDesktop = window.innerWidth >= 1024;

      // Below lg the bands are plain stacked cards: no pinning, no scale depth.
      if (!isDesktop) {
        bandRefs.current.forEach((el) => {
          if (el) el.style.transform = "";
        });
        veilRefs.current.forEach((veil) => {
          if (veil) veil.style.opacity = "0";
        });
        return;
      }

      for (let i = 0; i < totalBands; i++) {
        const band = bandRefs.current[i];
        const nextBand = bandRefs.current[i + 1];
        const veil = veilRefs.current[i];
        if (!band) continue;

        if (!nextBand) {
          band.style.transform = "scale(1)";
          if (veil) veil.style.opacity = "0";
          continue;
        }

        const bandRect = band.getBoundingClientRect();
        const nextRect = nextBand.getBoundingClientRect();
        const stickyTop = isDesktop ? 84 + i * 20 : 70 + i * 12;
        const nextStickyTop = isDesktop ? 84 + (i + 1) * 20 : 70 + (i + 1) * 12;

        const overlapStart =
          bandRect.height > 0 ? stickyTop + bandRect.height * 0.72 : stickyTop + 260;
        const rawProgress =
          (overlapStart - nextRect.top) / Math.max(1, overlapStart - nextStickyTop);
        const progress = Math.min(1, Math.max(0, rawProgress));

        const targetMinScale = 1 - Math.min(0.06, (totalBands - 1 - i) * 0.03);
        const scale = 1 - progress * (1 - targetMinScale);

        band.style.transform = `scale(${scale.toFixed(4)})`;
        if (veil) {
          veil.style.opacity = (progress * 0.22).toFixed(4);
        }
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateBands);
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastComputeY) < SCROLL_DELTA_THRESHOLD) return;
      lastComputeY = y;
      schedule();
    };

    const onResize = () => {
      measureStickyFit();
      schedule();
    };

    updateBands();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [reducedMotion, totalBands, openKeys]);

  const toggle = (key: string) => {
    setOpenKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      role="region"
      aria-label="UAE supervisory authorities"
      className="bg-[#0C1440] pb-14 pt-4 text-white lg:pb-24 lg:pt-6"
    >
      <div className="mx-auto max-w-[1280px] space-y-4 px-5 lg:space-y-12 lg:px-10">
        {regulatoryMatrix.map((column, ci) => {
          const meta = MATRIX_META[ci] ?? MATRIX_META[0]!;
          const bandKey = meta.key;
          const expanded = Boolean(openKeys[bandKey]);
          const unpin = expanded || Boolean(oversizedKeys[bandKey]);
          const panelId = `${baseId}-${bandKey}`;

          return (
            <div
              key={column.category}
              data-regulator-band={bandKey}
              ref={(el) => {
                bandRefs.current[ci] = el;
              }}
              style={
                {
                  "--band-index": ci,
                  zIndex: (ci + 1) * 10,
                  transformOrigin: "center top",
                } as React.CSSProperties
              }
              className={cn(
                "will-change-transform",
                unpin
                  ? "relative"
                  : "relative lg:sticky lg:top-[calc(84px+var(--band-index)*20px)]",
              )}
            >
              <article className="group relative overflow-hidden rounded-[18px] border border-white/15 border-t-[#8FA3E8]/60 bg-[#0C1440] lg:bg-[#17235F] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_-18px_52px_-16px_rgba(4,8,28,0.88)]">
                {/* Top-left slanted gold signature accent */}
                <span
                  aria-hidden
                  className="absolute left-7 top-0 z-20 h-[8px] w-[64px] bg-[#F5B335] lg:left-10"
                  style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)" }}
                />

                {/* Subtle scroll-depth scrim as subsequent bands glide over */}
                <div
                  ref={(el) => {
                    veilRefs.current[ci] = el;
                  }}
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-20 bg-[#05081A] opacity-0 transition-opacity duration-75"
                />

                {/* Right-aligned atmospheric image fading smoothly into midnight navy */}
                <div
                  aria-hidden
                  className="pointer-events-none relative aspect-[16/9] w-full overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[62%]"
                >
                  <img
                    src={meta.image.src}
                    alt=""
                    width={meta.image.width}
                    height={meta.image.height}
                    loading={ci === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover object-center brightness-[0.75] transition-transform duration-700 ease-out group-hover:scale-[1.015] motion-reduce:transform-none motion-reduce:transition-none lg:opacity-70 lg:brightness-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0C1440]/10 to-[#0C1440] lg:hidden" />
                  <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(90deg,#0C1440_0%,#0C1440_14%,rgba(12,20,64,0.88)_42%,rgba(12,20,64,0.44)_76%,rgba(12,20,64,0.72)_100%)]" />
                  <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(180deg,rgba(12,20,64,0.58)_0%,rgba(12,20,64,0.18)_45%,rgba(12,20,64,0.82)_100%)]" />
                </div>

                <div className="relative z-10 flex flex-col justify-center px-5 pb-6 pt-5 lg:min-h-[460px] lg:px-12 lg:py-14">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <span aria-hidden className="h-[1px] w-8 bg-[#F5B335]/70" />
                      <NIcon
                        name={meta.icon}
                        size={18}
                        aria-hidden
                        className="shrink-0 text-[#F5B335]"
                      />
                      <span className="font-jakarta text-[11px] font-medium uppercase tracking-[0.16em] text-[#CBD5E1]">
                        {column.rows.map((r) => r.authority).join(" · ")}
                      </span>
                    </div>

                    <h3 className="mt-4 font-editorial text-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold leading-[1.12] text-white">
                      {column.category}
                    </h3>

                    <p className="mt-3 max-w-xl text-pretty font-jakarta text-[15px] leading-relaxed text-[#CBD5E1]">
                      {meta.summary}
                    </p>

                    <div className="mt-6">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        onClick={() => toggle(bandKey)}
                        className="group/btn inline-flex min-h-[44px] items-center gap-3.5 rounded-[4px] py-2 pr-3 font-jakarta text-xs font-semibold uppercase tracking-[0.18em] text-[#F5B335] outline-none transition-colors duration-200 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1440]"
                      >
                        <span>Explore framework</span>
                        <span
                          aria-hidden
                          className="h-[1px] w-9 origin-left bg-[#F5B335] transition-transform duration-200 ease-out group-hover/btn:scale-x-125 motion-reduce:transition-none"
                        />
                        <ChevronDown
                          size={16}
                          aria-hidden
                          className={cn(
                            "transition-transform duration-200 motion-reduce:transition-none",
                            expanded && "rotate-180",
                          )}
                        />
                      </button>
                    </div>
                  </div>

                  <AuthorityDisclosure
                    id={panelId}
                    expanded={expanded}
                    label={`${column.category} framework details`}
                  >
                    <dl className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {column.rows.map((row) => (
                        <div
                          key={row.authority}
                          className="relative overflow-hidden rounded-[10px] border border-white/15 bg-[#0C1440]/88 p-5 backdrop-blur-md"
                        >
                          <span
                            aria-hidden
                            className="absolute left-0 top-0 h-[6px] w-[42px] bg-[#F5B335]"
                            style={{
                              clipPath: "polygon(0 0, 100% 0, calc(100% - 6px) 100%, 0 100%)",
                            }}
                          />
                          <dt className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
                            <span className="font-editorial text-lg font-semibold text-white">
                              {row.authority}
                            </span>
                            <span className="rounded-[4px] border border-[#F5B335]/35 bg-[#F5B335]/10 px-2.5 py-0.5 font-jakarta text-[11px] font-medium text-[#F5B335]">
                              {row.jurisdiction}
                            </span>
                          </dt>
                          <dd className="mt-2.5 text-pretty font-jakarta text-sm leading-relaxed text-[#CBD5E1]">
                            {row.scope}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </AuthorityDisclosure>
                </div>
              </article>
            </div>
          );
        })}

        {mode === "full" && (() => {
          const ci = regulatoryMatrix.length;
          const bandKey = "regulated-sectors";
          const expanded = Boolean(openKeys[bandKey]);
          const unpin = expanded || Boolean(oversizedKeys[bandKey]);
          const panelId = `${baseId}-${bandKey}`;
          const fiGroup = regulatoryPage.serve[0];
          const dnfbpGroup = regulatoryPage.serve[1];

          return (
            <div
              data-regulator-band={bandKey}
              ref={(el) => {
                bandRefs.current[ci] = el;
              }}
              style={
                {
                  "--band-index": ci,
                  zIndex: (ci + 1) * 10,
                  transformOrigin: "center top",
                } as React.CSSProperties
              }
              className={cn(
                "will-change-transform",
                unpin
                  ? "relative"
                  : "relative lg:sticky lg:top-[calc(84px+var(--band-index)*20px)]",
              )}
            >
              <article className="group relative overflow-hidden rounded-[18px] border border-white/15 border-t-[#8FA3E8]/60 bg-[#0C1440] lg:bg-[#17235F] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_-18px_52px_-16px_rgba(4,8,28,0.88)]">
                <span
                  aria-hidden
                  className="absolute left-7 top-0 z-20 h-[8px] w-[64px] bg-[#F5B335] lg:left-10"
                  style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)" }}
                />

                <div
                  ref={(el) => {
                    veilRefs.current[ci] = el;
                  }}
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-20 bg-[#05081A] opacity-0 transition-opacity duration-75"
                />

                <div
                  aria-hidden
                  className="pointer-events-none relative aspect-[16/9] w-full overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[62%]"
                >
                  <img
                    src={SECTORS_BAND_IMAGE.src}
                    alt=""
                    width={SECTORS_BAND_IMAGE.width}
                    height={SECTORS_BAND_IMAGE.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center brightness-[0.75] transition-transform duration-700 ease-out group-hover:scale-[1.015] motion-reduce:transform-none motion-reduce:transition-none lg:opacity-65 lg:brightness-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0C1440]/10 to-[#0C1440] lg:hidden" />
                  <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(90deg,#0C1440_0%,#0C1440_14%,rgba(12,20,64,0.88)_42%,rgba(12,20,64,0.44)_76%,rgba(12,20,64,0.72)_100%)]" />
                  <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(180deg,rgba(12,20,64,0.58)_0%,rgba(12,20,64,0.18)_45%,rgba(12,20,64,0.82)_100%)]" />
                </div>

                <div className="relative z-10 flex flex-col justify-center px-5 pb-6 pt-5 lg:min-h-[460px] lg:px-12 lg:py-14">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <span aria-hidden className="h-[1px] w-8 bg-[#F5B335]/70" />
                      <NIcon name="Shield" size={18} aria-hidden className="shrink-0 text-[#F5B335]" />
                      <span className="font-jakarta text-[11px] font-medium uppercase tracking-[0.16em] text-[#CBD5E1]">
                        {regulatoryPage.coverage.join(" · ")}
                      </span>
                    </div>

                    <h3 className="mt-4 font-editorial text-balance text-[clamp(1.75rem,3vw,2.65rem)] font-semibold leading-[1.12] text-white">
                      Regulated sectors we serve
                    </h3>

                    <p className="mt-3 max-w-xl text-pretty font-jakarta text-[15px] leading-relaxed text-[#CBD5E1]">
                      {regulatoryPage.serveIntro}
                    </p>

                    <div className="mt-6">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        onClick={() => toggle(bandKey)}
                        className="group/btn inline-flex min-h-[44px] items-center gap-3.5 rounded-[4px] py-2 pr-3 font-jakarta text-xs font-semibold uppercase tracking-[0.18em] text-[#F5B335] outline-none transition-colors duration-200 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1440]"
                      >
                        <span>Explore framework</span>
                        <span
                          aria-hidden
                          className="h-[1px] w-9 origin-left bg-[#F5B335] transition-transform duration-200 ease-out group-hover/btn:scale-x-125 motion-reduce:transition-none"
                        />
                        <ChevronDown
                          size={16}
                          aria-hidden
                          className={cn(
                            "transition-transform duration-200 motion-reduce:transition-none",
                            expanded && "rotate-180",
                          )}
                        />
                      </button>
                    </div>
                  </div>

                  <AuthorityDisclosure
                    id={panelId}
                    expanded={expanded}
                    label="Regulated financial and DNFBP sectors"
                  >
                    <div className="grid grid-cols-1 gap-8 rounded-[12px] border border-white/15 bg-[#0C1440]/90 p-6 backdrop-blur-md lg:grid-cols-2 lg:p-8">
                      {fiGroup && (
                        <div>
                          <h4 className="flex items-center justify-between border-b border-white/15 pb-3 font-editorial text-xl font-semibold text-white">
                            <span>{fiGroup.label}</span>
                            <span className="font-jakarta text-xs font-medium text-[#F5B335]">
                              {fiGroup.sectors.length} sectors
                            </span>
                          </h4>
                          <ul className="mt-4 space-y-3">
                            {fiGroup.sectors.map((sector) => (
                              <li key={sector.title} className="border-l-2 border-l-[#F5B335]/60 pl-4">
                                <p className="flex items-center gap-2 font-jakarta text-sm font-semibold text-white">
                                  <NIcon name={sector.icon} size={14} aria-hidden className="text-[#F5B335]" />
                                  {sector.title}
                                </p>
                                <p className="mt-0.5 text-pretty font-jakarta text-xs leading-relaxed text-[#CBD5E1]">
                                  {sector.focus}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {dnfbpGroup && (
                        <div>
                          <h4 className="flex items-center justify-between border-b border-white/15 pb-3 font-editorial text-xl font-semibold text-white">
                            <span>{dnfbpGroup.label}</span>
                            <span className="font-jakarta text-xs font-medium text-[#F5B335]">
                              {dnfbpGroup.sectors.length} sectors
                            </span>
                          </h4>
                          <ul className="mt-4 space-y-3">
                            {dnfbpGroup.sectors.map((sector) => (
                              <li key={sector.title} className="border-l-2 border-l-[#F5B335]/60 pl-4">
                                <p className="flex items-center gap-2 font-jakarta text-sm font-semibold text-white">
                                  <NIcon name={sector.icon} size={14} aria-hidden className="text-[#F5B335]" />
                                  {sector.title}
                                </p>
                                <p className="mt-0.5 text-pretty font-jakarta text-xs leading-relaxed text-[#CBD5E1]">
                                  {sector.focus}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <p className="mt-4 font-jakarta text-xs leading-relaxed text-[#CBD5E1]">
                      <span className="font-semibold text-[#F5B335]">Coverage: </span>
                      {regulatoryPage.coverageLine}
                    </p>
                  </AuthorityDisclosure>
                </div>
              </article>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
