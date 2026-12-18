import { briefings } from "@/lib/content";
import { ArticleCard, type CoverRatio, type InsightArticleCardItem } from "./ArticleCard";

const FALLBACK_COVERS: readonly { url: string; alt: string; ratio: CoverRatio }[] = [
  {
    url: "/images/placeholders/insight-01.webp",
    alt: "Dubai financial district glass towers rising along the waterfront",
    ratio: "4/5",
  },
  {
    url: "/images/placeholders/insight-02.webp",
    alt: "Warm-lit executive atrium of a UAE financial institution",
    ratio: "3/2",
  },
  {
    url: "/images/placeholders/insight-03.webp",
    alt: "Architectural royal-blue and gold geometric financial tower facade",
    ratio: "1/1",
  },
  {
    url: "/images/placeholders/insight-04.webp",
    alt: "Downtown Dubai financial skyline silhouetted at dusk",
    ratio: "4/5",
  },
];

function normalizeRatio(raw: string | null | undefined, idx: number): CoverRatio {
  if (raw === "4/5" || raw === "1/1" || raw === "3/2") return raw;
  return FALLBACK_COVERS[idx % FALLBACK_COVERS.length]!.ratio;
}

export interface CmsPublishedPostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category?: string | null;
  cover_url: string | null;
  cover_alt?: string | null;
  cover_ratio?: string | null;
  author?: string | null;
  reading_minutes: number | null;
  published_at: string | null;
}

export function buildInsightArticles(
  cmsPosts: readonly CmsPublishedPostRow[],
): InsightArticleCardItem[] {
  if (cmsPosts.length > 0) {
    return cmsPosts.map((post, idx) => {
      const fb = FALLBACK_COVERS[idx % FALLBACK_COVERS.length]!;
      const category = post.category?.trim() || "Regulatory Brief";
      return {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt?.trim() || "",
        category,
        topics: [category],
        coverUrl: post.cover_url?.trim() || fb.url,
        coverAlt: post.cover_alt?.trim() || post.title,
        coverRatio: normalizeRatio(post.cover_ratio, idx),
        publishedAt: post.published_at ?? null,
        readingMinutes: post.reading_minutes,
        author: post.author?.trim() || null,
        isStaticFallback: false,
      };
    });
  }

  return briefings.map((b, idx) => {
    const fb = FALLBACK_COVERS[idx % FALLBACK_COVERS.length]!;
    return {
      slug: b.slug,
      title: b.title,
      excerpt: b.summary,
      category: b.category,
      topics: b.topics,
      coverUrl: fb.url,
      coverAlt: fb.alt,
      coverRatio: fb.ratio,
      publishedAt: null,
      readingMinutes: null,
      author: "Advisory Practice",
      isStaticFallback: true,
    };
  });
}

/** Three columns only once there are six or more articles; below that two balanced columns. */
function gridClasses(count: number): string {
  return count >= 6
    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
    : "grid-cols-1 md:grid-cols-2";
}

export function InsightsMasonry({ cmsPosts }: { cmsPosts: readonly CmsPublishedPostRow[] }) {
  const articles = buildInsightArticles(cmsPosts);
  const isOddShortList = articles.length < 6 && articles.length % 2 === 1;

  return (
    <section aria-labelledby="briefings-heading">
      <h2 id="briefings-heading" className="sr-only">
        Regulatory briefings and editorial articles
      </h2>
      <ul className={`grid items-start gap-8 lg:gap-10 ${gridClasses(articles.length)}`}>
        {articles.map((article, idx) => (
          <li
            key={article.slug}
            className={`min-w-0${isOddShortList && idx === 0 ? " md:col-span-2" : ""}`}
          >
            <ArticleCard article={article} />
          </li>
        ))}
      </ul>
    </section>
  );
}
