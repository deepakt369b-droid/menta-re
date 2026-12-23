import { useRef } from "react";
import { sectors } from "@/lib/content";
import { useScene } from "@/lib/motion";
import { sceneVars } from "./SceneIndex";

const audiences = [
  { title: "Financial institutions", list: sectors.fi },
  { title: "Designated non-financial businesses and professions", list: sectors.dnfbp },
];

/** Who we serve: the skyline opens to full screen, then the two client lists take turns. */
export function IndustriesScene() {
  const root = useRef<HTMLElement>(null);
  useScene(root, audiences.length);

  return (
    <section
      ref={root}
      id="industries"
      aria-label="Who we serve"
      className="scene-root scroll-mt-16 bg-background text-white"
      style={sceneVars({ "--n": audiences.length })}
    >
      <div className="scene-stage">
        <div className="scene-open relative overflow-hidden bg-brand-deep py-16 lg:py-24 scene:h-full scene:py-0 phone:h-full phone:py-0">
          <img
            src="/images/services/risk-advisory.webp"
            alt="Business Bay in Dubai at night, reflected in the water"
            width={1280}
            height={720}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[60%_50%]"
          />
          <div className="absolute inset-0 bg-brand-deep/75" />
          <div className="relative mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-[2rem] leading-tight lg:text-5xl phone:absolute phone:top-20 phone:text-lg scene:absolute scene:top-28 scene:text-2xl">
              Who we serve
            </h2>
            {audiences.map((audience, i) => (
              <div
                key={audience.title}
                className="scene-step mt-10 scene:mt-0 phone:mt-0"
                style={sceneVars({ "--i": i })}
              >
                <div className="scene-text phone:absolute phone:inset-x-4 phone:bottom-[calc(var(--bar)+2rem)] scene:absolute scene:inset-x-8 scene:top-[22vh] scene:grid scene:grid-cols-12 scene:gap-8">
                  <h3 className="text-xl text-signal lg:text-2xl scene:col-span-4 scene:pt-2">
                    {audience.title}
                  </h3>
                  <ul className="mt-4 scene:col-span-8 scene:mt-0">
                    {audience.list.map((sector) => (
                      <li
                        key={sector}
                        className="py-1 font-jakarta text-2xl font-bold leading-tight tracking-tight phone:text-[clamp(1.25rem,min(7vw,3.7svh),3rem)] scene:text-[clamp(1.75rem,min(3.6vw,6.2vh),3.5rem)]"
                      >
                        {sector}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
