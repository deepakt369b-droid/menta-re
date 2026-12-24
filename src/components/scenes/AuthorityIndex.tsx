import { cn } from "@/lib/utils";
import { authorityNames as names, sectors } from "./authorities";

type Props = { active: number; onSelect: (step: number) => void };

function Jump({ step, active, onSelect }: Props & { step: number }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(step)}
      aria-current={step === active ? "step" : undefined}
      className={cn(
        "relative min-h-11 min-w-11 text-sm font-semibold phone:text-balance phone:leading-tight scene:whitespace-nowrap xl:text-base",
        "after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:bg-signal after:transition-transform after:duration-300",
        step === active
          ? "text-signal after:scale-x-100"
          : "text-white after:scale-x-0 hover:after:scale-x-50",
      )}
    >
      {names[step]}
    </button>
  );
}

/** Jump points for the authorities: all of them, or on phones the ones either side. */
export function AuthorityIndex({ active, onSelect }: Props) {
  const near = [active - 1, active, active + 1];
  const sector = sectors.filter(({ first }) => first <= active).at(-1);
  return (
    <>
      <nav
        aria-label="Authorities"
        data-fab-avoid
        className="flex justify-center gap-8 phone:hidden xl:gap-14"
      >
        {sectors.map(({ category, rows, first }) => (
          <div key={category}>
            <p className="text-[0.8125rem] xl:text-sm">{category}</p>
            <ul className="flex gap-3 xl:gap-5">
              {rows.map((row, i) => (
                <li key={row.authority}>
                  <Jump step={first + i} active={active} onSelect={onSelect} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <nav aria-label="Nearby authorities" data-fab-avoid className="hidden phone:block">
        <p className="text-sm">{sector?.category}</p>
        <ul className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3">
          {near.map((step, i) => (
            <li key={i} className={cn(i === 0 && "text-right", i === 2 && "text-left")}>
              {names[step] && <Jump step={step} active={active} onSelect={onSelect} />}
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
