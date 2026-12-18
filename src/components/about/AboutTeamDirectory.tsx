import { GoldTab, PEARL_CARD } from "@/components/about/AboutSections";
import { StaggerReveal } from "@/components/site/MotionPrimitives";
import { initialsOf, type TeamProfile } from "@/lib/team";

interface AboutTeamDirectoryProps {
  profiles: readonly TeamProfile[];
}

export function AboutTeamDirectory({ profiles }: AboutTeamDirectoryProps) {
  const leaders = profiles.filter((p) => p.tier === "leadership");
  const associates = profiles.filter((p) => p.tier === "associate");

  return (
    <section id="team" aria-labelledby="team-heading" className="scroll-mt-[96px] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="font-jakarta mb-3 text-sm font-semibold text-[#1E2A68]">
            Senior leadership
          </p>
          <h2
            id="team-heading"
            className="font-editorial text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]"
          >
            Regulatory and banking leadership.
          </h2>
          <p className="mt-3 max-w-2xl font-jakarta text-pretty text-base text-[#475569]">
            Advisory led by a former Central Bank examiner alongside senior practitioners across
            banking, internal audit, GRC technology, and AML/CFT compliance.
          </p>
        </div>

        {/* Tier 1: Senior Leadership (2-column executive dossier cards) */}
        <ul
          aria-label="Senior leadership"
          className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-2"
        >
          {leaders.map((leader, idx) => (
            <li key={leader.slug}>
              <StaggerReveal index={idx % 2} className="h-full">
                <article className={`${PEARL_CARD} flex h-full flex-col justify-between p-7 lg:p-9`}>
                  <GoldTab />

                  <div>
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      <div className="size-24 shrink-0 overflow-hidden rounded-[12px] bg-[radial-gradient(circle_at_50%_35%,#1E2E78_0%,#0C1440_75%)] sm:size-28">
                        {leader.portrait ? (
                          <img
                            src={leader.portrait.src}
                            alt={leader.portrait.alt}
                            width={leader.portrait.width}
                            height={leader.portrait.height}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(155deg,#0B133D_0%,#162363_100%)]">
                            <span
                              aria-hidden
                              className="font-editorial text-2xl font-semibold text-[#F5B335]"
                            >
                              {initialsOf(leader.name)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="font-editorial text-2xl font-semibold leading-tight text-[#0C1440]">
                          {leader.name}
                        </h4>
                        <p className="mt-1 font-jakarta text-sm font-semibold text-[#1E2A68]">
                          {leader.title}
                        </p>

                        {leader.credentials.length > 0 && (
                          <ul
                            className="mt-3 flex flex-wrap gap-1.5"
                            aria-label={`${leader.name} credentials`}
                          >
                            {leader.credentials.map((cred) => (
                              <li
                                key={cred}
                                className="rounded-[4px] border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-0.5 font-jakarta text-[11px] font-medium text-[#1E2A68]"
                              >
                                {cred}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <p className="mt-5 text-pretty font-jakarta text-[14.5px] leading-relaxed text-[#334155]">
                      {leader.bio}
                    </p>
                  </div>

                  {leader.focusAreas.length > 0 && (
                    <div className="mt-6 border-t border-[#E2E8F0] pt-4">
                      <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                        Core focus
                      </p>
                      <p className="mt-1 font-jakarta text-xs font-medium text-[#1E2A68]">
                        {leader.focusAreas.join(" · ")}
                      </p>
                    </div>
                  )}
                </article>
              </StaggerReveal>
            </li>
          ))}
        </ul>

        {/* Tier 2: Associates (3-column architectural row with sculpted monogram badges) */}
        {associates.length > 0 && (
          <div className="mt-14 border-t border-[#CBD5E1] pt-12">
            <h3 className="font-editorial text-2xl font-semibold text-[#0C1440]">Associates</h3>
            <ul
              aria-label="Advisory associates"
              className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3"
            >
              {associates.map((associate, idx) => (
                <li key={associate.slug}>
                  <StaggerReveal index={idx % 3} className="h-full">
                    <article className={`${PEARL_CARD} flex h-full flex-col p-6 lg:p-7`}>
                      <GoldTab />

                      <div className="flex items-center gap-4 pt-1">
                        {associate.portrait ? (
                          <div className="size-16 shrink-0 overflow-hidden rounded-full border border-[#CBD5E1] bg-[#0C1440]">
                            <img
                              src={associate.portrait.src}
                              alt={associate.portrait.alt}
                              width={associate.portrait.width}
                              height={associate.portrait.height}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                        ) : (
                          <div className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#F5B335]/60 bg-[#0C1440] shadow-[0_10px_24px_-12px_rgba(12,20,64,0.55)]">
                            <span
                              aria-hidden
                              className="font-editorial text-lg font-semibold tracking-wide text-[#F5B335]"
                            >
                              {initialsOf(associate.name)}
                            </span>
                          </div>
                        )}

                        <div className="min-w-0">
                          <h4 className="font-editorial text-xl font-semibold leading-tight text-[#0C1440]">
                            {associate.name}
                          </h4>
                          <p className="mt-0.5 font-jakarta text-xs font-semibold text-[#1E2A68]">
                            {associate.title}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 flex-1 text-pretty font-jakarta text-sm leading-relaxed text-[#475569]">
                        {associate.bio}
                      </p>

                      {associate.credentials.length > 0 && (
                        <ul
                          className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-3"
                          aria-label={`${associate.name} credentials`}
                        >
                          {associate.credentials.map((cred) => (
                            <li
                              key={cred}
                              className="rounded-[4px] border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 font-jakarta text-[11px] font-medium text-[#1E2A68]"
                            >
                              {cred}
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </StaggerReveal>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
