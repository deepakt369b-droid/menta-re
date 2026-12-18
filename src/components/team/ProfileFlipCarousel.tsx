import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "@/components/icons/nvidia";
import type { TeamProfile } from "@/lib/team";
import { ProfileFlipCard } from "./ProfileFlipCard";

type ProfileFlipCarouselProps = {
  profiles: readonly TeamProfile[];
  heading?: string;
  headingId?: string;
  showAboutLink?: boolean;
};

export function ProfileFlipCarousel({
  profiles,
  heading = "Regulatory and banking leadership.",
  headingId = "team-heading",
  showAboutLink = false,
}: ProfileFlipCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    loop: false,
    containScroll: "trimSnaps",
    dragFree: false,
    // Desktop shows a row of cards from the left edge; phones centre the active card.
    breakpoints: { "(min-width: 1024px)": { align: "start", containScroll: "trimSnaps" } },
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [flippedSlugs, setFlippedSlugs] = useState<Record<string, boolean>>({});
  const wasDraggedRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const syncControls = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setScrollSnaps(emblaApi.scrollSnapList());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncControls();
    emblaApi.on("select", syncControls);
    emblaApi.on("reInit", syncControls);
    return () => {
      emblaApi.off("select", syncControls);
      emblaApi.off("reInit", syncControls);
    };
  }, [emblaApi, syncControls]);

  const toggleFlip = useCallback((slug: string) => {
    setFlippedSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }, []);

  const handleCarouselKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement | null)?.closest("button, a")) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        emblaApi?.scrollPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        emblaApi?.scrollNext();
      }
    },
    [emblaApi],
  );

  return (
    <section aria-labelledby={headingId} className="overflow-x-clip py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end">
          <div>
            <h2
              id={headingId}
              className="font-editorial max-w-3xl text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]"
            >
              {heading}
            </h2>
            <p className="mt-3 max-w-2xl font-jakarta text-pretty text-base text-[#475569]">
              Senior practitioners and associates across supervision, banking, audit and AML/CFT
              execution. Swipe or drag to browse; flip a card for a short summary.
            </p>
          </div>
        </div>

      </div>

      {/* Full-width Embla viewport: cards glide edge to edge. The track padding re-creates the site container
          gutter so card 1 lines up with the heading. Vertical padding keeps shadows and 3D corners unclipped. */}
      <div className="w-full">
          <div
            ref={emblaRef}
            tabIndex={0}
            role="region"
            aria-label="Leadership and advisory team carousel"
            onKeyDown={handleCarouselKeyDown}
            className="-my-10 w-full cursor-grab overflow-x-clip py-10 active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E2A68]"
            onPointerDown={(e) => {
              wasDraggedRef.current = false;
              dragStartRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!dragStartRef.current) return;
              const dx = Math.abs(e.clientX - dragStartRef.current.x);
              const dy = Math.abs(e.clientY - dragStartRef.current.y);
              if (dx > 8 && dx > dy) {
                wasDraggedRef.current = true;
              }
            }}
            onPointerUp={() => {
              dragStartRef.current = null;
              window.setTimeout(() => {
                wasDraggedRef.current = false;
              }, 60);
            }}
          >
            <ul aria-label="Leadership and advisory team" className="flex gap-4 px-6 lg:gap-6 lg:px-[max(2.5rem,calc((100%-1280px)/2+2.5rem))]">
              {profiles.map((profile, index) => (
                <li
                  key={profile.slug}
                  className={`relative min-w-0 shrink-0 last:mr-6 lg:last:mr-[max(2.5rem,calc((100%-1280px)/2+2.5rem))] basis-[82%] sm:basis-[58%] lg:basis-[clamp(300px,calc((min(100vw,1280px)-8rem)/3),384px)] ${flippedSlugs[profile.slug] ? "z-20" : "z-0 hover:z-10"}`}
                >
                  <ProfileFlipCard
                    profile={profile}
                    index={index}
                    isFlipped={!!flippedSlugs[profile.slug]}
                    onToggle={() => toggleFlip(profile.slug)}
                    wasDraggedRef={wasDraggedRef}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>

      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Minimal horizontal hairline progress track + About link */}
        {/* Phones put the About link directly under the card, progress below it. */}
        <div className="mt-5 flex flex-col-reverse items-start gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          {scrollSnaps.length > 1 ? (
            <div
              className="flex w-full max-w-[240px] items-center"
              role="group"
              aria-label="Team carousel progress"
            >
              {scrollSnaps.map((_, idx) => {
                const active = idx === selectedIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Show team group ${idx + 1}`}
                    aria-current={active ? "true" : undefined}
                    onClick={() => emblaApi?.scrollTo(idx)}
                    className="flex min-h-[44px] flex-1 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E2A68]"
                  >
                    <span
                      aria-hidden
                      className={`block h-[2px] w-full transition-colors duration-200 ${
                        active ? "bg-[#F5B335]" : "bg-[#CBD5E1] hover:bg-[#94A3B8]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {showAboutLink && (
            <Link
              to="/about"
              hash="team"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-jakarta text-sm font-semibold text-[#1E2A68] underline decoration-[#F5B335] decoration-2 underline-offset-4 hover:text-[#0C1440]"
            >
              <span>Full profiles on the About page</span>
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
