import { ArrowUpRight } from "@/components/icons/nvidia";
import { cn } from "@/lib/utils";
import type { GalleryDeckItem } from "./DetailDrawer";

interface CoverflowCardProps {
  item: GalleryDeckItem;
  /** Signed shortest-path circular distance from the active slide. */
  offset: number;
  onSelect: () => void;
  onOpenDetail: () => void;
}

export function CoverflowCard({
  item,
  offset,
  onSelect,
  onOpenDetail,
}: CoverflowCardProps) {
  const abs = Math.abs(offset);
  const isActive = offset === 0;
  const isVisible = abs <= 2;

  const translatePercent = offset * 62;
  const scale = isActive ? 1 : abs === 1 ? 0.88 : 0.78;
  const rotateY = offset === 0 ? 0 : offset < 0 ? Math.min(10, abs * 6) : -Math.min(10, abs * 6);
  const opacity = !isVisible ? 0 : isActive ? 1 : abs === 1 ? 0.86 : 0.62;
  const zIndex = isActive ? 30 : 20 - abs * 5;

  return (
    <article
      aria-hidden={!isVisible}
      inert={!isVisible ? true : undefined}
      style={{
        transform: `translate3d(${translatePercent}%, 0, 0) scale(${scale}) perspective(1100px) rotateY(${rotateY}deg)`,
        opacity,
        zIndex,
      }}
      className={cn(
        "absolute left-1/2 top-0 h-[470px] w-[86%] max-w-[420px] -translate-x-1/2 overflow-hidden rounded-[18px] border bg-[#0C1440] text-white transition-[transform,opacity,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:h-[500px] sm:w-[70%]",
        isActive
          ? "border-[#F5B335]/65 shadow-[0_28px_60px_-18px_rgba(12,20,64,0.62)]"
          : "border-white/20 shadow-[0_18px_40px_-20px_rgba(12,20,64,0.45)]",
        !isVisible && "pointer-events-none",
      )}
    >
      {/* Full-bleed photography background */}
      <img
        src={item.image.src}
        alt={item.image.alt}
        width={item.image.width}
        height={item.image.height}
        loading={isVisible ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-cover object-center"
      />

      {/* Deep institutional legibility scrim */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,20,64,0.22)_0%,rgba(12,20,64,0.45)_46%,rgba(12,20,64,0.95)_84%,#0C1440_100%)]"
      />

      {/* Chamfered top-left gold accent bar */}
      <span
        aria-hidden
        className="absolute left-6 top-0 h-[8px] w-[60px] bg-[#F5B335]"
        style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)" }}
      />

      {/* Side cards act as direct center-focus trigger */}
      {!isActive && isVisible && (
        <button
          type="button"
          onClick={onSelect}
          aria-label={`Focus programme: ${item.title}`}
          className="absolute inset-0 z-10 cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F5B335]"
        />
      )}

      {/* Bottom card metadata */}
      <div
        aria-hidden={!isActive}
        className={cn(
          "absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end p-6 transition-opacity duration-300 motion-reduce:transition-none sm:p-7",
          !isActive && "pointer-events-none opacity-0",
        )}
      >
        <span className="font-jakarta text-xs font-semibold text-[#F5B335]">{item.category}</span>
        <h3 className="mt-1.5 font-editorial text-balance text-2xl font-semibold leading-snug text-white">
          {item.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-pretty font-jakarta text-sm leading-relaxed text-[#E2E8F0]">
          {item.caption}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="rounded-[5px] border border-white/20 bg-white/[0.10] px-2.5 py-1 font-jakarta text-[11px] font-medium text-white backdrop-blur-sm">
            {item.format}
          </span>
          {item.audience.slice(0, 2).map((role) => (
            <span
              key={role}
              className="rounded-[5px] border border-white/20 bg-white/[0.10] px-2.5 py-1 font-jakarta text-[11px] font-medium text-[#CBD5E1] backdrop-blur-sm"
            >
              {role}
            </span>
          ))}
        </div>

        {isActive && (
          <div className="mt-5 border-t border-white/15 pt-4">
            <button
              type="button"
              onClick={onOpenDetail}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[#F5B335] px-5 font-jakarta text-xs font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1440]"
            >
              <span>View details</span>
              <ArrowUpRight size={14} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
