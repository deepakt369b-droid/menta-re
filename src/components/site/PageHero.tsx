import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ChapterPhoto } from "./PhotoChapter";

const CRUMB = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

/** Inner-page opening: headline and lead, with an optional photograph filling the right half. */
export function PageHero({
  crumb,
  title,
  children,
  parent,
  image,
  isPhotoWideOnly = false,
  footer,
}: {
  /** Current page name, shown as the last breadcrumb. */
  crumb: string;
  title: string;
  children?: ReactNode;
  /** Optional parent section, linked between Home and the current page. */
  parent?: { label: string; to: string };
  image?: ChapterPhoto | undefined;
  /** Leaves the photograph out below 1024px, for pages that open on another one. */
  isPhotoWideOnly?: boolean;
  /** Optional row under the lead. */
  footer?: ReactNode;
}) {
  return (
    <section className="relative bg-brand pt-16 text-white">
      <div
        className={cn(
          "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
          image && "lg:flex lg:min-h-[min(46rem,calc(100svh-4rem))]",
        )}
      >
        <div
          className={cn("flex flex-col pb-14 pt-6 lg:pb-20 lg:pt-8", image && "lg:w-1/2 lg:pr-14")}
        >
          <nav aria-label="Breadcrumb" className="text-sm text-white/85">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link to="/" className={CRUMB}>
                  Home
                </Link>
              </li>
              {parent && (
                <>
                  <li aria-hidden>/</li>
                  <li>
                    <Link to={parent.to} className={CRUMB}>
                      {parent.label}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden>/</li>
              <li aria-current="page" className="min-w-0 max-w-[16rem] truncate text-white">
                {crumb}
              </li>
            </ol>
          </nav>
          <div className={cn("mt-10 lg:mt-16", image && "lg:my-auto lg:py-10")}>
            <h1
              className={cn(
                "text-balance tracking-tight",
                image
                  ? "text-[clamp(2.5rem,4.4vw,4.25rem)]"
                  : "max-w-5xl text-[clamp(2.5rem,6.4vw,6rem)]",
                "leading-[1.04]",
              )}
            >
              {title}
            </h1>
            {children && (
              <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white/90 lg:mt-8 lg:text-xl">
                {children}
              </p>
            )}
            {footer}
          </div>
        </div>
      </div>
      {image && (
        <div
          data-parallax
          className={cn(
            "aspect-square overflow-hidden bg-brand-deep sm:aspect-[2/1] lg:absolute lg:bottom-0 lg:left-1/2 lg:right-0 lg:top-16 lg:aspect-auto",
            isPhotoWideOnly && "max-lg:hidden",
          )}
        >
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            fetchPriority={isPhotoWideOnly ? undefined : "high"}
            loading={isPhotoWideOnly ? "lazy" : undefined}
            className="h-full w-full object-cover"
            style={{ objectPosition: image.position }}
          />
        </div>
      )}
    </section>
  );
}

export function SectionHead({ title }: { title: ReactNode }) {
  return (
    <h2 className="display mb-12 max-w-4xl text-4xl lg:text-5xl" data-reveal>
      {title}
    </h2>
  );
}

/** Splits a headline into words that brighten one by one while scrolling (data-words); `intro` plays on load instead. */
export function WordReveal({ text, intro }: { text: string; intro?: boolean }) {
  return (
    <span data-words={intro ? "intro" : ""} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden data-word className="inline-block">
          {w}
          {"\u00a0"}
        </span>
      ))}
    </span>
  );
}
