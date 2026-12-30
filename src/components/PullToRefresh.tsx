import { useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onRefresh: () => void | Promise<unknown>;
  children: ReactNode;
  /** Pixels of pull required to trigger a refresh. */
  threshold?: number;
  /** Disable on desktop where browser handles overscroll natively. */
  enabled?: boolean;
}

// Touch-only pull-to-refresh. Active only when window scrollY === 0
// and the user drags downward. Falls back gracefully on desktop.
const PullToRefresh = ({
  onRefresh,
  children,
  threshold = 70,
  enabled = true,
}: Props) => {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const tracking = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    // Skip on coarse pointer-less devices (desktop with mouse).
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (!isTouch) return;

    const onTouchStart = (e: TouchEvent) => {
      if (window.scrollY > 0 || refreshing) {
        startY.current = null;
        return;
      }
      startY.current = e.touches[0].clientY;
      tracking.current = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!tracking.current || startY.current == null) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy <= 0) {
        setPull(0);
        return;
      }
      // Apply resistance so the gesture feels rubbery
      const eased = Math.min(120, dy * 0.5);
      setPull(eased);
    };

    const onTouchEnd = async () => {
      if (!tracking.current) return;
      tracking.current = false;
      const triggered = pull >= threshold;
      if (triggered) {
        setRefreshing(true);
        setPull(threshold);
        try {
          await onRefresh();
        } finally {
          setTimeout(() => {
            setRefreshing(false);
            setPull(0);
          }, 400);
        }
      } else {
        setPull(0);
      }
      startY.current = null;
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [enabled, pull, threshold, refreshing, onRefresh]);

  const visible = pull > 4 || refreshing;
  const ready = pull >= threshold;

  return (
    <>
      <div
        aria-hidden={!visible}
        className={cn(
          "fixed top-16 left-1/2 -translate-x-1/2 z-[60] pointer-events-none transition-opacity",
          visible ? "opacity-100" : "opacity-0"
        )}
        style={{ transform: `translate(-50%, ${Math.max(0, pull - 40)}px)` }}
      >
        <div
          className={cn(
            "w-11 h-11 rounded-full glass border border-border/60 flex items-center justify-center shadow-card transition-colors",
            ready && "border-highlight/60"
          )}
        >
          {refreshing ? (
            <Loader2 className="w-5 h-5 animate-spin text-highlight" />
          ) : (
            <ArrowDown
              className={cn(
                "w-5 h-5 transition-transform",
                ready ? "text-highlight rotate-180" : "text-muted-foreground"
              )}
            />
          )}
        </div>
      </div>
      {children}
    </>
  );
};

export default PullToRefresh;