import { useEffect, useState } from "react";
import { ChevronDown } from "@/components/icons/nvidia";

/** Floating jump-to-top control; appears after the first viewport of scroll. */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      aria-label="Back to top"
      className="fixed bottom-[76px] right-4 z-[70] hidden sm:bottom-[84px] sm:right-[26px] md:flex size-11 rotate-180 items-center justify-center border border-ink-border bg-ink text-ink-foreground transition-colors duration-200 hover:border-signal hover:text-signal motion-reduce:transition-none"
    >
      <ChevronDown />
    </button>
  );
}
