import { Link } from "@tanstack/react-router";
import type { MouseEvent } from "react";
import { ArrowUpRight } from "@/components/icons/nvidia";
import type { TeamProfile } from "@/lib/team";
import { CARD_RADIUS_CLASS, FACE_AA_STYLE, toneNameFor, toneStyle } from "./cardTones";

type CardBackProps = {
  profile: TeamProfile;
  index: number;
  isFlipped: boolean;
  onFlipBack: () => void;
};

export function CardBack({ profile, index, isFlipped, onFlipBack }: CardBackProps) {
  const tone = toneNameFor(index);
  const tierLabel = profile.tier === "leadership" ? "Senior leadership" : "Associate";
  const summary = profile.shortSummary ?? profile.bio;
  const focus = profile.focusAreas.slice(0, 3);

  const handleSurfaceClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest("a, button")) return;
    onFlipBack();
  };

  return (
    <div
      data-tone={tone}
      onClick={handleSurfaceClick}
      className={`absolute inset-0 flex cursor-pointer flex-col overflow-hidden px-5 pb-3 text-left text-[color:var(--fg)] ${CARD_RADIUS_CLASS}`}
      style={{
        ...toneStyle(tone),
        transform: "rotateY(180deg)",
        ...FACE_AA_STYLE,
      }}
      aria-hidden={!isFlipped}
      inert={!isFlipped}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-[linear-gradient(180deg,var(--edge),transparent)]"
      />
      <div className="flex h-10 shrink-0 items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-jakarta text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--accent)]">
          <span aria-hidden className="h-px w-5 bg-[color:var(--accent)]" />
          {tierLabel}
        </span>
        <button
          type="button"
          onClick={onFlipBack}
          aria-pressed={isFlipped}
          aria-label={`Return ${profile.name} card to front`}
          className="inline-flex min-h-[32px] cursor-pointer items-center font-jakarta text-[11px] font-medium text-[color:var(--muted)] hover:text-[color:var(--fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]"
        >
          <span className="hidden pointer-coarse:inline">Tap anywhere to return</span>
          <span className="hidden pointer-fine:inline">Click anywhere to return</span>
        </button>
      </div>

      <h5 className="mt-8 font-editorial text-[26px] font-semibold leading-tight">{profile.name}</h5>
      <p className="mt-1.5 font-jakarta text-[13px] font-medium leading-snug text-[color:var(--muted)]">
        {profile.title}
      </p>

      <div className="mt-6 border-t border-[color:var(--hairline)] pt-5">
        <p className="line-clamp-4 font-jakarta text-[15px] leading-[1.6]">{summary}</p>
      </div>

      {focus.length > 0 && (
        <p className="mt-5 font-jakarta text-[12px] font-medium leading-relaxed text-[color:var(--muted)]">
          {focus.join(" · ")}
        </p>
      )}

      <div className="mt-auto border-t border-[color:var(--hairline)] pt-1">
        <Link
          to="/about"
          hash="team"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-jakarta text-sm font-semibold text-[color:var(--accent)] underline decoration-current underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]"
        >
          <span>Full profile on About</span>
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
