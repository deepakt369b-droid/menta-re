import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { format } from "date-fns";
import { useRef } from "react";
import { ArticleCard, type InsightArticleCardItem } from "@/components/insights/ArticleCard";
import { HairlineDraw } from "@/components/site/MotionPrimitives";
import { PageCta } from "@/components/site/PageCta";
import { PageHero } from "@/components/site/PageHero";
import { PostBody } from "@/components/site/PostBody";
import { SITE_URL, briefings, type Briefing } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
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
  "/images/stock/insight-01.webp",
  "/images/stock/insight-02.webp",
  "/images/stock/insight-03.webp",
  "/images/stock/insight-04.webp",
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
      <h2 className="font-jakarta text-2xl font-bold text-brand lg:text-3xl">Key areas covered</h2>
      <ol className="mt-6 divide-y divide-border border-y border-border">
        {briefing.points.map((point) => (
          <li key={point} className="py-6">
            <h3 className="font-jakarta text-pretty text-xl leading-snug text-foreground">
              {point}
            </h3>
          </li>
        ))}
      </ol>
      <h2 className="font-jakarta mt-12 text-2xl font-bold text-brand lg:text-3xl">
        Supervisors and standards
      </h2>
      <p className="font-jakarta mt-4 text-[17px] leading-[1.75] text-muted-foreground">
        {briefing.regulator.split(" · ").join(", ")}
      </p>
      <p className="font-jakarta mt-8 text-pretty text-[17px] leading-[1.75] text-muted-foreground">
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
    <section aria-labelledby="related-heading" className="bg-secondary py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="related-heading"
          className="text-4xl leading-tight tracking-tight text-brand lg:text-6xl"
        >
          Related briefings
        </h2>
        <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-16">
          {related.map((item) => (
            <li key={item.slug} className="min-w-0">
              <ArticleCard article={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function InsightDetailPage() {
  const { article } = Route.useLoaderData();
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref, [article.slug]);
  const meta = [
    article.category,
    article.author,
    article.publishedAt && format(new Date(article.publishedAt), "d MMMM yyyy"),
    article.readingMinutes && `${article.readingMinutes} min read`,
  ].filter(Boolean);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        parent={{ label: "Insights", to: "/insights" }}
        crumb={article.title}
        title={article.title}
        image={{
          src: article.coverUrl,
          alt: article.coverAlt,
          width: 1200,
          height: 900,
          position: "50% 50%",
        }}
        footer={<p className="mt-8 text-white/85">{meta.join(", ")}</p>}
      >
        {article.summary}
      </PageHero>

      <article className="bg-white">
        <div className="mx-auto max-w-[780px] px-4 py-16 sm:px-6 lg:py-28">
          {article.briefing ? (
            <BriefingBody briefing={article.briefing} />
          ) : (
            <div className="font-jakarta text-muted-foreground [&_h2]:font-jakarta [&_h2]:text-brand [&_h3]:font-jakarta [&_h3]:text-brand">
              <PostBody body={article.body ?? ""} />
            </div>
          )}

          <HairlineDraw className="mt-12 bg-border" />
          <Link
            to="/insights"
            className="mt-4 inline-flex min-h-[44px] items-center font-jakarta text-sm font-semibold text-brand-deep underline decoration-signal decoration-2 underline-offset-4 hover:text-brand"
          >
            Back to all insights
          </Link>
        </div>
      </article>

      <RelatedArticles slug={article.slug} />
      <PageCta title="Discuss this subject with our advisory team">
        Arrange a confidential consultation scoped to your UAE licensing framework.
      </PageCta>
    </div>
  );
}
