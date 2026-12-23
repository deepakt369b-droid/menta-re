import { useCallback, useRef, useState } from "react";
import { sceneVars } from "@/components/scenes/SceneIndex";
import { useScene } from "@/lib/motion";
import { DetailDrawer, type GalleryDeckItem } from "./DetailDrawer";

/** Programmes on one long strip: scrolling down moves it sideways, one card at a time. */
export function ProgrammeReel({ items }: { items: readonly GalleryDeckItem[] }) {
  const root = useRef<HTMLElement>(null);
  const { active, pinned, goTo } = useScene(root, items.length);
  const [selected, setSelected] = useState<GalleryDeckItem | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const hasStockPhotos = items.some((item) => item.image.illustrative);

  return (
    <section
      ref={root}
      aria-label="Training and engagement programmes"
      className="scene-root bg-secondary"
      style={sceneVars({ "--n": items.length })}
    >
      <div className="scene-stage py-14 phone:pb-[calc(var(--bar)+2.5rem)] phone:pt-20 scene:flex scene:flex-col scene:justify-center scene:pb-20 scene:pt-24">
        <ul
          aria-label="Programmes"
          className="scene-track mx-auto grid max-w-7xl gap-x-6 gap-y-14 px-4 sm:grid-cols-2 sm:px-6 lg:px-8 phone:mx-0 phone:h-full phone:max-w-none scene:mx-0 scene:max-w-none"
        >
          {items.map((item, i) => (
            <li
              key={item.id}
              className="phone:flex phone:w-[82vw] phone:shrink-0 phone:flex-col scene:w-[60vw] scene:shrink-0"
              onFocus={() => {
                if (pinned && i !== active) goTo(i);
              }}
            >
              <div className="aspect-[3/2] overflow-hidden bg-brand phone:aspect-auto phone:min-h-0 phone:flex-1 scene:aspect-auto scene:h-[min(52vh,calc(100vh-27rem))]">
                <img
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_35%]"
                />
              </div>
              <div className="mt-6 phone:mt-4 phone:flex phone:min-h-[14.5rem] phone:flex-col phone:items-start phone:justify-between scene:flex scene:items-start scene:justify-between scene:gap-10">
                <div className="max-w-2xl">
                  <h2 className="text-balance text-2xl leading-tight text-brand lg:text-4xl">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-pretty leading-relaxed text-foreground">{item.caption}</p>
                </div>
                <button
                  type="button"
                  aria-label={`View details: ${item.title}`}
                  onClick={() => setSelected(item)}
                  className="mt-5 inline-flex min-h-12 shrink-0 items-center bg-signal px-6 font-bold text-foreground transition-colors hover:bg-signal-deep scene:mt-1"
                >
                  View details
                </button>
              </div>
            </li>
          ))}
        </ul>
        {/* Goes away once real event photographs are uploaded in the CMS. */}
        {hasStockPhotos && (
          <p className="mx-auto mt-10 max-w-7xl px-4 text-sm text-muted-foreground sm:px-6 lg:px-8 phone:absolute phone:bottom-[calc(var(--bar)+0.75rem)] phone:m-0 phone:text-xs scene:absolute scene:bottom-7 scene:left-[max(2rem,calc(50vw-38rem))] scene:m-0 scene:p-0">
            Illustrative photos, not from our own sessions.
          </p>
        )}
        {pinned && (
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1.5 bg-border phone:bottom-auto phone:top-16 phone:h-1"
          >
            <div className="scene-progress h-full bg-brand" />
          </div>
        )}
      </div>
      {selected && <DetailDrawer item={selected} onClose={close} />}
    </section>
  );
}
