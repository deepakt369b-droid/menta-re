import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { useScene } from "@/lib/motion";
import type { TeamProfile } from "@/lib/team";
import { SceneIndex, sceneVars } from "./SceneIndex";
import { TeamPortrait } from "./TeamPortrait";

/** The team as a line-up: scrolling brings each person forward in turn. */
export function TeamScene({ profiles }: { profiles: readonly TeamProfile[] }) {
  const root = useRef<HTMLElement>(null);
  const { active, pinned, goTo } = useScene(root, profiles.length);

  return (
    <section
      ref={root}
      aria-label="Our team"
      className="scene-root bg-brand text-white"
      style={sceneVars({ "--n": profiles.length })}
    >
      <div className="scene-stage py-16 lg:py-24 scene:py-0 phone:py-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-baseline justify-between gap-x-8 px-4 sm:px-6 lg:px-8 phone:absolute phone:inset-x-0 phone:top-[5.5rem] phone:z-20 scene:absolute scene:inset-x-0 scene:top-28 scene:z-20">
          <h2 className="text-[2rem] leading-tight lg:text-5xl phone:text-lg scene:text-2xl">
            Our team
          </h2>
          <Link
            to="/about"
            className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4"
          >
            About the firm
          </Link>
        </div>
        {/* On phones: the floor each person stands on, behind their name. */}
        <div
          aria-hidden
          data-fab-avoid
          className="hidden bg-brand-deep phone:absolute phone:inset-x-0 phone:bottom-0 phone:block phone:h-[calc(var(--bar)+17rem)]"
        />
        <ul
          tabIndex={pinned ? undefined : 0}
          aria-label="Team members"
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-6 lg:mx-auto lg:grid lg:max-w-7xl lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:px-8 scene:static scene:m-0 scene:block scene:max-w-none scene:p-0 phone:static phone:m-0 phone:block phone:p-0"
        >
          {profiles.map((profile, i) => (
            <li
              key={profile.slug}
              className="scene-step w-[82%] shrink-0 snap-center sm:w-[45%] phone:w-auto lg:w-auto scene:w-auto"
              style={{
                ...sceneVars({ "--i": i }),
                zIndex: pinned ? profiles.length - i : undefined,
              }}
              inert={pinned && i !== active}
            >
              <div className="scene-person aspect-[4/5] overflow-hidden bg-brand-deep phone:absolute phone:inset-x-0 phone:bottom-[calc(var(--bar)+17rem)] phone:top-32 phone:aspect-auto phone:overflow-visible phone:bg-transparent scene:absolute scene:bottom-14 scene:right-[21vw] scene:aspect-[4/5] scene:h-[min(76vh,48rem)] scene:overflow-visible scene:bg-transparent">
                <TeamPortrait
                  profile={profile}
                  squareClassName="scene:h-3/4 scene:translate-y-1/3"
                />
              </div>
              <div className="scene-text pt-5 phone:absolute phone:inset-x-4 phone:top-[calc(100%-var(--bar)-16rem)] phone:z-20 phone:p-0 scene:absolute scene:left-[max(2rem,calc(50vw-38rem))] scene:top-[26vh] scene:w-[31vw] scene:max-w-lg scene:p-0">
                <h3 className="text-balance text-3xl leading-[1.02] tracking-tight phone:text-[clamp(2rem,9.5vw,3.5rem)] scene:text-[clamp(3rem,5.2vw,5.25rem)]">
                  {profile.name}
                </h3>
                <p className="mt-3 text-lg font-semibold leading-snug text-signal phone:mt-2 phone:text-base">
                  {profile.title}
                </p>
                <p className="mt-4 leading-relaxed text-white/90 phone:mt-3 phone:leading-normal scene:text-lg">
                  {profile.shortSummary ?? profile.bio}
                </p>
                {profile.portrait?.illustrative && (
                  <p className="mt-4 text-sm text-white/80 phone:mt-2">Placeholder photo</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        {pinned && (
          <div
            className="absolute inset-x-0 bottom-0 z-20 bg-brand-deep phone:bottom-auto phone:top-20 phone:bg-transparent"
            data-fab-avoid
          >
            <div className="mx-auto max-w-7xl px-8 py-1.5 phone:px-4 phone:py-0">
              <SceneIndex
                dark
                label="People"
                names={profiles.map((profile) => profile.name)}
                active={active}
                onSelect={goTo}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
