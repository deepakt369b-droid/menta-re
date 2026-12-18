import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ArrowUpRight } from "@/components/icons/nvidia";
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
  const aspectClass = ASPECT_CLASSES[article.coverRatio] ?? ASPECT_CLASSES["3/2"];
  const formattedDate = article.publishedAt
    ? format(new Date(article.publishedAt), "d MMM yyyy")
    : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-[#CBD5E1]/90 bg-white/95 shadow-[0_14px_34px_-24px_rgba(12,20,64,0.28)] transition-[border-color,transform] duration-200 ease-out hover:border-[#1E2A68]/45 motion-reduce:transition-none">
      {/* Prominent editorial cover image */}
      <Link
        to="/insights/$slug"
        params={{ slug: article.slug }}
        tabIndex={-1}
        aria-hidden="true"
        className={cn("relative block w-full overflow-hidden bg-[#0C1440]", aspectClass)}
      >
        <img
          src={article.coverUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
        />
        <span
          aria-hidden
          className="absolute left-5 top-0 h-[7px] w-[52px] bg-[#F5B335]"
          style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%)" }}
        />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        {/* Subtle editorial micro-meta */}
        <div className="flex flex-wrap items-center justify-between gap-2 font-jakarta text-xs font-medium text-[#475569]">
          <span className="text-[#1E2A68]">
            {formattedDate ? `${formattedDate} · ${article.category}` : article.category}
          </span>
          {article.readingMinutes && (
            <span className="tabular-nums text-[#64748B]">{article.readingMinutes} min read</span>
          )}
        </div>

        <h3 className="mt-2.5 font-editorial text-balance text-xl font-semibold leading-snug text-[#0C1440] transition-colors group-hover:text-[#1E2A68] lg:text-[22px]">
          <Link
            to="/insights/$slug"
            params={{ slug: article.slug }}
            className="focus-visible:outline-none focus-visible:underline focus-visible:decoration-[#F5B335] focus-visible:decoration-2"
          >
            {article.title}
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 flex-1 text-pretty font-jakarta text-sm leading-relaxed text-[#475569]">
          {article.excerpt}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
          <Link
            to="/insights/$slug"
            params={{ slug: article.slug }}
            aria-label={`Read article: ${article.title}`}
            className="inline-flex min-h-[44px] items-center gap-2 font-jakarta text-xs font-semibold text-[#0C1440] transition-colors hover:text-[#1E2A68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1440]"
          >
            <span>Read article</span>
            <ArrowUpRight
              size={14}
              aria-hidden
              className="text-[#F5B335] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </Link>
          {article.author && (
            <span className="font-jakarta text-xs text-[#64748B]">{article.author}</span>
          )}
        </div>
      </div>
    </article>
  );
}
