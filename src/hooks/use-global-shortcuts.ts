import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * Global keyboard shortcuts available across the whole app.
 * - "/"  → open / focus the navbar search (Navbar listens for the `boxflix:open-search` event)
 * - "g h" → go home, "g m" → /movies, "g t" → /tv, "g w" → /watchlist
 *
 * Page-specific shortcuts (F for fullscreen, arrows for seek/volume on the
 * watch page) are owned by `use-keyboard-controls.ts` and stay scoped there.
 */
export function useGlobalShortcuts() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let leader: string | null = null;
    let leaderTimer: ReturnType<typeof setTimeout> | null = null;

    const clearLeader = () => {
      leader = null;
      if (leaderTimer) {
        clearTimeout(leaderTimer);
        leaderTimer = null;
      }
    };

    const isTyping = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTyping(e.target)) return;

      // "/" → open search
      if (e.key === "/") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("boxflix:open-search"));
        return;
      }

      // "g" leader for go-to navigation
      if (e.key.toLowerCase() === "g" && !leader) {
        leader = "g";
        leaderTimer = setTimeout(clearLeader, 800);
        return;
      }

      if (leader === "g") {
        const key = e.key.toLowerCase();
        const targets: Record<string, string> = {
          h: "/",
          m: "/movies",
          t: "/tv",
          a: "/anime",
          w: "/watchlist",
          p: "/profile",
        };
        const path = targets[key];
        if (path && path !== location.pathname) {
          e.preventDefault();
          navigate(path);
        }
        clearLeader();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (leaderTimer) clearTimeout(leaderTimer);
    };
  }, [navigate, location.pathname]);
}