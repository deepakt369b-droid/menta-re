import { useState } from "react";
import { cn } from "@/lib/utils";
import type { NavIconName } from "./nav-items";

/**
 * A 3D icon, sized by --nav-icon. Once `canTurn` is set it also loads a strip of
 * pictures of one full turn, which `.nav-icon` in styles.css plays.
 */
export function NavIcon({
  name,
  canTurn,
  className,
}: {
  name: NavIconName;
  canTurn: boolean;
  className?: string;
}) {
  const [isReady, setIsReady] = useState(false);
  return (
    <span className={cn("nav-icon", className)} data-ready={isReady ? "" : undefined}>
      <img
        src={`/images/nav/${name}.webp`}
        alt=""
        width={192}
        height={192}
        loading="lazy"
        decoding="async"
        className="nav-icon-still"
      />
      {canTurn && (
        <img
          src={`/images/nav/${name}-turn.webp`}
          alt=""
          width={2048}
          height={128}
          decoding="async"
          onLoad={() => setIsReady(true)}
          className="nav-icon-turn"
        />
      )}
    </span>
  );
}
