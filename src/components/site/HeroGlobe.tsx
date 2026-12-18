import { Component, lazy, Suspense, useState, type ReactNode } from "react";

const LazyMentamarkGlobe = lazy(() =>
  import("@/components/site/MentamarkGlobe").then((m) => ({ default: m.MentamarkGlobe })),
);

type BoundaryProps = { children: ReactNode; onError: () => void };

/** A failed chunk download or render error must not take the page down. */
class GlobeBoundary extends Component<BoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onError();
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The hero globe: live WebGL over a still capture of the same globe. The still
 * stays up until the live scene has drawn a frame and returns on any failure.
 */
export function HeroGlobe({ live }: { live: boolean }) {
  const [ready, setReady] = useState(false);
  const showLive = live && ready;

  return (
    <div className="relative h-full w-full">
      <img
        src="/images/hero-globe-static.webp"
        alt=""
        width={800}
        height={800}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        data-testid="globe-fallback"
        data-visible={!showLive}
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
          showLive ? "opacity-0" : "opacity-100"
        }`}
      />
      {live && (
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            showLive ? "opacity-100" : "opacity-0"
          }`}
        >
          <GlobeBoundary onError={() => setReady(false)}>
            <Suspense fallback={null}>
              <LazyMentamarkGlobe onStateChange={(state) => setReady(state === "ready")} />
            </Suspense>
          </GlobeBoundary>
        </div>
      )}
    </div>
  );
}
