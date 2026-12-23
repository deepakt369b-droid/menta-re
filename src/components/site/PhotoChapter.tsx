import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ChapterPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Focal point, as a CSS object-position. */
  position: string;
}

/**
 * Text beside a photograph. On desktop the photograph is fixed to the screen and
 * seen through its own chapter, so scrolling wipes each one away to the next.
 * On phones the photograph holds still and the text slides up over it.
 * The movement is the page scroll itself: no script, and nothing to switch off.
 * No ancestor may be transformed, or the photograph stops being fixed.
 */
export function PhotoChapter({
  id,
  labelledBy,
  image,
  className,
  children,
}: {
  id: string;
  labelledBy: string;
  image: ChapterPhoto;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article
      id={id}
      aria-labelledby={labelledBy}
      className={cn("relative bg-background", className)}
    >
      <div className="chapter-window cover-under aspect-[4/3] overflow-hidden bg-brand sm:aspect-[2/1] lg:aspect-auto">
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          style={{ objectPosition: image.position }}
        />
      </div>
      <div className="cover-over mx-auto max-w-7xl bg-background px-4 sm:px-6 lg:bg-transparent lg:px-8">
        <div className="py-10 lg:flex lg:min-h-[calc(100svh-7rem)] lg:w-1/2 lg:flex-col lg:justify-center lg:py-24 lg:pr-16">
          {children}
        </div>
      </div>
    </article>
  );
}
