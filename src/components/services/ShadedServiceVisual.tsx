import { cn } from "@/lib/utils";

interface VisualConfig {
  src: string;
  alt: string;
  width: number;
  height: number;
  objectPosition: string;
  /** CSS filter tuned per photograph so foreground copy keeps 4.5:1 contrast. */
  filter: string;
}

/**
 * One calibrated photograph per discipline. Sources: client-approved reference
 * photography (01, 02, 04, 05) and clean, text-free repo photography (03, 06-08).
 * Independent Assurance.jpg and Sanctions.JPG are deliberately not used.
 */
export const SERVICE_VISUALS: Record<string, VisualConfig> = {
  "service-01": {
    src: "/images/services/compliance-advisory.webp",
    alt: "Interlocking governance mechanism in brushed metal",
    width: 1600,
    height: 1068,
    objectPosition: "68% 50%",
    filter: "brightness(0.42) contrast(1.12) saturate(0.45)",
  },
  "service-02": {
    src: "/images/services/outsourced-compliance.webp",
    alt: "Compliance operations desk with screens",
    width: 1600,
    height: 2400,
    objectPosition: "55% 22%",
    filter: "saturate(0.48) brightness(0.55)",
  },
  "service-03": {
    src: "/images/services/risk-advisory.webp",
    alt: "Dubai financial district skyline at night",
    width: 1280,
    height: 720,
    objectPosition: "60% 55%",
    filter: "saturate(0.6) brightness(0.62) contrast(1.05)",
  },
  "service-04": {
    src: "/images/services/mandatory-training.webp",
    alt: "Staff gathered for a compliance training session",
    width: 1600,
    height: 1067,
    objectPosition: "62% 24%",
    filter: "grayscale(35%) saturate(0.42) brightness(0.44) contrast(1.08)",
  },
  "service-05": {
    src: "/images/services/internal-audit.webp",
    alt: "Executive pen resting on an audit file",
    width: 1600,
    height: 697,
    objectPosition: "65% 48%",
    filter: "saturate(0.62) brightness(0.58) contrast(1.06)",
  },
  "service-06": {
    src: "/images/services/aml-aup-audits.webp",
    alt: "Executive boardroom seen through a glass partition",
    width: 1200,
    height: 800,
    objectPosition: "60% 50%",
    filter: "saturate(0.55) brightness(0.55) contrast(1.05)",
  },
  "service-07": {
    src: "/images/services/gap-remediation.webp",
    alt: "Glass financial-district facade reflecting neighbouring towers",
    width: 1200,
    height: 800,
    objectPosition: "60% 40%",
    filter: "saturate(0.5) brightness(0.55) contrast(1.08)",
  },
  "service-08": {
    src: "/images/services/regulatory-validations.webp",
    alt: "Glass tower rising against the sky",
    width: 1200,
    height: 800,
    objectPosition: "50% 35%",
    filter: "saturate(0.5) brightness(0.55) contrast(1.08)",
  },
};

/** Route slug -> dossier id, so /services/$slug can reuse the same visual. */
export const SERVICE_ID_BY_SLUG: Record<string, string> = {
  "aml-cft-cpf-compliance-advisory": "service-01",
  "outsourced-compliance-function": "service-02",
  "risk-assessment-advisory": "service-03",
  "mandatory-training": "service-04",
  "internal-audit": "service-05",
  "aml-aup-audits": "service-06",
  "gap-assessments-remediation": "service-07",
  "regulatory-validations": "service-08",
};

const FEATHER = "radial-gradient(ellipse 88% 82% at 68% 48%, #000 38%, transparent 100%)";

/**
 * Feathered navy-duotone photograph. Place inside a `relative isolate
 * overflow-clip` parent; it fills it, sits behind content and ignores pointer events.
 */
export function ShadedServiceVisual({
  serviceId,
  priority = false,
  className,
  variant = "backdrop",
}: {
  serviceId: string;
  priority?: boolean;
  className?: string;
  /** `backdrop` fills its parent; `compact` is a small in-flow tile for a text column. */
  variant?: "backdrop" | "compact";
}) {
  const visual = SERVICE_VISUALS[serviceId];
  if (!visual) return null;
  if (variant === "compact") return <CompactVisual visual={visual} priority={priority} className={className} />;
  return (
    <div
      aria-hidden
      data-testid="shaded-service-visual"
      className={cn("pointer-events-none absolute inset-0 z-0 overflow-hidden", className)}
      style={{ maskImage: FEATHER, WebkitMaskImage: FEATHER }}
    >
      <img
        src={visual.src}
        alt=""
        width={visual.width}
        height={visual.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-cover"
        style={{ objectPosition: visual.objectPosition, filter: visual.filter }}
      />
      {/* Royal-navy colour wash */}
      <div className="absolute inset-0 bg-[#13235E] mix-blend-color" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 70% at 72% 40%, rgba(38,50,124,0.34) 0%, transparent 70%), radial-gradient(30% 30% at 96% 4%, rgba(245,179,53,0.08) 0%, transparent 70%)",
        }}
      />
      {/* Directional scrim: the copy side stays solid navy */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0C1440] via-[#0C1440]/84 to-[#0C1440]/34 md:bg-gradient-to-r md:from-[#0C1440] md:via-[#0C1440]/88 md:via-[42%] md:to-[#0C1440]/18" />
      {/* Top and bottom edge melt */}
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0C1440] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0C1440] to-transparent" />
    </div>
  );
}

/** Bright-shirt photographs sit a little lower so they never read as washed out. */
const BRIGHT_FRAMES = new Set(["/images/services/mandatory-training.webp", "/images/services/compliance-advisory.webp"]);

/**
 * Crisp framed editorial tile for the left column under the CTA row. Full column
 * width at 16:9 (phones) / 16:10 (desktop), capped in height, with a warm-gold
 * sheen on the top edge. No mask: the photograph stays sharp and recognisable.
 */
function CompactVisual({
  visual,
  priority,
  className,
}: {
  visual: VisualConfig;
  priority: boolean;
  className?: string | undefined;
}) {
  const brightness = BRIGHT_FRAMES.has(visual.src) ? 0.68 : 0.78;
  return (
    <div
      aria-hidden
      data-testid="shaded-service-visual"
      className={cn(
        "pointer-events-none relative mt-5 aspect-[16/9] w-full select-none overflow-hidden rounded-[12px] border border-white/[0.14] bg-[#0D1645] lg:mt-7 lg:aspect-[16/10] lg:max-h-[260px] lg:rounded-[14px] lg:shadow-[0_18px_40px_-20px_rgba(4,8,28,0.85)]",
        className,
      )}
    >
      <img
        src={visual.src}
        alt=""
        width={visual.width}
        height={visual.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          objectPosition: visual.objectPosition,
          filter: `brightness(${brightness}) contrast(1.06) saturate(0.75)`,
        }}
      />
      <div className="absolute inset-0 bg-[#0C1440]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0C1440]/85 via-[#0C1440]/15 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#F5B335]/60 via-white/10 to-transparent" />
    </div>
  );
}
