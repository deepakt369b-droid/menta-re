import { cn } from "@/lib/utils";

type Mark = "open" | "gap" | "draft" | "live" | "tested";

/** An invented register that shows the method. It is always labelled "Example". */
const CONTROLS: readonly { name: string; stages: readonly [string, Mark][] }[] = [
  {
    name: "Customer due diligence",
    stages: [
      ["Listed", "open"],
      ["Gap, high", "gap"],
      ["Drafted", "draft"],
      ["In use", "live"],
      ["Tested", "tested"],
    ],
  },
  {
    name: "Sanctions screening",
    stages: [
      ["Listed", "open"],
      ["Gap, medium", "gap"],
      ["Drafted", "draft"],
      ["In use", "live"],
      ["Tested", "tested"],
    ],
  },
  {
    name: "goAML reporting",
    stages: [
      ["Listed", "open"],
      ["No gap", "live"],
      ["No change", "live"],
      ["In use", "live"],
      ["Tested", "tested"],
    ],
  },
  {
    name: "Business risk assessment",
    stages: [
      ["Listed", "open"],
      ["Gap, high", "gap"],
      ["Drafted", "draft"],
      ["In use", "live"],
      ["Tested", "tested"],
    ],
  },
  {
    name: "Staff training",
    stages: [
      ["Listed", "open"],
      ["Gap, medium", "gap"],
      ["Planned", "draft"],
      ["In use", "live"],
      ["Tested", "tested"],
    ],
  },
  {
    name: "Board reporting",
    stages: [
      ["Listed", "open"],
      ["Gap, low", "gap"],
      ["Drafted", "draft"],
      ["In use", "live"],
      ["Tested", "tested"],
    ],
  },
];

const MARKS: Record<Mark, string> = {
  open: "border-2 border-muted-foreground",
  gap: "bg-signal",
  draft: "border-2 border-brand bg-[linear-gradient(135deg,var(--brand)_50%,transparent_50%)]",
  live: "bg-brand",
  tested: "bg-brand",
};

export function ExampleRegister({ stage, title }: { stage: number; title: string }) {
  return (
    <div
      role="img"
      aria-label={`Example compliance register after the ${title} step`}
      className="scene-fill flex h-full flex-col bg-background p-5 text-foreground sm:p-8 phone:pb-[calc(var(--bar)+0.5rem)] phone:pt-4"
    >
      <div className="flex items-baseline justify-between border-b-2 border-brand pb-3">
        <p className="font-jakarta text-lg font-bold text-brand sm:text-xl">Compliance register</p>
        <p className="text-sm text-muted-foreground">Example</p>
      </div>
      <div className="flex flex-1 flex-col">
        {CONTROLS.map((control) => {
          const [status, mark] = control.stages[stage] ?? control.stages[0]!;
          return (
            <div
              key={control.name}
              className="flex flex-1 items-center justify-between gap-4 border-b border-border py-3 last:border-0 phone:py-0 phone:text-sm"
            >
              <p className="font-medium">{control.name}</p>
              <p
                className={cn(
                  "flex w-32 shrink-0 items-center gap-2.5 text-sm",
                  mark === "gap" && "font-bold",
                )}
              >
                <span
                  className={cn("flex size-4 shrink-0 items-center justify-center", MARKS[mark])}
                >
                  {mark === "tested" && (
                    <svg
                      viewBox="0 0 12 12"
                      className="size-3"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                    >
                      <path d="m2.5 6.5 2.3 2.3 4.7-5.3" />
                    </svg>
                  )}
                </span>
                {status}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
