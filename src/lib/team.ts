import { associates, leadership } from "./content";

export type ImageSlot = {
  src: string;
  alt: string;
  width: number;
  height: number;
  illustrative?: boolean;
};

export type TeamProfile = {
  slug: string;
  name: string;
  title: string;
  credentials: string[];
  bio: string;
  /** Condensed 1-2 sentence summary for the card back; falls back to a clamped bio. */
  shortSummary?: string | undefined;
  focusAreas: string[];
  tier: "leadership" | "associate";
  portrait: ImageSlot | null;
  sortOrder: number;
};

export type CmsTeamInput = {
  id?: string;
  slug?: string | null;
  name: string;
  role?: string | null;
  title?: string | null;
  credentials_json?: string | null;
  credentials?: string[];
  bio?: string | null;
  focus_areas_json?: string | null;
  focus_areas?: string[];
  tier?: string | null;
  photo_url?: string | null;
  portrait_url?: string | null;
  portrait_alt?: string | null;
  sort_order?: number | null;
  published?: boolean;
};

const LEADERSHIP_ORDER = ["Biju K. C.", "Jayaram K. R.", "Viju C. A.", "Chaudhry Zayed"];

const DEFAULT_PORTRAITS: Record<string, string> = {
  "Biju K. C.": "/images/team/biju-k-c.webp",
  "Jayaram K. R.": "/images/team/jayaram-k-r.webp",
  "Viju C. A.": "/images/team/viju-c-a.webp",
  // Stock placeholders (Unsplash licence); replace with real photos via /admin/team or by overwriting the files.
  "Chaudhry Zayed": "/images/team/chaudhry-zayed.webp",
  "Aslesha A.": "/images/team/aslesha-a.webp",
  "Reeja Abraham": "/images/team/reeja-abraham.webp",
  "Anju Francis": "/images/team/anju-francis.webp",
};

/** People whose portrait is a stock placeholder until a real photo is supplied. */
const PLACEHOLDER_PORTRAITS = new Set([
  "Chaudhry Zayed",
  "Aslesha A.",
  "Reeja Abraham",
  "Anju Francis",
]);

/** Transparent cutouts are 640x800 (aspect 0.8). */
const PORTRAIT_SIZE = { width: 640, height: 800 } as const;

const canonicalPortrait = (name: string, src: string): ImageSlot => ({
  src,
  alt: name,
  ...PORTRAIT_SIZE,
  illustrative: PLACEHOLDER_PORTRAITS.has(name),
});

/** Short back-of-card summaries, condensed from the bios in content.ts (no new claims). */
const SHORT_SUMMARIES: Record<string, string> = {
  "Biju K. C.":
    "Former Central Bank Examiner with 18+ years in regulatory supervision. Advises Boards on compliance strategy and regulatory engagement.",
  "Jayaram K. R.":
    "Banking and finance professional with two decades across the UAE and India, focused on regulatory turnarounds and AML/CFT.",
  "Chaudhry Zayed":
    "Chartered Accountant and Certified Internal Auditor with 15+ years in GCC audit, assurance, governance, risk and compliance.",
  "Viju C. A.":
    "Risk and compliance professional with 18+ years, strengthening AML/CFT frameworks for FIs and DNFBPs.",
};

const ASSOCIATE_META: Record<string, { credentials: string[]; focusAreas: string[] }> = {
  "Aslesha A.": {
    credentials: ["AML Compliance", "Data Analytics"],
    focusAreas: ["Compliance-as-a-Service", "Risk Management", "FI & DNFBP Advisory"],
  },
  "Reeja Abraham": {
    credentials: ["BBA", "MJC"],
    focusAreas: ["AML/CFT/CPF Execution", "Regulatory Drafting", "Client Delivery"],
  },
  "Anju Francis": {
    credentials: ["Commerce Graduate", "AML/CDD"],
    focusAreas: ["Customer Due Diligence", "Regulatory Reporting", "Record-Keeping"],
  },
};

function parseStringList(jsonStr: string | null | undefined, arr?: string[]): string[] {
  if (arr && arr.length > 0) return arr;
  if (!jsonStr) return [];
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getCanonicalTeamProfiles(): TeamProfile[] {
  const orderedLeaders = LEADERSHIP_ORDER.flatMap((n) => leadership.filter((l) => l.name === n));
  const leaderProfiles: TeamProfile[] = orderedLeaders.map((l, idx) => {
    const src = DEFAULT_PORTRAITS[l.name];
    return {
      slug: slugifyName(l.name),
      name: l.name,
      title: l.role,
      credentials: l.credentials
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      bio: l.bio,
      shortSummary: SHORT_SUMMARIES[l.name],
      focusAreas: l.expertise
        .split(",")
        .map((s) => s.trim().replace(/\.$/, ""))
        .filter(Boolean)
        .slice(0, 4),
      tier: "leadership",
      portrait: src ? canonicalPortrait(l.name, src) : null,
      sortOrder: idx,
    };
  });

  // Associates use stock placeholder cutouts until real portraits are uploaded.
  const associateProfiles: TeamProfile[] = associates.map((a, idx) => {
    const meta = ASSOCIATE_META[a.name] ?? { credentials: [], focusAreas: [] };
    return {
      slug: slugifyName(a.name),
      name: a.name,
      title: a.title,
      credentials: meta.credentials,
      bio: a.bio,
      focusAreas: meta.focusAreas,
      tier: "associate",
      portrait: DEFAULT_PORTRAITS[a.name]
        ? canonicalPortrait(a.name, DEFAULT_PORTRAITS[a.name]!)
        : null,
      sortOrder: leaderProfiles.length + idx,
    };
  });

  return [...leaderProfiles, ...associateProfiles];
}

/**
 * Merges live CMS `team_members` with the canonical 7 profiles:
 * - Matching canonical members receive live CMS overrides (title, bio, credentials, focusAreas, portrait)
 * - Newly created CMS members are appended in sortOrder so admin additions render on `/` and `/about`
 */
export function mergeCmsTeamProfiles(cmsRows: readonly CmsTeamInput[]): TeamProfile[] {
  const canonical = getCanonicalTeamProfiles();
  if (!cmsRows || cmsRows.length === 0) return canonical;

  const usedCmsIndices = new Set<number>();

  const mergedCanonical = canonical.map((base) => {
    const matchIdx = cmsRows.findIndex((row, idx) => {
      if (usedCmsIndices.has(idx)) return false;
      const rowSlug = (row.slug ?? "").trim().toLowerCase();
      const rowName = row.name.trim().toLowerCase();
      return (rowSlug && rowSlug === base.slug) || rowName === base.name.toLowerCase();
    });

    if (matchIdx === -1) return base;
    usedCmsIndices.add(matchIdx);
    const cms = cmsRows[matchIdx]!;
    const photoUrl = cms.portrait_url ?? cms.photo_url ?? null;
    const creds = parseStringList(cms.credentials_json, cms.credentials);
    const focus = parseStringList(cms.focus_areas_json, cms.focus_areas);

    return {
      slug: cms.slug?.trim() || base.slug,
      name: cms.name.trim() || base.name,
      title: (cms.title ?? cms.role)?.trim() || base.title,
      credentials: creds.length > 0 ? creds : base.credentials,
      bio: cms.bio?.trim() || base.bio,
      focusAreas: focus.length > 0 ? focus : base.focusAreas,
      tier:
        cms.tier === "associate"
          ? "associate"
          : cms.tier === "leadership"
            ? "leadership"
            : base.tier,
      portrait: photoUrl
        ? {
            src: photoUrl,
            alt: cms.portrait_alt?.trim() || cms.name || base.name,
            width: 320,
            height: 320,
          }
        : base.portrait,
      sortOrder: typeof cms.sort_order === "number" ? cms.sort_order : base.sortOrder,
    } satisfies TeamProfile;
  });

  const additionalCms: TeamProfile[] = cmsRows
    .map((cms, idx) => ({ cms, idx }))
    .filter(({ idx }) => !usedCmsIndices.has(idx))
    .map(({ cms, idx }) => {
      const photoUrl = cms.portrait_url ?? cms.photo_url ?? null;
      return {
        slug: cms.slug?.trim() || slugifyName(cms.name) || `member-${idx}`,
        name: cms.name.trim(),
        title: (cms.title ?? cms.role)?.trim() || "Advisor",
        credentials: parseStringList(cms.credentials_json, cms.credentials),
        bio: cms.bio?.trim() || "",
        focusAreas: parseStringList(cms.focus_areas_json, cms.focus_areas),
        tier: cms.tier === "associate" ? "associate" : "leadership",
        portrait: photoUrl
          ? {
              src: photoUrl,
              alt: cms.portrait_alt?.trim() || cms.name,
              width: 320,
              height: 320,
            }
          : null,
        sortOrder: typeof cms.sort_order === "number" ? cms.sort_order : 100 + idx,
      } satisfies TeamProfile;
    });

  return [...mergedCanonical, ...additionalCms].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}
