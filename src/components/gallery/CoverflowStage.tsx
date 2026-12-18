import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { CoverflowCard } from "./CoverflowCard";
import { DetailDrawer, type GalleryDeckItem } from "./DetailDrawer";

function circularOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function CoverflowStage({ items }: { items: readonly GalleryDeckItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedItem, setSelectedItem] = useState<GalleryDeckItem | null>(null);
  const dragStartX = useRef<number | null>(null);
  const total = items.length;

  const stepPrev = useCallback(() => {
    setActiveIndex((idx) => (idx - 1 + total) % total);
  }, [total]);

  const stepNext = useCallback(() => {
    setActiveIndex((idx) => (idx + 1) % total);
  }, [total]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepNext();
      }
    },
    [stepPrev, stepNext],
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 48) stepPrev();
    else if (dx < -48) stepNext();
  };

  const activeItem = items[activeIndex] ?? items[0];
  if (!activeItem) return null;

  return (
    <section
      aria-labelledby="gallery-stage-heading"
      className="relative z-10 mx-auto max-w-[1280px] px-6 py-14 lg:px-10 lg:py-20"
    >
      {/* Editorial Header + Minimal Functional Position */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#CBD5E1] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-jakarta text-xs font-semibold text-[#1E2A68]">
            Training &amp; engagement showcase
          </p>
          <h2
            id="gallery-stage-heading"
            className="mt-1.5 font-editorial text-2xl font-semibold text-[#0C1440] lg:text-3xl"
          >
            {activeItem.category}
          </h2>
        </div>

        <p
          role="status"
          className="sr-only"
        >
          {activeIndex + 1} / {total}
        </p>
      </div>

      {/* 3D Fanned Coverflow Stage (click flanking cards, drag/swipe, or Arrow keys) */}
      <div
        role="region"
        aria-label="Engagement programmes Coverflow carousel"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          dragStartX.current = null;
        }}
        className="relative mt-10 h-[500px] cursor-grab touch-pan-y select-none overflow-x-clip rounded-[16px] active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1440] sm:h-[520px]"
      >
        {items.map((item, idx) => (
          <CoverflowCard
            key={item.id}
            item={item}
            offset={circularOffset(idx, activeIndex, total)}
            onSelect={() => setActiveIndex(idx)}
            onOpenDetail={() => setSelectedItem(item)}
          />
        ))}
      </div>

      {/* Minimal Horizontal Hairline Progress Rail */}
      <div
        className="mx-auto mt-6 flex max-w-[320px] items-center"
        role="group"
        aria-label="Select programme slide"
      >
        {items.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Show programme ${idx + 1}: ${item.title}`}
              aria-current={active ? "true" : undefined}
              onClick={() => setActiveIndex(idx)}
              className="flex h-11 flex-1 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1440]"
            >
              <span
                aria-hidden
                className={cn(
                  "block h-[2px] w-full transition-colors duration-300 motion-reduce:transition-none",
                  active ? "bg-[#0C1440]" : "bg-[#CBD5E1] hover:bg-[#64748B]",
                )}
              />
            </button>
          );
        })}
      </div>

      {selectedItem && (
        <DetailDrawer item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </section>
  );
}
