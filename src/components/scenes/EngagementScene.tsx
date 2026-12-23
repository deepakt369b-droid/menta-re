import { useRef } from "react";
import { engagement } from "@/lib/content";
import { useScene } from "@/lib/motion";
import { ExampleRegister } from "./ExampleRegister";
import { SceneIndex, sceneVars } from "./SceneIndex";

/** How we work: one compliance register, filled in further at each of the five steps. */
export function EngagementScene() {
  const root = useRef<HTMLElement>(null);
  const { active, pinned, goTo } = useScene(root, engagement.length);

  return (
    <section
      ref={root}
      aria-label="How we work"
      className="scene-root bg-secondary"
      style={sceneVars({ "--n": engagement.length })}
    >
      <div className="scene-stage py-16 lg:py-24 scene:py-0 phone:py-0">
        <div className="relative mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-[2rem] leading-tight text-brand lg:text-5xl phone:absolute phone:left-4 phone:top-[5.75rem] phone:text-lg scene:absolute scene:left-8 scene:top-28 scene:text-2xl">
            How we work
          </h2>
          {/* The sheet itself never moves; each step only fills in more of it. */}
          <div
            aria-hidden
            data-fab-avoid
            className="hidden bg-background shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)] phone:absolute phone:inset-x-4 phone:bottom-0 phone:block phone:h-[calc(var(--bar)+max(100svh-24.5rem,16rem))] phone:[@media(max-height:639px)]:h-[calc(var(--bar)+100svh-16rem)] scene:absolute scene:right-8 scene:top-[19vh] scene:block scene:h-[62vh] scene:w-[46%] scene:-rotate-2"
          />
          <ol>
            {engagement.map((step, i) => (
              <li
                key={step.title}
                className="scene-step mt-12 grid gap-8 lg:grid-cols-2 scene:mt-0 scene:block phone:mt-0 phone:block"
                style={sceneVars({ "--i": i })}
                inert={pinned && i !== active}
              >
                <div className="scene-text phone:absolute phone:inset-x-4 phone:top-[7.5rem] scene:absolute scene:left-8 scene:top-[21vh] scene:w-[43%]">
                  <h3 className="text-4xl leading-none tracking-tight text-brand phone:text-[clamp(2.5rem,12vw,5rem)] scene:text-[clamp(3.5rem,6.6vw,6.5rem)]">
                    {step.title}
                  </h3>
                  <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground phone:hidden scene:mt-7">
                    {step.detail}
                  </p>
                  <p className="hidden leading-snug text-foreground phone:mt-3 phone:block">
                    {step.text}
                  </p>
                  <p className="mt-6 font-semibold text-foreground phone:mt-4 phone:[@media(max-height:639px)]:hidden">
                    What you receive
                  </p>
                  <ul className="mt-2 max-w-lg list-disc space-y-1 pl-5 text-foreground marker:text-signal-deep phone:text-sm phone:[@media(max-height:639px)]:hidden">
                    {step.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="phone:absolute phone:inset-x-4 phone:bottom-0 phone:h-[calc(var(--bar)+max(100svh-24.5rem,16rem))] phone:[@media(max-height:639px)]:h-[calc(var(--bar)+100svh-16rem)] scene:absolute scene:right-8 scene:top-[19vh] scene:h-[62vh] scene:w-[46%] scene:-rotate-2">
                  <ExampleRegister stage={i} title={step.title} />
                </div>
              </li>
            ))}
          </ol>
          {pinned && (
            <div className="absolute bottom-8 left-8 z-20 phone:bottom-auto phone:left-4 phone:right-4 phone:top-20">
              <SceneIndex
                label="Steps"
                names={engagement.map((step) => step.title)}
                active={active}
                onSelect={goTo}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
