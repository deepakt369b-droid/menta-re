import { PhotoChapter, type ChapterPhoto } from "@/components/site/PhotoChapter";
import { regulatoryMatrix, regulatoryPage } from "@/lib/content";

const photo = (src: string, alt: string, position: string): ChapterPhoto => ({
  src,
  alt,
  width: 1344,
  height: 756,
  position,
});

/** In the order of `regulatoryMatrix`. */
const CHAPTERS = [
  {
    summary:
      "Federal prudential, capital markets, financial free-zone and virtual-asset supervision of banks, insurers, brokerages, fintechs and VASPs.",
    image: photo(
      "/images/stock/regulators-financial.webp",
      "Waterside office towers at dusk",
      "20% 50%",
    ),
  },
  {
    summary:
      "AML/CFT oversight of real estate, precious metals and stones, corporate service providers, auditors and independent legal professionals.",
    image: photo(
      "/images/stock/regulators-dnfbp.webp",
      "A shaded stone colonnade with timber beams",
      "40% 50%",
    ),
  },
  {
    summary:
      "Reporting to the UAE FIU through goAML, Targeted Financial Sanctions, proliferation financing controls and national risk alignment.",
    image: photo(
      "/images/stock/regulators-federal.webp",
      "Abu Dhabi towers behind the flag of the United Arab Emirates",
      "60% 50%",
    ),
  },
];

const HEADING =
  "text-balance text-[2.25rem] leading-[1.04] tracking-tight text-brand lg:text-[clamp(2.75rem,4vw,4rem)]";
const LEAD = "mt-5 text-pretty text-lg leading-relaxed";

/** Who supervises whom, one photographed chapter per group of authorities. */
export function RegulatorChapters() {
  return (
    <section aria-label="UAE supervisory authorities">
      {regulatoryMatrix.map((sector, i) => {
        const chapter = CHAPTERS[i] ?? CHAPTERS[0]!;
        const id = `regulators-${i + 1}`;
        return (
          <PhotoChapter
            key={sector.category}
            id={id}
            labelledBy={`${id}-title`}
            image={chapter.image}
            className="scroll-mt-16"
          >
            <h2 id={`${id}-title`} className={HEADING} data-reveal>
              {sector.category}
            </h2>
            <p className={LEAD}>{chapter.summary}</p>
            <ul data-stagger className="mt-10 border-b border-border">
              {sector.rows.map((row) => (
                <li key={row.authority} className="border-t border-border py-6">
                  <h3 className="text-2xl text-brand lg:text-3xl">{row.authority}</h3>
                  <p className="mt-1 text-lg leading-snug">{row.scope}</p>
                  <p className="mt-1 text-muted-foreground">{row.jurisdiction}</p>
                </li>
              ))}
            </ul>
          </PhotoChapter>
        );
      })}

      <PhotoChapter
        id="regulated-sectors"
        labelledBy="regulated-sectors-title"
        image={photo(
          "/images/stock/regulators-sectors.webp",
          "Dubai waterfront skyline lit at blue hour",
          "50% 50%",
        )}
        className="scroll-mt-16"
      >
        <h2 id="regulated-sectors-title" className={HEADING} data-reveal>
          Regulated sectors we serve
        </h2>
        <p className={LEAD}>{regulatoryPage.serveIntro}</p>
        {regulatoryPage.serve.map((group) => (
          <div key={group.id}>
            <h3 className="mt-12 text-2xl text-brand">{group.label}</h3>
            <dl data-stagger className="mt-4 border-b border-border">
              {group.sectors.map((sector) => (
                <div key={sector.title} className="border-t border-border py-4">
                  <dt className="text-lg font-bold">{sector.title}</dt>
                  <dd className="mt-1 leading-relaxed text-muted-foreground">{sector.focus}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        <p className="mt-10 leading-relaxed text-muted-foreground">
          Coverage: {regulatoryPage.coverage.join(", ")}
        </p>
      </PhotoChapter>
    </section>
  );
}
