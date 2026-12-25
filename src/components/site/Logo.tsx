import { LOGO_SHAPES, LOGO_SIZE, LOGO_VIEW_BOX } from "./logoPaths";

/**
 * The client's logo, shape for shape. `original` uses the file's own colours;
 * `white` fills every shape with the current text colour, for dark surfaces.
 */
export function Logo({
  tone,
  title,
  className,
}: {
  tone: "original" | "white";
  /** Accessible name; without it the logo is decoration. */
  title?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox={LOGO_VIEW_BOX}
      width={LOGO_SIZE.width}
      height={LOGO_SIZE.height}
      className={className}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      {LOGO_SHAPES.map((shape, i) => (
        <path
          key={i}
          transform={shape.transform}
          d={shape.d}
          fill={tone === "white" ? "currentColor" : shape.fill}
        />
      ))}
    </svg>
  );
}
