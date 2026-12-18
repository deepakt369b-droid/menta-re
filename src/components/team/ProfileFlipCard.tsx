import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { TeamProfile } from "@/lib/team";
import { CardBack } from "./CardBack";
import { CardFront } from "./CardFront";
import { CARD_RADIUS_CLASS, PANEL_HEIGHT_CLASS, shadowClassFor, toneNameFor } from "./cardTones";

type ProfileFlipCardProps = {
  profile: TeamProfile;
  index: number;
  isFlipped: boolean;
  onToggle: () => void;
  wasDraggedRef: React.MutableRefObject<boolean>;
};

const MAX_TILT_DEG = 4.5;
const PARALLAX_PX = 6;

export function ProfileFlipCard({
  profile,
  index,
  isFlipped,
  onToggle,
  wasDraggedRef,
}: ProfileFlipCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 35, active: false });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [allowTilt, setAllowTilt] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAllowTilt(finePointer && !reduced);
  }, []);

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!allowTilt || isFlipped || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const dx = nx - 0.5;
      const dy = ny - 0.5;

      setTilt({
        rx: -dy * MAX_TILT_DEG * 2,
        ry: dx * MAX_TILT_DEG * 2,
      });
      setGlare({ x: nx * 100, y: ny * 100, active: true });
      setParallax({ x: dx * PARALLAX_PX * 2, y: dy * PARALLAX_PX * 2 });
    },
    [allowTilt, isFlipped],
  );

  const resetPointer = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
    setGlare((prev) => ({ ...prev, active: false }));
    setParallax({ x: 0, y: 0 });
  }, []);

  const handleFlip = useCallback(() => {
    if (wasDraggedRef.current) return;
    resetPointer();
    onToggle();
  }, [onToggle, resetPointer, wasDraggedRef]);

  const outerTransform = isFlipped
    ? "rotateY(180deg)"
    : `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`;

  return (
    <div className={`relative w-full select-none ${PANEL_HEIGHT_CLASS}`}>
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        className="relative h-full w-full"
        style={{ perspective: "1200px" }}
      >
        <div
          className="relative h-full w-full transition-transform duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{
            transformStyle: "preserve-3d",
            transform: outerTransform,
          }}
        >
          {/* Ground shadow rides inside the tilting plane, so no static rim shows when the card tilts */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 ${CARD_RADIUS_CLASS} ${shadowClassFor(toneNameFor(index))}`}
            style={{ transform: "translateZ(-1px)" }}
          />
          <CardFront
            profile={profile}
            index={index}
            isFlipped={isFlipped}
            glare={glare}
            parallax={parallax}
            onFlip={handleFlip}
          />
          <CardBack profile={profile} index={index} isFlipped={isFlipped} onFlipBack={handleFlip} />
        </div>
      </div>
    </div>
  );
}
