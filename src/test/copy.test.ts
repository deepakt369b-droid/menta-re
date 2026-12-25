import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  associates,
  briefings,
  company,
  leadership,
  regulatoryMatrix,
  services,
} from "@/lib/content";

const SRC = resolve(__dirname, "..");
const EXTRA = ["content", "team", "service-groups", "enquirySubmit", "error-page", "validation"];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return ["_authenticated", "api", "ui"].includes(name) ? [] : walk(path);
    }
    // auth.tsx is the admin sign-in screen, not visitor text.
    return /\.tsx?$/.test(name) && !/\.test\./.test(name) && name !== "auth.tsx" ? [path] : [];
  });
}

/** Every file a visitor's words can come from, with comments removed. */
const TEXT_FILES = [
  ...walk(join(SRC, "routes")),
  ...walk(join(SRC, "components")),
  ...EXTRA.map((name) => join(SRC, "lib", `${name}.ts`)),
].map((path) => ({
  path: path.slice(SRC.length + 1).replace(/\\/g, "/"),
  text: readFileSync(path, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, ""),
}));

const offenders = (pattern: RegExp) =>
  TEXT_FILES.flatMap(({ path, text }) =>
    text
      .split("\n")
      .filter((line) => pattern.test(line))
      .map((line) => `${path}: ${line.trim()}`),
  );

describe("copy style", () => {
  it("joins no clauses with long dashes", () => {
    expect(offenders(/—|[a-z] – [a-z]/i)).toEqual([]);
  });

  it("uses none of the stock phrases", () => {
    expect(
      offenders(
        /navigate the|fast-evolving|evolve continuously|seamless|holistic|leverage|empower|results-oriented|proven record|drive innovation|forensic|turning regulatory complexity|first attempt|many of our clients/i,
      ),
    ).toEqual([]);
  });

  it("promises no timeline without saying it is confirmed at scoping", () => {
    expect(offenders(/usually takes two|typically run three|scheduled within days/i)).toEqual([]);
  });
});

type Meta = { title?: string; name?: string; content?: string };
type Head = (ctx: unknown) => { meta: Meta[] };

async function pageHeads() {
  const names = [
    "index",
    "about",
    "services.index",
    "uae-regulators",
    "contact",
    "gallery",
    "insights.index",
    "privacy",
    "terms",
  ];
  const pages = await Promise.all(
    names.map(async (name) => {
      const { Route } = await import(`../routes/${name}.tsx`);
      return { name, head: (Route.options.head as Head)({}) };
    }),
  );
  const { Route } = await import("../routes/services.$slug.tsx");
  for (const service of services) {
    pages.push({
      name: service.slug,
      head: (Route.options.head as Head)({ loaderData: { service } }),
    });
  }
  return pages.map(({ name, head }) => ({
    name,
    title: head.meta.find((m) => m.title)?.title ?? "",
    description: head.meta.find((m) => m.name === "description")?.content ?? "",
  }));
}

describe("search titles and descriptions", () => {
  it("fit the result page and are unique", async () => {
    const pages = [
      ...(await pageHeads()),
      ...briefings.map((b) => ({ name: b.slug, title: b.seoTitle, description: b.summary })),
    ];
    const tooLong = pages.filter((p) => p.title.length > 60 || p.description.length > 155);
    expect(tooLong.map((p) => `${p.name} ${p.title.length}/${p.description.length}`)).toEqual([]);
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length); // The first import of every route is slow on a cold start.
  }, 30_000);
});

describe("facts that a rewrite must not change", () => {
  const all = TEXT_FILES.map((f) => f.text).join("\n");

  it("keeps names and credentials", () => {
    expect(leadership.map((l) => [l.name, l.credentials])).toEqual([
      ["Biju K. C.", "MBA, CRCMP, CAMS, CGSS, CCE"],
      ["Jayaram K. R.", "MBA, PG Diploma in Data Science (IIIT-B), ICA Diploma in GRC, CAMS, Web3"],
      ["Chaudhry Zayed", "FCCA (Fellow, ACCA), CIA"],
      ["Viju C. A.", "CRCMP"],
    ]);
    expect(associates.map((a) => a.name)).toEqual(["Aslesha A.", "Reeja Abraham", "Anju Francis"]);
  });

  it("keeps contact details, figures and law references", () => {
    expect(company.email).toBe("info@mentamark.com");
    expect(company.phones.map((p) => p.href)).toEqual([
      "+971561819482",
      "+971501393285",
      "+971523674345",
    ]);
    for (const fact of [
      "70+",
      "18 years",
      "two decades",
      "15 years",
      "Federal Decree-Law No. 45 of 2021",
      "Engagement Letter",
      "Sharjah Publishing City",
      "Central Bank",
    ]) {
      expect(all, fact).toContain(fact);
    }
  });

  it("keeps every supervisor", () => {
    expect(regulatoryMatrix.flatMap((s) => s.rows.map((r) => r.authority))).toEqual([
      "CBUAE",
      "CMA",
      "DFSA / FSRA",
      "VARA",
      "Ministry of Economy",
      "Ministry of Justice",
      "DFSA / FSRA",
      "UAE FIU",
      "EOCN",
      "NRA & FATF",
    ]);
  });
});
