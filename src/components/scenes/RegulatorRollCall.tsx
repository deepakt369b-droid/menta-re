import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { useScene } from "@/lib/motion";
import { AuthorityIndex } from "./AuthorityIndex";
import { authorityNames, sectors } from "./authorities";
import { sceneVars } from "./SceneIndex";

const count = authorityNames.length;

/** Rough width of a name in ems, so each one can be set as large as its line allows. */
const emWidth = (text: string) =>
  [...text].reduce(
    (sum, char) => sum + (/[A-Z&]/.test(char) ? 0.72 : /\w/.test(char) ? 0.52 : 0.3),
    0,
  );

/** The two ministries break before their last word on phones; the rest stay on one line. */
function phoneWidth(name: string) {
  const lastSpace = name.lastIndexOf(" ");
  if (emWidth(name) < 7 || lastSpace < 0) return emWidth(name);
  return Math.max(emWidth(name.slice(0, lastSpace)), emWidth(name.slice(lastSpace + 1)));
}

/** One authority at a time, over the globe that rose from the hero. */
export function RegulatorRollCall() {
  const root = useRef<HTMLElement>(null);
  const { active, pinned, goTo } = useScene(root, count);

  return (
    <section
      ref={root}
      className="scene-root text-center text-white"
      style={{ ...sceneVars({ "--n": count }), "--step": "22vh" } as React.CSSProperties}
      aria-label="UAE supervisory authorities"
    >
      <div className="scene-stage px-4 py-16 sm:px-6 lg:px-8 lg:py-24 scene:py-0 phone:py-0">
        <h2 className="text-[2rem] leading-tight lg:text-5xl phone:absolute phone:inset-x-4 phone:top-[5.5rem] phone:text-[clamp(1.125rem,5.6vw,2rem)] scene:absolute scene:inset-x-8 scene:top-28 scene:text-[2rem]">
          Who supervises your business
        </h2>
        {sectors.map((sector) => (
          <div key={sector.category} className="mt-14 phone:mt-0 scene:mt-0">
            {/* Pinned, the sector is named beside the jump points instead. */}
            <h3 className="text-xl phone:sr-only scene:sr-only">{sector.category}</h3>
            <ul>
              {sector.rows.map((row, i) => {
                const step = sector.first + i;
                return (
                  <li
                    key={row.authority}
                    className="scene-step py-6 phone:pointer-events-none phone:py-0 scene:pointer-events-none scene:py-0"
                    style={sceneVars({ "--i": step })}
                    inert={pinned && step !== active}
                  >
                    <div className="scene-text phone:absolute phone:inset-x-4 phone:top-[calc((100%-var(--bar))*0.29)] scene:absolute scene:inset-x-8 scene:top-[29vh]">
                      <div className="phone:flex phone:min-h-[30vw] phone:items-end phone:justify-center scene:flex scene:h-[27vh] scene:items-end scene:justify-center">
                        <p
                          className="authority-name text-balance font-jakarta font-bold leading-none tracking-[-0.03em]"
                          style={sceneVars({
                            "--em": emWidth(row.authority),
                            "--em-phone": phoneWidth(row.authority),
                          })}
                        >
                          {row.authority}
                        </p>
                      </div>
                      <p className="mx-auto mt-4 max-w-md text-balance text-lg leading-snug lg:text-2xl scene:mt-7 scene:max-w-xl">
                        {row.scope}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="phone:absolute phone:inset-x-4 phone:bottom-[calc(var(--bar)+0.75rem)] scene:absolute scene:inset-x-8 scene:bottom-6">
          <Link
            to="/uae-regulators"
            className="mt-10 inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4 phone:mt-0 scene:mb-5 scene:mt-0"
          >
            Read the UAE regulator guide
          </Link>
          {pinned && <AuthorityIndex active={active} onSelect={goTo} />}
        </div>
      </div>
    </section>
  );
}
