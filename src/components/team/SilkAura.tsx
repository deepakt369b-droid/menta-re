import { useId } from "react";
import type { ToneName } from "./cardTones";

const PALETTE: Record<ToneName, { a: string; b: string; thread: string; glow: string; screen: boolean }> = {
  sapphire: { a: "#9FB8FF", b: "#E8EEFF", thread: "#FFFFFF", glow: "#8FB0FF", screen: true },
  champagne: { a: "#FFFFFF", b: "#D9B45F", thread: "#9E6E14", glow: "#FFF6DC", screen: false },
  obsidian: { a: "#5C6FB8", b: "#C3CBE0", thread: "#C3CBE0", glow: "#3B4C94", screen: true },
};

/** Translucent flowing silk behind a portrait or crest. Static SVG: nothing animates. */
export function SilkAura({ tone }: { tone: ToneName }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const p = PALETTE[tone];
  const blend = p.screen ? ({ mixBlendMode: "screen" } as const) : undefined;
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 400 380"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id={`${uid}glow`} cx="50%" cy="62%" r="58%">
          <stop offset="0%" stopColor={p.glow} stopOpacity="0.7" />
          <stop offset="100%" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}rib`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.a} stopOpacity="0.85" />
          <stop offset="100%" stopColor={p.b} stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id={`${uid}rib2`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.b} stopOpacity="0.7" />
          <stop offset="100%" stopColor={p.a} stopOpacity="0.1" />
        </linearGradient>
        <filter id={`${uid}blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <rect width="400" height="380" fill={`url(#${uid}glow)`} />
      <g filter={`url(#${uid}blur)`} style={blend}>
        <path
          d="M-30 280 C 40 150, 120 330, 205 200 S 360 90, 440 210 L440 400 L-30 400 Z"
          fill={`url(#${uid}rib)`}
          opacity="0.6"
        />
        <path
          d="M-30 330 C 70 230, 150 360, 250 250 S 380 200, 440 290 L440 400 L-30 400 Z"
          fill={`url(#${uid}rib2)`}
          opacity="0.55"
        />
        <path
          d="M60 40 C 150 110, 90 190, 210 150 S 330 40, 380 110 C 330 60, 250 170, 150 190 S 20 120, 60 40 Z"
          fill={`url(#${uid}rib)`}
          opacity="0.4"
        />
      </g>
      <g fill="none" stroke={p.thread} strokeWidth="1.1" opacity="0.45" style={blend}>
        <path d="M-10 250 C 80 170, 150 290, 230 190 S 370 110, 420 190" />
        <path d="M-10 275 C 90 205, 160 320, 250 225 S 380 160, 420 230" />
        <path d="M-10 300 C 100 250, 170 340, 260 260 S 390 220, 420 270" />
      </g>
    </svg>
  );
}
