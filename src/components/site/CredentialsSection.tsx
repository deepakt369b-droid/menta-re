const CREDENTIALS = [
  { title: "Led by an ex-regulator", text: "Advisory led by a former Central Bank examiner" },
  { title: "One team, end to end", text: "One team, from first advisory to independent audit" },
];

/** The firm's experience, set as type. The figure is the point, so it gets the room. */
export function CredentialsSection() {
  return (
    <section id="credentials" aria-label="Experience" className="bg-background py-20 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-end gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        <div className="lg:col-span-7">
          <h2 className="sr-only">Our experience</h2>
          <p
            className="font-jakarta text-[clamp(8rem,24vw,22rem)] font-bold leading-[0.8] tracking-[-0.06em] text-brand"
            data-clip
          >
            70+
          </p>
          <p className="mt-8 max-w-md text-xl leading-snug text-foreground lg:mt-12 lg:text-2xl">
            Combined senior years in regulation, banking and audit
          </p>
        </div>
        <ul className="space-y-10 lg:col-span-5 lg:space-y-16">
          {CREDENTIALS.map((item) => (
            <li key={item.title} data-reveal>
              <h3 className="text-3xl leading-tight tracking-tight text-brand lg:text-[2.75rem]">
                {item.title}
              </h3>
              <p className="mt-3 text-lg text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
