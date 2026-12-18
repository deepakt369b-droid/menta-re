import type { CSSProperties } from "react";
import type { TeamProfile } from "@/lib/team";
import { CrestEmblem } from "./CrestEmblem";
import { SilkAura } from "./SilkAura";
import { CARD_RADIUS_CLASS, FACE_AA_STYLE, toneNameFor, toneStyle } from "./cardTones";

type CardFrontProps = {
  profile: TeamProfile;
  index: number;
  isFlipped: boolean;
  glare: { x: number; y: number; active: boolean };
  parallax: { x: number; y: number };
  onFlip: () => void;
};

const EYEBROW = "font-jakarta text-[9px] font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]";

export function CardFront({ profile, index, isFlipped, glare, parallax, onFlip }: CardFrontProps) {
  const tone = toneNameFor(index);
  const tierLabel = profile.tier === "leadership" ? "Senior leadership" : "Associate";
  const credentials = profile.credentials.slice(0, 3);

  const portraitTransform: CSSProperties = {
    transform: `translate3d(${parallax.x.toFixed(2)}px, ${parallax.y.toFixed(2)}px, 0)`,
    transition: glare.active
      ? "transform 120ms ease-out"
      : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <div
      data-tone={tone}
      className={`absolute inset-0 overflow-hidden text-[color:var(--fg)] ${CARD_RADIUS_CLASS}`}
      style={{
        ...toneStyle(tone),
        ...FACE_AA_STYLE,
      }}
      aria-hidden={isFlipped}
      inert={isFlipped}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-[linear-gradient(180deg,var(--edge),transparent)]"
      />
      <button
        type="button"
        onClick={onFlip}
        aria-pressed={isFlipped}
        aria-label={`Flip ${profile.name} profile card`}
        className="relative z-10 flex h-full w-full cursor-pointer flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[color:var(--accent)]"
      >
        {/* Top strip: tier only */}
        <div className="flex h-10 shrink-0 items-center px-5">
          <span className="flex items-center gap-2 font-jakarta text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--accent)]">
            <span aria-hidden className="h-px w-5 bg-[color:var(--accent)]" />
            {tierLabel}
          </span>
        </div>

        {/* Portrait zone: aura + bottom-anchored subject */}
        <div data-portrait-zone className="relative min-h-0 flex-1">
          <SilkAura tone={tone} />
          <div
            style={portraitTransform}
            className="absolute inset-x-0 bottom-0 flex items-end justify-center"
          >
            {profile.portrait ? (
              <img
                src={profile.portrait.src}
                alt={profile.portrait.alt}
                width={profile.portrait.width}
                height={profile.portrait.height}
                loading="lazy"
                decoding="async"
                className="h-[290px] w-auto max-w-[92%] translate-y-2.5 object-contain object-bottom sm:h-[305px] lg:h-[340px]"
              />
            ) : (
              <CrestEmblem tone={tone} className="mb-12 size-[170px] lg:size-[190px]" />
            )}
          </div>
        </div>

        {/* Fixed editorial strip */}
        <div className="relative flex h-[160px] shrink-0 flex-col border-t border-[color:var(--hairline)] px-5 pb-3.5 pt-3">
          <h4 className="font-editorial text-[24px] font-semibold leading-tight lg:text-[26px]">
            {profile.name}
          </h4>
          <div className="mt-2 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4">
            <div>
              <p className={EYEBROW}>Role</p>
              <p className="mt-1 font-jakarta text-[12px] font-medium leading-snug">{profile.title}</p>
            </div>
            {credentials.length > 0 && (
              <div>
                <p className={EYEBROW}>Credentials</p>
                <p
                  className="mt-1 font-jakarta text-[12px] font-medium leading-snug"
                  aria-label={`${profile.name} credentials`}
                >
                  {credentials.join(" · ")}
                </p>
              </div>
            )}
          </div>
          <p className="mt-auto font-jakarta text-[11px] font-semibold text-[color:var(--accent)]">
            <span data-flip-cue="coarse" className="hidden pointer-coarse:inline">
              Tap for summary
            </span>
            <span data-flip-cue="fine" className="hidden pointer-fine:inline">
              Click for summary
            </span>
          </p>
        </div>
      </button>
    </div>
  );
}
