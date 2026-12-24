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
 * The backdrop the hero and the authorities scroll over: live WebGL over a still
 * picture of the same globe. The still stays up until the live scene has drawn a
 * frame and returns on any failure. Its place on the page, set in styles.css,
 * also tells the live scene where the globe starts.
 */
export function HeroGlobe({ live }: { live: boolean }) {
  const [ready, setReady] = useState(false);
  const showLive = live && ready;

  return (
    <div className="globe-stage" aria-hidden="true">
      <div className="globe-view bg-brand-deep" data-globe-view>
        <img
          src="/images/hero-globe-still.webp"
          alt=""
          width={1600}
          height={1600}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          data-globe-still
          data-testid="globe-fallback"
          data-visible={!showLive}
          className={`globe-still transition-opacity duration-300 ${
            showLive ? "opacity-0" : "opacity-100"
          }`}
        />
        {live && (
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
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
    </div>
  );
}
