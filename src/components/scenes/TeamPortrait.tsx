import { initialsOf, type TeamProfile } from "@/lib/team";
import { cn } from "@/lib/utils";

/** Stock placeholders get no alternative text: they must not be named as the person. */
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
        className="flex h-full w-full items-center justify-center font-jakarta text-[8rem] font-bold text-white/25"
      >
        {initialsOf(profile.name)}
      </div>
    );
  }
  // Site portraits are transparent cutouts that stand on the floor; uploads are square photos.
  const isCutout = portrait.height > portrait.width;
  return (
    <img
      src={portrait.src}
      alt={portrait.illustrative ? "" : portrait.alt}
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
