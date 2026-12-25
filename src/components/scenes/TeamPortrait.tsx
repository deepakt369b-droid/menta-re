import type { TeamProfile } from "@/lib/team";
import { cn } from "@/lib/utils";

/** A client photograph, or an empty panel of the same shape until one is supplied. */
export function TeamPortrait({
  profile,
  squareClassName,
}: {
  profile: TeamProfile;
  /** Extra classes for square CMS uploads, which are not cutouts. */
  squareClassName?: string;
}) {
  const { portrait } = profile;
  if (!portrait) {
    return (
      <div
        aria-hidden
        data-portrait-blank
        className="mx-auto aspect-[4/5] h-full max-w-full border border-white/20 bg-white/[0.07]"
      />
    );
  }
  // Site portraits are transparent cutouts that stand on the floor; uploads are square photos.
  const isCutout = portrait.height > portrait.width;
  return (
    <img
      src={portrait.src}
      alt={portrait.alt}
      width={portrait.width}
      height={portrait.height}
      loading="lazy"
      decoding="async"
      className={cn(
        "h-full w-full object-bottom",
        isCutout ? "object-contain" : cn("object-cover", squareClassName),
      )}
    />
  );
}
