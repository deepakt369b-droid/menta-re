import { useId } from "react";
import type { ToneName } from "./cardTones";

const FACETS: Record<ToneName, [string, string, string, string]> = {
  // [gold light, gold deep, glass light, glass deep]
  sapphire: ["#FFE9B0", "#E0A327", "#CFE0FF", "#2A44A8"],
  champagne: ["#F7D88A", "#A6741A", "#FFFFFF", "#1E2E78"],
  obsidian: ["#F8CB6B", "#B8801A", "#C3CBE0", "#2A3568"],
};

/** Faceted architectural crest for members without a photograph. */
export function CrestEmblem({ tone, className = "" }: { tone: ToneName; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [goldL, goldD, glassL, glassD] = FACETS[tone];
  const outer: [number, number][] = [
    [60, 6],
    [108, 34],
    [108, 86],
    [60, 114],
    [12, 86],
    [12, 34],
  ];
  const fill = (i: number) => (i % 3 === 0 ? `url(#${uid}g)` : i % 3 === 1 ? `url(#${uid}s)` : `url(#${uid}d)`);
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 120 120"
      className={className}
      style={{ filter: "drop-shadow(0 14px 18px rgba(8,14,40,0.4))" }}
    >
      <defs>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={goldL} />
          <stop offset="100%" stopColor={goldD} />
        </linearGradient>
        <linearGradient id={`${uid}s`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={glassL} stopOpacity="0.9" />
          <stop offset="100%" stopColor={glassD} stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${uid}d`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={glassD} />
          <stop offset="100%" stopColor="#0C1440" />
        </linearGradient>
      </defs>
      {outer.map((pt, i) => {
        const next = outer[(i + 1) % outer.length]!;
        return (
          <polygon
            key={i}
            points={`60,60 ${pt[0]},${pt[1]} ${next[0]},${next[1]}`}
            fill={fill(i)}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
        );
      })}
      <polygon
        points="60,36 82,48 82,72 60,84 38,72 38,48"
        fill="none"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="0.8"
      />
      <polygon points="60,36 82,48 60,60 38,48" fill="rgba(255,255,255,0.22)" />
    </svg>
  );
}
