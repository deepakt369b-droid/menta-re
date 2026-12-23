export type Box = { left: number; top: number; width: number; height: number };
export type Pose = { x: number; y: number; scale: number };

const STILL: Pose = { x: 0, y: 0, scale: 1 };

/**
 * Where the globe sits between its two slots. The pose is applied to the hero
 * slot's content about its centre: progress 0 covers the hero slot, 1 the dock.
 */
export function globePose(hero: Box, dock: Box | null | undefined, progress: number): Pose {
  if (!dock || dock.width <= 0 || hero.width <= 0) return STILL;
  const t = Math.min(1, Math.max(0, progress));
  // Sine ease in and out, so it never reverses.
  const eased = (1 - Math.cos(Math.PI * t)) / 2;
  return {
    x: (dock.left + dock.width / 2 - (hero.left + hero.width / 2)) * eased,
    y: (dock.top + dock.height / 2 - (hero.top + hero.height / 2)) * eased,
    scale: 1 + (dock.width / hero.width - 1) * eased,
  };
}
