import { company, differentiators } from "@/lib/content";

const HEADING =
  "text-balance text-[2.25rem] leading-[1.04] tracking-tight lg:text-[clamp(2.75rem,4.6vw,4.5rem)]";

export function CredentialStrip() {
  return (
    <dl className="mt-10 grid gap-6 border-t border-white/25 pt-6 sm:grid-cols-3">
      {company.proofPoints.map((point) => (
        <div key={point.value}>
          <dt className="font-jakarta text-2xl font-bold">{point.value}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-white/85">{point.label}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PurposeSection() {
  const statements = [
    { name: "Vision", text: company.vision },
    { name: "Mission", text: company.mission },
  ];
  return (
    <section aria-labelledby="purpose-heading" className="bg-background py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="purpose-heading" className={`max-w-4xl text-brand ${HEADING}`} data-clip>
          Trust is built on how you operate
        </h2>
        <div className="mt-14 lg:mt-24">
          {statements.map((statement) => (
            <div
              key={statement.name}
              className="grid gap-3 border-t border-border py-8 lg:grid-cols-12 lg:gap-8 lg:py-12"
            >
              <h3 className="text-xl text-brand lg:col-span-3">{statement.name}</h3>
              <p
                className="text-pretty font-jakarta text-2xl font-bold leading-[1.25] lg:col-span-9 lg:text-[clamp(1.75rem,2.7vw,2.5rem)]"
                data-clip
              >
                {statement.text}
              </p>
            </div>
          ))}
        </div>
        <ul
          aria-label="Core values"
          className="mt-6 flex flex-wrap gap-x-10 gap-y-6 lg:mt-10 lg:justify-between"
        >
          {company.values.map((value) => (
            <li
              key={value}
              data-scrub
              className="font-jakarta text-2xl font-bold text-brand lg:text-3xl"
            >
              {value}
              <span data-scrub-bar aria-hidden className="mt-3 block h-1 origin-left bg-signal" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function WhySection() {
  return (
    <section aria-labelledby="why-heading" className="bg-secondary py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-8">
        <div className="lg:col-span-5">
          <h2 id="why-heading" className={`text-brand lg:sticky lg:top-32 ${HEADING}`}>
            We understand both sides of compliance
          </h2>
        </div>
        <ul className="mt-12 lg:col-span-6 lg:col-start-7 lg:mt-0">
          {differentiators.map((item) => (
            <li
              key={item.title}
              className="border-t border-muted-foreground/30 py-8 lg:py-12"
              data-reveal
            >
              <h3 className="text-balance text-2xl leading-tight text-brand lg:text-4xl">
                {item.title}
              </h3>
              <p className="mt-4 text-lg font-medium leading-snug">{item.text}</p>
              <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
