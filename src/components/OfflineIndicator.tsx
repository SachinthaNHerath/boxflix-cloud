import { useEffect, useState } from "react";
import { WifiOff, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

// Small top banner that appears when the browser goes offline, and briefly
// reappears as "Back online" when connectivity returns.
const OfflineIndicator = () => {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      setShowReconnected(true);
      const t = window.setTimeout(() => setShowReconnected(false), 2500);
      return () => window.clearTimeout(t);
    };
    const onOffline = () => {
      setOnline(false);
      setShowReconnected(false);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (online && !showReconnected) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed top-2 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium shadow-glow glass border animate-fade-in",
        online
          ? "border-emerald-500/40 text-emerald-300"
          : "border-amber-500/40 text-amber-200",
      )}
    >
      {online ? (
        <>
          <Wifi className="w-3.5 h-3.5" />
          Back online
        </>
      ) : (
        <>
          <WifiOff className="w-3.5 h-3.5" />
          Offline — showing cached content
        </>
      )}
    </div>
  );
};

export default OfflineIndicator;