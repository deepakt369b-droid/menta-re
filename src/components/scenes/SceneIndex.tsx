import { cn } from "@/lib/utils";

/** Named jump points for a pinned scene. Shows where you are and lets you skip. */
export function SceneIndex({
  label,
  names,
  active,
  onSelect,
  dark = false,
}: {
  label: string;
  names: readonly string[];
  active: number;
  onSelect: (step: number) => void;
  dark?: boolean;
}) {
  return (
    <nav aria-label={label}>
      <ol className="flex gap-x-6 phone:gap-x-1.5 xl:gap-x-8">
        {names.map((name, i) => (
          <li key={name} className="phone:flex-1">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={i === active ? "step" : undefined}
              className={cn(
                // On phones only bars fit: the names stay for screen readers.
                "phone:block phone:w-full phone:before:absolute phone:before:inset-x-0 phone:before:top-0 phone:before:h-1 phone:before:bg-current phone:before:opacity-25 phone:after:bottom-auto phone:after:top-0 phone:after:h-1",
                "relative min-h-11 text-left text-sm font-medium after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:origin-left after:bg-signal after:transition-transform after:duration-300",
                i === active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-50",
                dark ? "text-white" : "text-brand",
              )}
            >
              <span className="phone:sr-only">{name}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Inline custom properties for a scene root or step. */
export const sceneVars = (vars: Record<`--${string}`, number>) => vars as React.CSSProperties;
