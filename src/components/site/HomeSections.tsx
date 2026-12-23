import { Link } from "@tanstack/react-router";
import { services } from "@/lib/content";

/** Full-width Dubai skyline that drifts as the panel passes over it. */
export function RemediationBanner() {
  const service = services.find((item) => item.slug === "gap-assessments-remediation");
  if (!service) return null;
  return (
    <section className="relative overflow-clip bg-brand-deep" aria-label={service.title}>
      <div
        className="cover-under h-[60vw] overflow-hidden sm:h-[50vw] lg:absolute lg:inset-0 lg:h-auto"
        data-parallax
      >
        <img
          src="/images/home/banner.webp"
          alt="Dubai Marina towers under a blue sky"
          width={1920}
          height={840}
          loading="lazy"
          className="h-full w-full object-cover object-[50%_80%]"
        />
      </div>
      <div className="cover-over relative mx-auto max-w-7xl lg:px-8 lg:pb-0 lg:pt-[55vh]">
        <div className="bg-brand px-4 py-10 text-white sm:px-6 lg:max-w-2xl lg:p-12" data-clip>
          <h2 className="text-balance text-[2rem] leading-tight lg:text-5xl">{service.title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-white/90">{service.summary}</p>
          <Link
            to="/services/$slug"
            params={{ slug: service.slug }}
            className="mt-6 inline-flex min-h-11 items-center font-semibold text-signal underline underline-offset-4"
          >
            See how remediation works
          </Link>
        </div>
      </div>
    </section>
  );
}
