import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { services } from "@/lib/content";
import { useScene } from "@/lib/motion";
import { serviceGroups, servicesIn } from "@/lib/service-groups";
import { SceneIndex, sceneVars } from "./SceneIndex";

/** What we do: four disciplines, each with its photograph wiping up over the last. */
export function ServicesScene() {
  const root = useRef<HTMLElement>(null);
  const { active, pinned, goTo } = useScene(root, serviceGroups.length);

  return (
    <section
      ref={root}
      aria-label="What we do"
      className="scene-root bg-background"
      style={sceneVars({ "--n": serviceGroups.length })}
    >
      <div className="scene-stage pt-16 scene:pt-0 phone:pt-0">
        <h2 className="px-4 text-[2rem] leading-tight text-brand sm:px-6 lg:px-8 lg:text-5xl phone:absolute phone:bottom-[calc(var(--bar)+19rem)] phone:left-4 phone:z-10 phone:p-0 phone:text-lg scene:absolute scene:left-[max(2rem,calc(50vw-38rem))] scene:top-28 scene:z-10 scene:p-0 scene:text-2xl">
          What we do
        </h2>
        <ol className="mt-8 scene:mt-0 phone:mt-0">
          {serviceGroups.map((group, i) => (
            <li
              key={group.name}
              data-service-group
              className="scene-step pb-14 scene:pb-0 phone:pb-0"
              style={sceneVars({ "--i": i })}
              inert={pinned && i !== active}
            >
              <div className="scene-wipe aspect-[4/3] overflow-hidden bg-brand sm:aspect-[2/1] phone:absolute phone:inset-x-0 phone:bottom-[calc(var(--bar)+21.5rem)] phone:top-16 phone:aspect-auto scene:absolute scene:inset-y-0 scene:left-1/2 scene:right-0 scene:aspect-auto">
                <img
                  src={group.image.src}
                  alt={group.image.alt}
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="h-full w-full object-cover"
                  style={{ objectPosition: group.image.position }}
                />
              </div>
              <div className="scene-text px-4 pt-6 sm:px-6 lg:px-8 phone:absolute phone:inset-x-4 phone:top-[calc(100%-var(--bar)-18.5rem)] phone:p-0 scene:absolute scene:left-[max(2rem,calc(50vw-38rem))] scene:right-[calc(50%+3rem)] scene:top-[24vh] scene:p-0">
                <h3 className="text-balance text-4xl leading-[1.02] tracking-tight text-brand phone:whitespace-nowrap phone:text-[clamp(1.75rem,9.2vw,3.5rem)] scene:text-[clamp(3rem,5.4vw,5.5rem)]">
                  {group.name}
                </h3>
                <ul className="mt-6 phone:mt-4 scene:mt-10">
                  {servicesIn(group).map((service) => (
                    <li key={service.slug} className="border-t border-border">
                      <Link
                        to="/services/$slug"
                        params={{ slug: service.slug }}
                        className="block py-4 text-lg phone:py-3 font-semibold text-foreground underline-offset-4 transition-transform duration-300 hover:translate-x-1 hover:text-brand hover:underline motion-reduce:transform-none lg:text-xl"
                      >
                        {service.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <div className="px-4 pb-16 sm:px-6 lg:px-8 phone:p-0 scene:absolute scene:bottom-8 scene:left-[max(2rem,calc(50vw-38rem))] scene:p-0">
          {pinned && (
            <div className="phone:absolute phone:inset-x-4 phone:bottom-[calc(var(--bar)+18.75rem)] phone:z-20">
              <SceneIndex
                label="Disciplines"
                names={serviceGroups.map((group) => group.name)}
                active={active}
                onSelect={goTo}
              />
            </div>
          )}
          <Link
            to="/services"
            className="inline-flex min-h-11 items-center font-semibold text-brand phone:absolute phone:bottom-[calc(var(--bar)+0.75rem)] phone:left-4 underline underline-offset-4"
          >
            See all {services.length} services
          </Link>
        </div>
      </div>
    </section>
  );
}
