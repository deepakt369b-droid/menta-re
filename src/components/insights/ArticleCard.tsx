import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export type CoverRatio = "4/5" | "1/1" | "3/2";

export interface InsightArticleCardItem {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  topics: readonly string[];
  coverUrl: string;
  coverAlt: string;
  coverRatio: CoverRatio;
  publishedAt: string | null;
  readingMinutes: number | null;
  author: string | null;
  isStaticFallback: boolean;
}

const ASPECT_CLASSES: Record<CoverRatio, string> = {
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-square",
  "3/2": "aspect-[3/2]",
};

export function ArticleCard({ article }: { article: InsightArticleCardItem }) {
  const meta = [
    article.category,
    article.publishedAt && format(new Date(article.publishedAt), "d MMM yyyy"),
    article.readingMinutes && `${article.readingMinutes} min read`,
  ].filter(Boolean);

  return (
    // On phones the cover holds still, edge to edge, while the text slides over it.
    <article className="max-sm:-mx-4">
      <Link
        to="/insights/$slug"
        params={{ slug: article.slug }}
        tabIndex={-1}
        aria-hidden="true"
        data-clip
        className={cn(
          "block overflow-hidden bg-brand",
          ASPECT_CLASSES[article.coverRatio] ?? ASPECT_CLASSES["3/2"],
          "max-sm:aspect-auto max-sm:h-[56svh] max-sm:motion-safe:sticky max-sm:motion-safe:top-16",
        )}
      >
        <img
          src={article.coverUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="relative bg-background pt-6 max-sm:px-4 max-sm:pb-14">
        <h3 className="text-balance text-2xl leading-tight text-brand lg:text-4xl">
          <Link
            to="/insights/$slug"
            params={{ slug: article.slug }}
            aria-label={`Read article: ${article.title}`}
            className="decoration-2 underline-offset-4 hover:underline"
          >
            {article.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-pretty text-lg leading-relaxed">{article.excerpt}</p>
        <p className="mt-3 text-sm text-muted-foreground">{meta.join(", ")}</p>
      </div>
    </article>
  );
}
