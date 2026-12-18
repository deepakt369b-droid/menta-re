import type { CSSProperties } from "react";

/** Three flush-slice tones, cycled by card index so neighbours always contrast at the seam. */
export type ToneName = "sapphire" | "champagne" | "obsidian";

type Tone = {
  background: string;
  fg: string;
  muted: string;
  accent: string;
  hairline: string;
  edge: string;
  shadow: string;
};

/**
 * Text colours are chosen for >= 4.5:1 against the lightest/darkest stop of each gradient:
 * sapphire (white on #4465D6 = 5.2), champagne (#0C1440 / #3A4468 / #5E3E04 on #D8C49A),
 * obsidian (white / #C9D2EE / #F5B335 on #162044).
 */
export const TONES: Record<ToneName, Tone> = {
  sapphire: {
    background: "linear-gradient(165deg,#2B4EC2 0%,#1F3998 52%,#4465D6 100%)",
    fg: "#FFFFFF",
    muted: "#EEF2FF",
    accent: "#FFE2A0",
    hairline: "rgba(255,255,255,0.32)",
    edge: "rgba(255,255,255,0.1)",
    shadow: "shadow-[0_22px_48px_-20px_rgba(12,20,64,0.34)]",
  },
  champagne: {
    background: "linear-gradient(165deg,#F4EFE3 0%,#E7DCC4 55%,#D8C49A 100%)",
    fg: "#0C1440",
    muted: "#3A4468",
    accent: "#5E3E04",
    hairline: "rgba(12,20,64,0.24)",
    edge: "rgba(255,255,255,0.45)",
    shadow: "shadow-[0_22px_44px_-22px_rgba(70,52,20,0.32)]",
  },
  obsidian: {
    background: "linear-gradient(165deg,#0E142D 0%,#090E22 55%,#162044 100%)",
    fg: "#FFFFFF",
    muted: "#C9D2EE",
    accent: "#F5B335",
    hairline: "rgba(255,255,255,0.2)",
    edge: "rgba(255,255,255,0.1)",
    shadow: "shadow-[0_22px_48px_-20px_rgba(12,20,64,0.34)]",
  },
};

const ORDER: readonly ToneName[] = ["sapphire", "champagne", "obsidian"];

export function toneNameFor(index: number): ToneName {
  return ORDER[((index % ORDER.length) + ORDER.length) % ORDER.length] ?? "sapphire";
}

/** CSS custom properties consumed by the front and back faces. */
export function toneStyle(tone: ToneName): CSSProperties {
  const t = TONES[tone];
  return {
    background: t.background,
    ["--fg" as string]: t.fg,
    ["--muted" as string]: t.muted,
    ["--accent" as string]: t.accent,
    ["--hairline" as string]: t.hairline,
    ["--edge" as string]: t.edge,
  };
}

export const PANEL_HEIGHT_CLASS = "h-[480px] sm:h-[510px] lg:h-[580px]";

export const CARD_RADIUS_CLASS = "rounded-[18px]";

/**
 * Anti-aliased 3D face: transparent outline + clip-path + isolation keep rounded edges razor clean in Chromium
 * while rotating (no outer border or ring on the rotating face).
 */
export const FACE_AA_STYLE: CSSProperties = {
  outline: "1px solid transparent",
  clipPath: "inset(0 round 18px)",
  isolation: "isolate",
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
};

/** Ground shadow class for the static layer under each card. */
export function shadowClassFor(tone: ToneName): string {
  return TONES[tone].shadow;
}
