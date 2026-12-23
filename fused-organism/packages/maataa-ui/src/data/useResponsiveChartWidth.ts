import { useEffect, useRef, useState } from "react";

/** Resolves an omitted chart width from its containing block, with a stable SSR fallback. */
export function useResponsiveChartWidth(explicitWidth?: number) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [observedWidth, setObservedWidth] = useState(480);
  useEffect(() => {
    if (explicitWidth !== undefined || !containerRef.current) return;
    const node = containerRef.current;
    const update = () => {
      const width = Math.floor(node.getBoundingClientRect().width);
      if (width > 0) setObservedWidth(width);
    };
    update();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(update);
      observer.observe(node);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [explicitWidth]);
  return [containerRef, explicitWidth ?? observedWidth] as const;
}
