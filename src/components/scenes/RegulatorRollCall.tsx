import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { regulatoryMatrix } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Marks the name crossing the middle of the screen, where the reader is looking. */
function useReadingLine(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    // On phones the globe covers the upper part of the screen.
    const margin = window.innerWidth < 1024 ? "-56% 0px -36% 0px" : "-46% 0px -46% 0px";
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => entry.target.toggleAttribute("data-lit", entry.isIntersecting)),
      { rootMargin: margin },
    );
    root.current.querySelectorAll("[data-name]").forEach((name) => observer.observe(name));
    return () => observer.disconnect();
  }, [root]);
}

/** The authorities as large type passing the globe, which rests alongside. */
export function RegulatorRollCall({ stillGlobe }: { stillGlobe: boolean }) {
  const root = useRef<HTMLElement>(null);
  useReadingLine(root);

  return (
    <section
      ref={root}
      className="bg-brand py-16 text-white lg:py-[22vh]"
      aria-label="UAE supervisory authorities"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <h2 className="text-[2rem] leading-tight lg:text-5xl">Who supervises your business</h2>
          {regulatoryMatrix.map((sector) => (
            <div key={sector.category} className="mt-14 lg:mt-24">
              <h3 className="text-lg font-semibold lg:text-xl">{sector.category}</h3>
              <ul className="mt-4 lg:mt-6">
                {sector.rows.map((row) => (
                  <li key={row.authority} data-name className="group py-6">
                    <p
                      className={cn(
                        "origin-left font-jakarta text-[clamp(2.5rem,12.5vw,4.5rem)] font-bold leading-none tracking-tight transition-[color,transform] duration-300 lg:text-[clamp(3rem,5.4vw,5rem)]",
                        "group-data-[lit]:translate-x-3 group-data-[lit]:text-signal motion-reduce:transform-none",
                      )}
                    >
                      {row.authority}
                    </p>
                    <p className="mt-3 max-w-lg text-lg text-white/85">{row.scope}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link
            to="/uae-regulators"
            className="mt-10 inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4"
          >
            Read the UAE regulator guide
          </Link>
        </div>
        {/* The hero globe comes to rest here; it stays in the hero on small screens. */}
        <div className="hidden lg:col-span-5 lg:block">
          <div
            className="globe-dock ml-auto aspect-square w-full max-w-[440px]"
            data-globe-slot="dock"
            aria-hidden
          >
            {stillGlobe && (
              <img
                src="/images/hero-globe-static.webp"
                alt=""
                width={800}
                height={800}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
