import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { format } from "date-fns";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { ArticleCard, type InsightArticleCardItem } from "@/components/insights/ArticleCard";
import { HairlineDraw } from "@/components/site/MotionPrimitives";
import { PageHero } from "@/components/site/PageHero";
import { PostBody } from "@/components/site/PostBody";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SITE_URL, briefings, type Briefing } from "@/lib/content";
import { getPublishedPost } from "@/lib/public.functions";
import { pageMeta, serializeJsonLd } from "@/lib/seo";

type InsightArticle = {
  slug: string;
  title: string;
  summary: string | null;
  category: string;
  readingMinutes: number | null;
  author: string | null;
  seoTitle: string;
  seoDescription: string;
  coverUrl: string;
  coverAlt: string;
  publishedAt: string | null;
  updatedAt: string | null;
  body: string | null;
  briefing: Briefing | null;
  isStaticFallback: boolean;
};

const FALLBACK_COVERS: readonly string[] = [
  "/images/placeholders/insight-01.webp",
  "/images/placeholders/insight-02.webp",
  "/images/placeholders/insight-03.webp",
  "/images/placeholders/insight-04.webp",
];

function coverForIndex(idx: number): string {
  return FALLBACK_COVERS[Math.abs(idx) % FALLBACK_COVERS.length]!;
}

async function findPublishedPost(slug: string) {
  try {
    return await getPublishedPost({ data: { slug } });
  } catch {
    return null;
  }
}

/** A published CMS article wins; otherwise the built-in briefing with that slug. */
async function loadArticle(slug: string): Promise<InsightArticle | null> {
  const post = await findPublishedPost(slug);
  if (post) {
    const readingMinutes =
      post.reading_time ??
      (post.body.trim() ? Math.max(1, Math.round(post.body.split(/\s+/).length / 200)) : null);
    return {
      slug: post.slug,
      title: post.title,
      summary: post.excerpt,
      category: post.category || "Article",
      readingMinutes,
      author: post.author ?? "Editorial Team",
      seoTitle: post.seo_title || `${post.title} | Méntämark`,
      seoDescription: post.seo_description || post.excerpt || post.title,
      coverUrl: post.cover_url?.trim() || coverForIndex(post.slug.length),
      coverAlt: post.cover_alt?.trim() || post.title,
      publishedAt: post.published_at,
      updatedAt: post.updated_at,
      body: post.body,
      briefing: null,
      isStaticFallback: false,
    };
  }

  const idx = briefings.findIndex((b) => b.slug === slug);
  const briefing = idx >= 0 ? briefings[idx] : undefined;
  if (!briefing) return null;

  return {
    slug,
    title: briefing.title,
    summary: briefing.summary,
    category: briefing.category,
    readingMinutes: null,
    author: "Advisory Practice",
    seoTitle: briefing.seoTitle,
    seoDescription: briefing.summary,
    coverUrl: coverForIndex(idx),
    coverAlt: `${briefing.title} — UAE financial architecture`,
    publishedAt: null,
    updatedAt: null,
    body: null,
    briefing,
    isStaticFallback: true,
  };
}

function structuredData(article: InsightArticle, url: string) {
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights` },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ],
  };
  if (article.isStaticFallback) return [breadcrumb];
  const posting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.seoDescription,
    image: article.coverUrl.startsWith("https://")
      ? article.coverUrl
      : `${SITE_URL}${article.coverUrl}`,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: url,
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
  return [posting, breadcrumb];
}

export const Route = createFileRoute("/insights/$slug")({
  loader: async ({ params }) => {
    const article = await loadArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => {
    const article = loaderData?.article;
    if (!article) {
      return {
        meta: [{ title: "Article unavailable" }, { name: "robots", content: "noindex" }],
      };
    }
    const url = `${SITE_URL}/insights/${article.slug}`;
    const ogImage = article.coverUrl.startsWith("https://")
      ? article.coverUrl
      : !article.isStaticFallback && article.coverUrl.startsWith("/")
        ? `${SITE_URL}${article.coverUrl}`
        : `${SITE_URL}/images/og/og-insights.jpg`;
    const baseMeta = pageMeta(article.seoTitle, article.seoDescription, {
      type: "article",
      image: ogImage,
      imageAlt: article.coverAlt,
    });
    const meta = article.isStaticFallback
      ? [...baseMeta, { name: "robots", content: "noindex, follow" }]
      : baseMeta;

    return {
      meta,
      links: [{ rel: "canonical", href: url }],
      scripts: structuredData(article, url).map((data) => ({
        type: "application/ld+json",
        children: serializeJsonLd(data),
      })),
    };
  },
  component: InsightDetailPage,
});

function BriefingBody({ briefing }: { briefing: Briefing }) {
  return (
    <>
      <h2 className="font-editorial text-2xl font-semibold text-[#0C1440] lg:text-3xl">
        Key areas covered
      </h2>
      <ol className="mt-6 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
        {briefing.points.map((point) => (
          <li key={point} className="flex items-start gap-4 py-5">
            <span aria-hidden className="mt-3 h-[2px] w-4 shrink-0 bg-[#F5B335]" />
            <h3 className="font-jakarta text-pretty text-[17px] font-medium leading-relaxed text-[#1E293B]">
              {point}
            </h3>
          </li>
        ))}
      </ol>
      <h2 className="font-editorial mt-12 text-2xl font-semibold text-[#0C1440] lg:text-3xl">
        Supervisors and standards
      </h2>
      <p className="font-jakarta mt-4 text-[17px] leading-[1.75] text-[#334155]">
        {briefing.regulator.split(" · ").join(", ")}
      </p>
      <p className="font-jakarta mt-8 text-pretty text-[17px] leading-[1.75] text-[#334155]">
        Prepared and tailored to your entity&apos;s UAE supervisor and business model.
      </p>
    </>
  );
}

function RelatedArticles({ slug }: { slug: string }) {
  const current = briefings.find((b) => b.slug === slug);
  const shared = (b: Briefing) =>
    current ? b.topics.filter((t) => current.topics.includes(t)).length : 0;

  const related: InsightArticleCardItem[] = briefings
    .map((b, idx) => ({ b, idx }))
    .filter(({ b }) => b.slug !== slug)
    .sort((a, b) => shared(b.b) - shared(a.b))
    .slice(0, 2)
    .map(({ b, idx }) => ({
      slug: b.slug,
      title: b.title,
      excerpt: b.summary,
      category: b.category,
      topics: b.topics,
      coverUrl: coverForIndex(idx),
      coverAlt: b.title,
      coverRatio: "3/2",
      publishedAt: null,
      readingMinutes: null,
      author: "Advisory Practice",
      isStaticFallback: true,
    }));

  return (
    <section
      aria-labelledby="related-heading"
      className="relative overflow-x-clip bg-[#F6F8FC] py-14 lg:py-16"
    >
      <SilkBackdrop
        variant="light"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <h2
          id="related-heading"
          className="font-editorial text-2xl font-semibold text-[#0C1440] lg:text-3xl"
        >
          Related briefings
        </h2>
        <ul className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
          {related.map((item) => (
            <li key={item.slug} className="min-w-0">
              <ArticleCard article={item} />
            </li>
          ))}
        </ul>

        {/* Clean alabaster closing bridge */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[14px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-white/95 p-7 sm:flex-row sm:items-center lg:p-9">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#0C1440]">
              Discuss this subject with our advisory team
            </h2>
            <p className="mt-1.5 font-jakarta text-sm text-[#475569]">
              Arrange a confidential consultation scoped to your UAE licensing framework.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex min-h-[48px] shrink-0 -skew-x-[14deg] items-center rounded-[3px] bg-[#0C1440] px-6 text-white transition-colors hover:bg-[#1E2A68]"
          >
            <span className="flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
              Book a consultation
              <ArrowUpRight size={15} aria-hidden />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function InsightDetailPage() {
  const { article } = Route.useLoaderData();

  return (
    <div className="overflow-x-clip">
      <PageHero
        tone="ink"
        parent={{ label: "Insights", to: "/insights" }}
        eyebrow={article.title}
        label={article.category}
        title={article.title}
        footer={
          <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.12] pt-5 font-jakarta text-xs text-[#CBD5E1]">
            {article.author && <span>{article.author}</span>}
            {article.readingMinutes && (
              <span className="tabular-nums">{article.readingMinutes} min read</span>
            )}
            {article.publishedAt && (
              <time dateTime={article.publishedAt}>
                {format(new Date(article.publishedAt), "d MMMM yyyy")}
              </time>
            )}
          </p>
        }
      >
        {article.summary}
      </PageHero>

      <article className="bg-white">
        <div className="mx-auto max-w-[780px] px-6 py-14 lg:py-20">
          <div className="mb-10 overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-[#0C1440]">
            <img
              src={article.coverUrl}
              alt={article.coverAlt}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          {article.briefing ? (
            <BriefingBody briefing={article.briefing} />
          ) : (
            <div className="font-jakarta text-[#334155] [&_h2]:font-editorial [&_h2]:text-[#0C1440] [&_h3]:font-editorial [&_h3]:text-[#0C1440]">
              <PostBody body={article.body ?? ""} />
            </div>
          )}

          <HairlineDraw className="mt-12 bg-[#CBD5E1]" />
          <Link
            to="/insights"
            className="mt-4 inline-flex min-h-[44px] items-center font-jakarta text-sm font-semibold text-[#1E2A68] underline decoration-[#F5B335] decoration-2 underline-offset-4 hover:text-[#0C1440]"
          >
            Back to all insights
          </Link>
        </div>
      </article>

      <RelatedArticles slug={article.slug} />
    </div>
  );
}
