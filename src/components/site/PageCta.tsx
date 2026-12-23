import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

/** Closing band shared by every page: one line, one action. */
export function PageCta({
  title,
  action = "Book a consultation",
  children,
}: {
  title: string;
  action?: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-signal py-20 text-foreground lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          className="max-w-5xl text-balance text-[2.5rem] leading-[1.02] tracking-tight lg:text-[clamp(3.5rem,6.4vw,6.25rem)]"
          data-clip
        >
          {title}
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 lg:mt-14">
          <Link
            to="/contact"
            className="inline-flex min-h-14 items-center bg-brand px-8 py-3 text-lg leading-snug font-bold text-white transition-colors hover:bg-brand-deep"
            data-fab-avoid
          >
            {action}
          </Link>
          {children && <p className="max-w-md text-lg leading-snug">{children}</p>}
        </div>
      </div>
    </section>
  );
}
