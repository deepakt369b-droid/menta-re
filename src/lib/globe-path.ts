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

type Ring = { orbit: number; bandTilt: number; axialTilt: number; near: number };
type Letters = { bottom: number; top: number; inner: number; outer: number };

/**
 * The strip of screen the band's front letters pass through, in globe radii above (hi)
 * and below (lo) the front of the ring. The axial tilt lifts them on one side and drops
 * them on the other, so it is measured all the way round rather than assumed.
 */
export function bandStrip(lift: number, ring: Ring, letters: Letters) {
  const middle = lift - Math.sin(ring.bandTilt) * ring.orbit;
  let lo = 0;
  let hi = 0;
  for (let turn = 0; turn < Math.PI * 2; turn += 0.005) {
    for (const radius of [letters.inner, letters.outer]) {
      for (const y of [letters.bottom, letters.top]) {
        const z = y * Math.sin(ring.bandTilt) + radius * Math.cos(turn) * Math.cos(ring.bandTilt);
        if (z <= ring.near) continue;
        const tipped =
          y * Math.cos(ring.bandTilt) - radius * Math.cos(turn) * Math.sin(ring.bandTilt);
        const height =
          radius * Math.sin(turn) * Math.sin(ring.axialTilt) +
          (tipped + lift) * Math.cos(ring.axialTilt);
        lo = Math.min(lo, height - middle);
        hi = Math.max(hi, height - middle);
      }
    }
  }
  return { lo: lo - 0.02, hi: hi + 0.02 };
}
