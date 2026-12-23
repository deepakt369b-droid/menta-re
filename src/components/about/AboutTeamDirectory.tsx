import { TeamPortrait } from "@/components/scenes/TeamPortrait";
import type { TeamProfile } from "@/lib/team";

function PlaceholderNote({ profile }: { profile: TeamProfile }) {
  if (!profile.portrait?.illustrative) return null;
  return <p className="mt-4 text-sm text-white/80">Placeholder photo</p>;
}

function Leader({ profile }: { profile: TeamProfile }) {
  return (
    <article className="grid items-end gap-6 border-t border-white/25 pt-8 phone:-mx-4 phone:block phone:border-0 phone:pt-0 lg:grid-cols-12 lg:gap-12 lg:pt-0">
      <div
        className="cover-under aspect-[4/5] max-w-sm overflow-hidden bg-brand-deep phone:max-w-none phone:pt-6 lg:col-span-4 lg:max-w-none"
        data-clip
      >
        <TeamPortrait profile={profile} />
      </div>
      <div className="cover-over bg-brand phone:px-4 phone:pb-16 phone:pt-6 lg:col-span-8 lg:self-center lg:py-12">
        <h4 className="text-balance text-[2.25rem] leading-[1.04] tracking-tight lg:text-[clamp(2.75rem,4.6vw,4.5rem)]">
          {profile.name}
        </h4>
        <p className="mt-3 text-lg font-semibold text-signal lg:text-xl">{profile.title}</p>
        <p className="mt-6 max-w-2xl text-pretty leading-relaxed text-white/90 lg:text-lg">
          {profile.bio}
        </p>
        <dl className="mt-8 grid max-w-2xl gap-5 sm:grid-cols-2">
          {profile.credentials.length > 0 && (
            <div>
              <dt className="text-sm text-white/80">Credentials</dt>
              <dd className="mt-1 leading-snug">{profile.credentials.join(", ")}</dd>
            </div>
          )}
          {profile.focusAreas.length > 0 && (
            <div>
              <dt className="text-sm text-white/80">Focus</dt>
              <dd className="mt-1 leading-snug">{profile.focusAreas.join(", ")}</dd>
            </div>
          )}
        </dl>
        <PlaceholderNote profile={profile} />
      </div>
    </article>
  );
}

function Associate({ profile }: { profile: TeamProfile }) {
  return (
    <article className="phone:-mx-4">
      <div
        className="cover-under aspect-[4/5] max-w-sm overflow-hidden bg-brand-deep phone:max-w-none phone:pt-6"
        data-clip
      >
        <TeamPortrait profile={profile} />
      </div>
      <div className="cover-over bg-brand pt-6 phone:px-4 phone:pb-16">
        <h4 className="text-3xl leading-tight">{profile.name}</h4>
        <p className="mt-2 font-semibold text-signal">{profile.title}</p>
        <p className="mt-4 text-pretty leading-relaxed text-white/90">{profile.bio}</p>
        {profile.credentials.length > 0 && (
          <p className="mt-4 text-white/90">{profile.credentials.join(", ")}</p>
        )}
        <PlaceholderNote profile={profile} />
      </div>
    </article>
  );
}

export function AboutTeamDirectory({ profiles }: { profiles: readonly TeamProfile[] }) {
  const leaders = profiles.filter((p) => p.tier === "leadership");
  const associates = profiles.filter((p) => p.tier === "associate");

  return (
    <section
      id="team"
      aria-labelledby="team-heading"
      className="scroll-mt-16 bg-brand py-20 text-white lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="team-heading"
          className="max-w-4xl text-balance text-[2.25rem] leading-[1.04] tracking-tight lg:text-[clamp(2.75rem,4.6vw,4.5rem)]"
        >
          Regulatory and banking leadership
        </h2>
        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white/90">
          Led by a former Central Bank examiner alongside senior practitioners in banking, internal
          audit, GRC technology and AML/CFT compliance.
        </p>

        <h3 className="sr-only">Senior leadership</h3>
        <ul
          aria-label="Senior leadership"
          className="mt-14 space-y-14 phone:space-y-0 lg:mt-20 lg:space-y-24"
        >
          {leaders.map((profile) => (
            <li key={profile.slug}>
              <Leader profile={profile} />
            </li>
          ))}
        </ul>

        {associates.length > 0 && (
          <>
            <h3 className="mt-20 text-3xl lg:mt-32 lg:text-5xl">Associates</h3>
            <ul
              aria-label="Advisory associates"
              className="mt-10 grid gap-x-8 gap-y-14 phone:block md:grid-cols-3"
            >
              {associates.map((profile) => (
                <li key={profile.slug}>
                  <Associate profile={profile} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
