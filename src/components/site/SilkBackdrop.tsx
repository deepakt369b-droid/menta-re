interface SilkBackdropProps {
  variant: "light" | "dark";
  className?: string;
}

/**
 * Pure CSS layered silk gradient mesh matching the WebGL silk shader palette.
 * Serves as the instant-paint base layer under SilkShaderCanvas (preventing any
 * black flash during WebGL boot/handoff/resize) and as the sole backdrop on
 * mobile (< 1024px) and prefers-reduced-motion.
 */
export function SilkBackdrop({ variant, className = "" }: SilkBackdropProps) {
  const isDark = variant === "dark";
  const background = isDark
    ? [
        "radial-gradient(65% 65% at 78% 24%, rgba(50, 75, 181, 0.38), transparent 62%)",
        "radial-gradient(85% 75% at 18% 82%, rgba(28, 44, 120, 0.34), transparent 65%)",
        "linear-gradient(135deg, #090E2E 0%, #0E1647 52%, #1C2C78 100%)",
      ].join(", ")
    : [
        "radial-gradient(75% 60% at 86% 12%, rgba(254, 247, 231, 0.85), transparent 55%)",
        "radial-gradient(95% 75% at 14% 20%, rgba(255, 255, 255, 0.96), transparent 56%)",
        "radial-gradient(85% 70% at 68% 64%, rgba(221, 231, 250, 0.88), transparent 60%)",
        "radial-gradient(90% 80% at 22% 84%, rgba(203, 217, 246, 0.65), transparent 64%)",
        "linear-gradient(135deg, #FFFFFF 0%, #F3F7FE 48%, #DDE7FA 100%)",
      ].join(", ");

  return (
    <div
      aria-hidden
      data-silk-backdrop={variant}
      style={{ background }}
      className={className}
    />
  );
}
