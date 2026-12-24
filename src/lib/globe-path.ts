/** A globe on screen, in CSS pixels from the top left. */
export type Globe = { x: number; y: number; r: number };
export type View = { width: number; height: number };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Room above the globe for the section title, on upright screens. */
const TITLE_ROOM = 118;

/** Filling the screen behind the authorities. */
function risenGlobe({ width, height }: View): Globe {
  return {
    x: width / 2,
    y: height * 0.52,
    r:
      height > width
        ? Math.min(width * 0.77, height * 0.52 - TITLE_ROOM)
        : Math.min(height * 0.62, width * 0.47),
  };
}

/**
 * The globe between its two places: `horizon` in the hero, then filling the
 * screen. `rise` is how far the hero has scrolled away, 0 to 1.
 */
export function globePose(horizon: Globe, view: View, rise: number): Globe {
  const t = clamp01(rise);
  const eased = t * t * (3 - 2 * t);
  const end = risenGlobe(view);
  const between = (a: number, b: number) => a + (b - a) * eased;
  return {
    x: between(horizon.x, end.x),
    y: between(horizon.y, end.y),
    r: between(horizon.r, end.r),
  };
}

/**
 * Screen height of the front of the name band: near the bottom, but always clear
 * of the hero's last button. Its letters reach about 0.2 globe radii above it.
 */
export const bandLine = (viewHeight: number, contentBottom: number, r: number) =>
  Math.max(viewHeight * 0.87, contentBottom + 0.22 * r);

/** The name band belongs to the hero: it is gone before the authorities arrive. */
export const bandOpacity = (rise: number) => clamp01(1 - 2.5 * clamp01(rise));
